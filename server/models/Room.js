const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide a room name'],
    trim: true,
  },
  type: {
    type: String,
    enum: ['room', 'flat', 'hall'],
    required: [true, 'Please specify room or flat'],
  },
  description: {
    type: String,
    required: [true, 'Please provide a description'],
  },
  price: {
    type: Number,
    required: [true, 'Please provide a price per night'],
  },
  capacity: {
    type: Number,
    required: [true, 'Please provide capacity'],
    default: 2,
  },
  amenities: [{
    type: String,
  }],
  images: [{
    url: String,
    publicId: String,
  }],
  isAvailable: {
    type: Boolean,
    default: true,
  },
  roomNumber: {
    type: String,
    trim: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Room', roomSchema);
