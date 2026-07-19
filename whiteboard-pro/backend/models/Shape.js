const mongoose = require('mongoose');

/**
 * A single drawable object on the canvas: freehand line, shape, text, sticky note, or image.
 * Stored as flexible JSON (`data`) so the same schema covers every tool type,
 * while common fields (room, creator, z-index) stay queryable.
 */
const shapeSchema = new mongoose.Schema(
  {
    room: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Room',
      required: true,
      index: true,
    },
    shapeId: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: ['pen', 'highlighter', 'rect', 'circle', 'line', 'arrow', 'text', 'sticky', 'image'],
      required: true,
    },
    data: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
    zIndex: {
      type: Number,
      default: 0,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

shapeSchema.index({ room: 1, shapeId: 1 }, { unique: true });

module.exports = mongoose.model('Shape', shapeSchema);
