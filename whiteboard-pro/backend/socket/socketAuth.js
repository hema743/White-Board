const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Authenticates an incoming Socket.IO connection using the JWT the client
 * sends in the connection handshake (socket.handshake.auth.token).
 */
const socketAuth = async (socket, next) => {
  try {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error('Authentication token missing'));

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (!user) return next(new Error('User not found'));

    socket.user = {
      id: user._id.toString(),
      name: user.name,
      avatar: user.avatar,
      color: user.color,
    };
    next();
  } catch (err) {
    next(new Error('Authentication failed'));
  }
};

module.exports = socketAuth;
