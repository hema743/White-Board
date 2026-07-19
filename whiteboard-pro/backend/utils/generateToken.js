const jwt = require('jsonwebtoken');

/**
 * Signs a JWT for a given user id.
 */
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

/**
 * Sends the auth token as an httpOnly cookie AND in the JSON body,
 * so the frontend can use either strategy.
 */
const sendTokenResponse = (user, statusCode, res) => {
  const token = generateToken(user._id);

  const cookieDays = parseInt(process.env.COOKIE_EXPIRES_DAYS || '7', 10);
  const options = {
    expires: new Date(Date.now() + cookieDays * 24 * 60 * 60 * 1000),
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  };

  res.status(statusCode).cookie('token', token, options).json({
    success: true,
    token,
    user: user.toSafeObject(),
  });
};

module.exports = { generateToken, sendTokenResponse };
