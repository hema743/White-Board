const Room = require('../models/Room');
const User = require('../models/User');
const Shape = require('../models/Shape');
const Message = require('../models/Message');
const Comment = require('../models/Comment');
const ActivityLog = require('../models/ActivityLog');
const asyncHandler = require('../middlewares/asyncHandler');

// @desc    Create a new room
// @route   POST /api/rooms
// @access  Private
const createRoom = asyncHandler(async (req, res) => {
  const { name, password, background } = req.body;

  if (!name || !name.trim()) {
    return res.status(400).json({ success: false, message: 'Room name is required' });
  }

  const room = await Room.create({
    name: name.trim(),
    owner: req.user._id,
    members: [req.user._id],
    background: background || '#FFFFFF',
    ...(password ? { password, hasPassword: true } : {}),
  });

  req.user.recentRooms.unshift({ room: room._id, joinedAt: new Date() });
  req.user.recentRooms = req.user.recentRooms.slice(0, 10);
  await req.user.save();

  res.status(201).json({ success: true, room: sanitizeRoom(room) });
});

// @desc    Join a room by code (and password, if protected)
// @route   POST /api/rooms/join
// @access  Private
const joinRoom = asyncHandler(async (req, res) => {
  const { code, password } = req.body;

  const room = await Room.findOne({ code: (code || '').toUpperCase() }).select('+password');
  if (!room) {
    return res.status(404).json({ success: false, message: 'Room not found. Check the code and try again.' });
  }

  if (room.hasPassword) {
    const isMatch = await room.comparePassword(password || '');
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Incorrect room password' });
    }
  }

  if (!room.members.some((m) => m.toString() === req.user._id.toString())) {
    room.members.push(req.user._id);
    await room.save();
  }

  const existingIndex = req.user.recentRooms.findIndex((r) => r.room.toString() === room._id.toString());
  if (existingIndex !== -1) req.user.recentRooms.splice(existingIndex, 1);
  req.user.recentRooms.unshift({ room: room._id, joinedAt: new Date() });
  req.user.recentRooms = req.user.recentRooms.slice(0, 10);
  await req.user.save();

  await ActivityLog.create({ room: room._id, user: req.user._id, action: 'joined' });

  res.status(200).json({ success: true, room: sanitizeRoom(room) });
});

// @desc    Get room details + persisted shapes (for initial canvas load)
// @route   GET /api/rooms/:code
// @access  Private
const getRoomByCode = asyncHandler(async (req, res) => {
  const room = await Room.findOne({ code: req.params.code.toUpperCase() }).populate(
    'members',
    'name email avatar color'
  );

  if (!room) {
    return res.status(404).json({ success: false, message: 'Room not found' });
  }

  const shapes = await Shape.find({ room: room._id, isDeleted: false }).sort({ zIndex: 1 });

  res.status(200).json({ success: true, room: sanitizeRoom(room), shapes });
});

// @desc    Get chat history for a room
// @route   GET /api/rooms/:code/messages
// @access  Private
const getRoomMessages = asyncHandler(async (req, res) => {
  const room = await Room.findOne({ code: req.params.code.toUpperCase() });
  if (!room) return res.status(404).json({ success: false, message: 'Room not found' });

  const messages = await Message.find({ room: room._id })
    .populate('sender', 'name avatar color')
    .sort({ createdAt: 1 })
    .limit(200);

  res.status(200).json({ success: true, messages });
});

// @desc    Get comments for a room
// @route   GET /api/rooms/:code/comments
// @access  Private
const getRoomComments = asyncHandler(async (req, res) => {
  const room = await Room.findOne({ code: req.params.code.toUpperCase() });
  if (!room) return res.status(404).json({ success: false, message: 'Room not found' });

  const comments = await Comment.find({ room: room._id })
    .populate('author', 'name avatar color')
    .populate('replies.author', 'name avatar color')
    .sort({ createdAt: -1 });

  res.status(200).json({ success: true, comments });
});

// @desc    Get activity log for a room
// @route   GET /api/rooms/:code/activity
// @access  Private
const getRoomActivity = asyncHandler(async (req, res) => {
  const room = await Room.findOne({ code: req.params.code.toUpperCase() });
  if (!room) return res.status(404).json({ success: false, message: 'Room not found' });

  const logs = await ActivityLog.find({ room: room._id })
    .populate('user', 'name avatar color')
    .sort({ createdAt: -1 })
    .limit(100);

  res.status(200).json({ success: true, logs });
});

// @desc    Delete a room (owner only)
// @route   DELETE /api/rooms/:code
// @access  Private
const deleteRoom = asyncHandler(async (req, res) => {
  const room = await Room.findOne({ code: req.params.code.toUpperCase() });
  if (!room) return res.status(404).json({ success: false, message: 'Room not found' });

  if (room.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Only the room owner can delete this room' });
  }

  await Promise.all([
    Shape.deleteMany({ room: room._id }),
    Message.deleteMany({ room: room._id }),
    Comment.deleteMany({ room: room._id }),
    ActivityLog.deleteMany({ room: room._id }),
    room.deleteOne(),
  ]);

  res.status(200).json({ success: true, message: 'Room deleted successfully' });
});

function sanitizeRoom(room) {
  const obj = room.toObject ? room.toObject() : room;
  delete obj.password;
  return obj;
}

module.exports = {
  createRoom,
  joinRoom,
  getRoomByCode,
  getRoomMessages,
  getRoomComments,
  getRoomActivity,
  deleteRoom,
};
