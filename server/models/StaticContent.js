const mongoose = require('mongoose');

const staticContentSchema = new mongoose.Schema({
  page: {
    type: String,
    enum: ['about', 'contact'],
    required: true,
    unique: true,
  },
  content: {
    type: mongoose.Schema.Types.Mixed,
    required: true,
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('StaticContent', staticContentSchema);
