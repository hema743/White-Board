const User = require('../models/User');
const asyncHandler = require('../middlewares/asyncHandler');
const cloudinary = require('../config/cloudinary');

// @desc    Update logged-in user's name
// @route   PUT /api/users/profile
// @access  Private
const updateProfile = asyncHandler(async (req, res) => {
  const { name } = req.body;
  if (!name || name.trim().length < 2) {
    return res.status(400).json({ success: false, message: 'Name must be at least 2 characters' });
  }

  req.user.name = name.trim();
  await req.user.save();

  res.status(200).json({ success: true, user: req.user.toSafeObject() });
});

// @desc    Upload / update avatar via Cloudinary
// @route   PUT /api/users/avatar
// @access  Private
const updateAvatar = asyncHandler(async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'No image file provided' });
  }

  const uploadFromBuffer = () =>
    new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder: 'whiteboard-pro/avatars', resource_type: 'image' },
        (error, result) => (error ? reject(error) : resolve(result))
      );
      stream.end(req.file.buffer);
    });

  const result = await uploadFromBuffer();

  req.user.avatar = result.secure_url;
  await req.user.save();

  res.status(200).json({ success: true, user: req.user.toSafeObject() });
});

// @desc    Get list of recent rooms for the logged-in user
// @route   GET /api/users/recent-rooms
// @access  Private
const getRecentRooms = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate({
    path: 'recentRooms.room',
    select: 'name code background updatedAt',
  });

  const rooms = user.recentRooms
    .filter((r) => r.room)
    .sort((a, b) => new Date(b.joinedAt) - new Date(a.joinedAt))
    .slice(0, 10);

  res.status(200).json({ success: true, rooms });
});

module.exports = { updateProfile, updateAvatar, getRecentRooms };
