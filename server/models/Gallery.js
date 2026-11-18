const mongoose = require('mongoose');

const gallerySchema = new mongoose.Schema(
  {
    imageUrl: {
      type: String,
      required: true,
    },
    publicId: {
      type: String,
      required: true,
    },
    caption: {
      type: String,
      default: '',
      maxlength: 200,
    },
    alt: {
      type: String,
      default: '',
      maxlength: 200,
    },
    category: {
      type: String,
      enum: ['rooms', 'restaurant', 'hall', 'exterior', 'views', 'other'],
      default: 'other',
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

gallerySchema.index({ category: 1, order: 1, createdAt: -1 });

module.exports = mongoose.model('Gallery', gallerySchema);
