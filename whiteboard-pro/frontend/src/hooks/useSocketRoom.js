import { useEffect, useRef } from 'react';
import toast from 'react-hot-toast';
import { connectSocket, disconnectSocket, getSocket } from '../services/socket';
import useBoardStore from '../store/useBoardStore';
import useRoomStore from '../store/useRoomStore';

/**
 * Connects to the socket server for a given room code, wires every real-time
 * event into the board/room Zustand stores, and cleans up on unmount.
 */
export function useSocketRoom(roomCode) {
  const joinedRef = useRef(false);

  useEffect(() => {
    if (!roomCode) return;
    const socket = connectSocket();

    const board = useBoardStore.getState();
    const roomStore = useRoomStore.getState();

    const onConnect = () => {
      socket.emit('room:join', { roomCode });
      joinedRef.current = true;
    };

    if (socket.connected) onConnect();
    socket.on('connect', onConnect);

    socket.on('room:error', ({ message }) => toast.error(message));

    socket.on('presence:update', (users) => {
      useRoomStore.getState().setOnlineUsers(users);
    });

    socket.on('user:joined', ({ user }) => {
      toast.success(`${user.name} joined the room`, { icon: '👋' });
    });

    socket.on('user:left', ({ user }) => {
      toast(`${user.name} left the room`, { icon: '👋' });
      useBoardStore.getState().removePeerCursor(user.socketId);
    });

    socket.on('cursor:update', ({ socketId, user, x, y }) => {
      useBoardStore.getState().setPeerCursor(socketId, { x, y, user });
    });

    socket.on('selection:update', ({ socketId, user, shapeIds }) => {
      useBoardStore.getState().setPeerSelection(socketId, { shapeIds, user });
    });

    socket.on('shape:create', ({ shape }) => {
      useBoardStore.getState().upsertRemoteShape(shape);
    });

    socket.on('shape:update', ({ shape }) => {
      useBoardStore.getState().upsertRemoteShape(shape);
    });

    socket.on('shape:delete', ({ shapeId }) => {
      useBoardStore.getState().removeShapeRemote(shapeId);
    });

    socket.on('board:clear', ({ user }) => {
      useBoardStore.setState({ shapes: [], selectedIds: [] });
      toast(`${user.name} cleared the board`, { icon: '🧹' });
    });

    socket.on('chat:message', (message) => {
      useRoomStore.getState().addMessage(message);
      useRoomStore.getState().incrementUnread();
    });

    socket.on('chat:typing', ({ user, isTyping }) => {
      useRoomStore.getState().setTypingUser(user, isTyping);
    });

    socket.on('comment:create', (comment) => {
      useRoomStore.getState().addComment(comment);
    });

    socket.on('comment:resolve', ({ commentId, resolved }) => {
      useRoomStore.getState().updateComment(commentId, { resolved });
    });

    socket.on('comment:reply', ({ commentId, replies }) => {
      useRoomStore.getState().updateComment(commentId, { replies });
    });

    return () => {
      socket.emit('room:leave');
      socket.off('connect', onConnect);
      socket.off('room:error');
      socket.off('presence:update');
      socket.off('user:joined');
      socket.off('user:left');
      socket.off('cursor:update');
      socket.off('selection:update');
      socket.off('shape:create');
      socket.off('shape:update');
      socket.off('shape:delete');
      socket.off('board:clear');
      socket.off('chat:message');
      socket.off('chat:typing');
      socket.off('comment:create');
      socket.off('comment:resolve');
      socket.off('comment:reply');
      useRoomStore.getState().reset();
      useBoardStore.getState().reset();
    };
  }, [roomCode]);
}

export function emitShapeCreate(roomCode, shape) {
  getSocket().emit('shape:create', { roomCode, shape });
}
export function emitShapeUpdate(roomCode, shape) {
  getSocket().emit('shape:update', { roomCode, shape });
}
export function emitShapeDelete(roomCode, shapeId) {
  getSocket().emit('shape:delete', { roomCode, shapeId });
}
export function emitBoardClear(roomCode) {
  getSocket().emit('board:clear', { roomCode });
}
export function emitCursorMove(x, y) {
  getSocket().emit('cursor:move', { x, y });
}
export function emitSelectionUpdate(shapeIds) {
  getSocket().emit('selection:update', { shapeIds });
}
export function emitChatMessage(roomCode, text) {
  getSocket().emit('chat:message', { roomCode, text });
}
export function emitTyping(isTyping) {
  getSocket().emit('chat:typing', { isTyping });
}
export function emitCommentCreate(roomCode, x, y, text) {
  getSocket().emit('comment:create', { roomCode, x, y, text });
}
export function emitCommentResolve(commentId, resolved) {
  getSocket().emit('comment:resolve', { commentId, resolved });
}
export function emitCommentReply(commentId, text) {
  getSocket().emit('comment:reply', { commentId, text });
}

export { disconnectSocket };
