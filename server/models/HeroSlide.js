const mongoose = require('mongoose');

const heroSlideSchema = new mongoose.Schema(
  {
    imageUrl: {
      type: String,
      required: [true, 'Image URL is required'],
    },
    publicId: {
      type: String,
      required: true,
    },
    eyebrow: {
      type: String,
      default: '',
      maxlength: 80,
    },
    title: {
      type: String,
      default: '',
      maxlength: 120,
    },
    subtitle: {
      type: String,
      default: '',
      maxlength: 240,
    },
    caption: {
      type: String,
      default: '',
      maxlength: 240,
    },
    order: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

heroSlideSchema.index({ isActive: 1, order: 1 });

module.exports = mongoose.model('HeroSlide', heroSlideSchema);
