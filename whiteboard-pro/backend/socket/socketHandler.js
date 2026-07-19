const Room = require('../models/Room');
const Shape = require('../models/Shape');
const Message = require('../models/Message');
const Comment = require('../models/Comment');
const ActivityLog = require('../models/ActivityLog');
const socketAuth = require('./socketAuth');

// In-memory presence map: roomCode -> Map(socketId -> userInfo)
// This is intentionally in-memory (not DB) since presence is ephemeral and
// needs to be extremely fast; it rebuilds automatically on reconnect.
const presence = new Map();

function getRoomUsers(roomCode) {
  const map = presence.get(roomCode);
  if (!map) return [];
  return Array.from(map.values());
}

function initSocket(io) {
  io.use(socketAuth);

  io.on('connection', (socket) => {
    let currentRoom = null;

    // ---------- ROOM JOIN / LEAVE ----------
    socket.on('room:join', async ({ roomCode }) => {
      try {
        const room = await Room.findOne({ code: roomCode.toUpperCase() });
        if (!room) {
          socket.emit('room:error', { message: 'Room not found' });
          return;
        }

        currentRoom = roomCode.toUpperCase();
        socket.join(currentRoom);

        if (!presence.has(currentRoom)) presence.set(currentRoom, new Map());
        presence.get(currentRoom).set(socket.id, {
          socketId: socket.id,
          ...socket.user,
          cursor: null,
        });

        io.to(currentRoom).emit('presence:update', getRoomUsers(currentRoom));
        socket.to(currentRoom).emit('user:joined', { user: socket.user });

        await ActivityLog.create({
          room: room._id,
          user: socket.user.id,
          action: 'joined',
        });
      } catch (err) {
        socket.emit('room:error', { message: 'Failed to join room' });
      }
    });

    socket.on('room:leave', () => {
      leaveCurrentRoom();
    });

    function leaveCurrentRoom() {
      if (!currentRoom) return;
      const map = presence.get(currentRoom);
      if (map) {
        map.delete(socket.id);
        if (map.size === 0) presence.delete(currentRoom);
      }
      socket.to(currentRoom).emit('user:left', { user: socket.user });
      io.to(currentRoom).emit('presence:update', getRoomUsers(currentRoom));
      socket.leave(currentRoom);
      currentRoom = null;
    }

    // ---------- LIVE CURSOR ----------
    socket.on('cursor:move', ({ x, y }) => {
      if (!currentRoom) return;
      const map = presence.get(currentRoom);
      if (map && map.has(socket.id)) {
        const info = map.get(socket.id);
        info.cursor = { x, y };
      }
      socket.to(currentRoom).emit('cursor:update', {
        socketId: socket.id,
        user: socket.user,
        x,
        y,
      });
    });

    // ---------- SHAPE / DRAWING SYNC ----------
    // A "shape" covers pen strokes, highlighter, rect, circle, line, arrow,
    // text, sticky notes, and images. Client sends the full shape payload;
    // server persists it and rebroadcasts to everyone else in the room.
    socket.on('shape:create', async ({ roomCode, shape }) => {
      try {
        const room = await Room.findOne({ code: (roomCode || currentRoom || '').toUpperCase() });
        if (!room) return;

        await Shape.create({
          room: room._id,
          shapeId: shape.id,
          type: shape.type,
          data: shape,
          zIndex: shape.zIndex || 0,
          createdBy: socket.user.id,
        });

        socket.to(currentRoom).emit('shape:create', { shape, user: socket.user });
      } catch (err) {
        // Ignore duplicate shapeId race conditions silently; client is source of truth visually.
      }
    });

    socket.on('shape:update', async ({ roomCode, shape }) => {
      try {
        const room = await Room.findOne({ code: (roomCode || currentRoom || '').toUpperCase() });
        if (!room) return;

        await Shape.findOneAndUpdate(
          { room: room._id, shapeId: shape.id },
          { data: shape, zIndex: shape.zIndex || 0 },
          { upsert: true }
        );

        socket.to(currentRoom).emit('shape:update', { shape, user: socket.user });
      } catch (err) {
        /* no-op */
      }
    });

    socket.on('shape:delete', async ({ roomCode, shapeId }) => {
      try {
        const room = await Room.findOne({ code: (roomCode || currentRoom || '').toUpperCase() });
        if (!room) return;

        await Shape.findOneAndUpdate({ room: room._id, shapeId }, { isDeleted: true });
        socket.to(currentRoom).emit('shape:delete', { shapeId, user: socket.user });
      } catch (err) {
        /* no-op */
      }
    });

    socket.on('board:clear', async ({ roomCode }) => {
      try {
        const room = await Room.findOne({ code: (roomCode || currentRoom || '').toUpperCase() });
        if (!room) return;
        await Shape.updateMany({ room: room._id }, { isDeleted: true });
        io.to(currentRoom).emit('board:clear', { user: socket.user });
        await ActivityLog.create({ room: room._id, user: socket.user.id, action: 'cleared_board' });
      } catch (err) {
        /* no-op */
      }
    });

    // Undo/redo are computed client-side (each client keeps its own history
    // stack); we just need to broadcast the resulting shape state changes,
    // which reuses the shape:create/update/delete events above. This event
    // exists so peers can show a subtle "X undid an action" indicator.
    socket.on('history:action', ({ type }) => {
      if (!currentRoom) return;
      socket.to(currentRoom).emit('history:action', { type, user: socket.user });
    });

    // ---------- SELECTION ----------
    socket.on('selection:update', ({ shapeIds }) => {
      if (!currentRoom) return;
      socket.to(currentRoom).emit('selection:update', {
        socketId: socket.id,
        user: socket.user,
        shapeIds,
      });
    });

    // ---------- CHAT ----------
    socket.on('chat:message', async ({ roomCode, text }) => {
      try {
        if (!text || !text.trim()) return;
        const room = await Room.findOne({ code: (roomCode || currentRoom || '').toUpperCase() });
        if (!room) return;

        const message = await Message.create({
          room: room._id,
          sender: socket.user.id,
          text: text.trim().slice(0, 2000),
        });

        const payload = {
          _id: message._id,
          text: message.text,
          createdAt: message.createdAt,
          sender: {
            _id: socket.user.id,
            name: socket.user.name,
            avatar: socket.user.avatar,
            color: socket.user.color,
          },
        };

        io.to(currentRoom).emit('chat:message', payload);
      } catch (err) {
        /* no-op */
      }
    });

    socket.on('chat:typing', ({ isTyping }) => {
      if (!currentRoom) return;
      socket.to(currentRoom).emit('chat:typing', { user: socket.user, isTyping });
    });

    // ---------- COMMENTS ----------
    socket.on('comment:create', async ({ roomCode, x, y, text }) => {
      try {
        const room = await Room.findOne({ code: (roomCode || currentRoom || '').toUpperCase() });
        if (!room) return;

        const comment = await Comment.create({ room: room._id, author: socket.user.id, x, y, text });
        const populated = await comment.populate('author', 'name avatar color');

        io.to(currentRoom).emit('comment:create', populated);
      } catch (err) {
        /* no-op */
      }
    });

    socket.on('comment:resolve', async ({ commentId, resolved }) => {
      try {
        await Comment.findByIdAndUpdate(commentId, { resolved });
        io.to(currentRoom).emit('comment:resolve', { commentId, resolved });
      } catch (err) {
        /* no-op */
      }
    });

    socket.on('comment:reply', async ({ commentId, text }) => {
      try {
        const comment = await Comment.findById(commentId);
        if (!comment) return;
        comment.replies.push({ author: socket.user.id, text });
        await comment.save();
        const populated = await comment.populate('replies.author', 'name avatar color');
        io.to(currentRoom).emit('comment:reply', {
          commentId,
          replies: populated.replies,
        });
      } catch (err) {
        /* no-op */
      }
    });

    // ---------- DISCONNECT ----------
    socket.on('disconnect', () => {
      leaveCurrentRoom();
    });
  });
}

module.exports = initSocket;
