const User = require('../models/User');
const Room = require('../models/Room');
const asyncHandler = require('../middlewares/asyncHandler');
const Shape = require('../models/Shape');
const Message = require('../models/Message');
const Comment = require('../models/Comment');
const ActivityLog = require('../models/ActivityLog');

// @desc    Admin dashboard summary stats
// @route   GET /api/admin/dashboard
// @access  Private/Admin
const getDashboardStats = asyncHandler(async (req, res) => {
  const [userCount, roomCount, shapeCount, messageCount] = await Promise.all([
    User.countDocuments(),
    Room.countDocuments(),
    Shape.countDocuments({ isDeleted: false }),
    Message.countDocuments(),
  ]);

  res.status(200).json({
    success: true,
    stats: { userCount, roomCount, shapeCount, messageCount },
  });
});

// @desc    List all users
// @route   GET /api/admin/users
// @access  Private/Admin
const listUsers = asyncHandler(async (req, res) => {
  const users = await User.find().sort({ createdAt: -1 });
  res.status(200).json({ success: true, users: users.map((u) => u.toSafeObject()) });
});

// @desc    List all rooms
// @route   GET /api/admin/rooms
// @access  Private/Admin
const listRooms = asyncHandler(async (req, res) => {
  const rooms = await Room.find().populate('owner', 'name email').sort({ createdAt: -1 });
  res.status(200).json({ success: true, rooms });
});

// @desc    Delete any room (admin override)
// @route   DELETE /api/admin/rooms/:id
// @access  Private/Admin
const adminDeleteRoom = asyncHandler(async (req, res) => {
  const room = await Room.findById(req.params.id);
  if (!room) return res.status(404).json({ success: false, message: 'Room not found' });

  await Promise.all([
    Shape.deleteMany({ room: room._id }),
    Message.deleteMany({ room: room._id }),
    Comment.deleteMany({ room: room._id }),
    ActivityLog.deleteMany({ room: room._id }),
    room.deleteOne(),
  ]);

  res.status(200).json({ success: true, message: 'Room deleted' });
});

// @desc    Delete a user (admin only)
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
const adminDeleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });
  await user.deleteOne();
  res.status(200).json({ success: true, message: 'User deleted' });
});

module.exports = { getDashboardStats, listUsers, listRooms, adminDeleteRoom, adminDeleteUser };
