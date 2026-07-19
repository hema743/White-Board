const User = require('../models/User');
const asyncHandler = require('../middlewares/asyncHandler');
const { sendTokenResponse } = require('../utils/generateToken');
const { validateRegisterInput, validateLoginInput } = require('../utils/validators');

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const errors = validateRegisterInput({ name, email, password });
  if (errors.length) {
    return res.status(400).json({ success: false, message: errors.join(', ') });
  }

  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    return res.status(400).json({ success: false, message: 'An account with this email already exists' });
  }

  const user = await User.create({ name, email: email.toLowerCase(), password });
  sendTokenResponse(user, 201, res);
});

// @desc    Login a user
// @route   POST /api/auth/login
// @access  Public
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const errors = validateLoginInput({ email, password });
  if (errors.length) {
    return res.status(400).json({ success: false, message: errors.join(', ') });
  }

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user) {
    return res.status(401).json({ success: false, message: 'Invalid email or password' });
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    return res.status(401).json({ success: false, message: 'Invalid email or password' });
  }

  sendTokenResponse(user, 200, res);
});

// @desc    Logout user (clears cookie)
// @route   POST /api/auth/logout
// @access  Private
const logout = asyncHandler(async (req, res) => {
  res.cookie('token', 'none', {
    expires: new Date(Date.now() + 5 * 1000),
    httpOnly: true,
  });
  res.status(200).json({ success: true, message: 'Logged out successfully' });
});

// @desc    Get current logged-in user
// @route   GET /api/auth/me
// @access  Private
const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, user: req.user.toSafeObject() });
});

// @desc    "Forgot password" — in this self-contained demo we simply verify the
//          email exists and return a generic success message (no email service
//          wired up). Wire in a real mailer (SendGrid/Nodemailer) to go further.
// @route   POST /api/auth/forgot-password
// @access  Public
const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  await User.findOne({ email: (email || '').toLowerCase() });
  // Always return the same generic message so we never leak which emails exist.
  res.status(200).json({
    success: true,
    message: 'If an account with that email exists, password reset instructions have been sent.',
  });
});

module.exports = { register, login, logout, getMe, forgotPassword };
