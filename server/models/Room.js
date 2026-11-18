const mongoose = require('mongoose');

const imageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, default: '' },
    alt: { type: String, default: '', maxlength: 160 },
  },
  { _id: false }
);

const roomSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide a room name'],
      trim: true,
      maxlength: [100, 'Room name cannot exceed 100 characters'],
    },
    type: {
      type: String,
      enum: { values: ['room', 'hall'], message: '{VALUE} is not a valid listing type' },
      required: [true, 'Please specify the listing type'],
    },
    description: {
      type: String,
      required: [true, 'Please provide a description'],
      trim: true,
      maxlength: [5000, 'Description cannot exceed 5000 characters'],
    },
    price: {
      type: Number,
      required: [true, 'Please provide a price'],
      min: [0, 'Price cannot be negative'],
    },
    capacity: {
      type: Number,
      required: [true, 'Please provide capacity'],
      min: [1, 'Capacity must be at least 1'],
      default: 2,
    },
    amenities: {
      type: [{ type: String, trim: true, maxlength: 60 }],
      validate: {
        validator: (list) => list.length <= 30,
        message: 'A listing can have at most 30 amenities',
      },
    },
    images: {
      type: [imageSchema],
      validate: {
        validator: (list) => list.length <= 8,
        message: 'A listing can have at most 8 photos',
      },
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
    roomNumber: {
      type: String,
      trim: true,
      maxlength: 12,
    },
  },
  { timestamps: true }
);

roomSchema.index({ type: 1, isAvailable: 1, price: 1 });
roomSchema.index({ type: 1, createdAt: -1 });

const Room = mongoose.model('Room', roomSchema);

module.exports = Room;
