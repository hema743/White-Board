const mongoose = require('mongoose');

const replySchema = new mongoose.Schema(
  {
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    text: { type: String, required: true, maxlength: 1000 },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const commentSchema = new mongoose.Schema(
  {
    room: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Room',
      required: true,
      index: true,
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    x: { type: Number, required: true },
    y: { type: Number, required: true },
    text: { type: String, required: true, maxlength: 1000 },
    resolved: { type: Boolean, default: false },
    replies: [replySchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Comment', commentSchema);
