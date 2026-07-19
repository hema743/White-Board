const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

/**
 * Generates a short, human-shareable room code, e.g. "K3F9QZ2A".
 */
const generateRoomCode = () => {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  const bytes = crypto.randomBytes(8);
  for (let i = 0; i < 8; i++) {
    code += alphabet[bytes[i] % alphabet.length];
  }
  return code;
};

const roomSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Room name is required'],
      trim: true,
      maxlength: 100,
    },
    code: {
      type: String,
      unique: true,
      default: () => generateRoomCode(),
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    members: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    hasPassword: {
      type: Boolean,
      default: false,
    },
    password: {
      type: String,
      select: false,
    },
    background: {
      type: String,
      default: '#FFFFFF',
    },
    isArchived: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

roomSchema.pre('save', async function (next) {
  if (!this.isModified('password') || !this.password) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  this.hasPassword = true;
  next();
});

roomSchema.methods.comparePassword = async function (candidate) {
  if (!this.password) return true;
  return bcrypt.compare(candidate, this.password);
};

module.exports = mongoose.model('Room', roomSchema);
