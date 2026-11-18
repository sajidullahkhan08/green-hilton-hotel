const mongoose = require('mongoose');

const inquirySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Please provide your name'],
      trim: true,
      maxlength: 80,
    },
    email: {
      type: String,
      required: [true, 'Please provide your email'],
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    phone: {
      type: String,
      required: [true, 'Please provide your phone number'],
      trim: true,
      maxlength: 20,
    },
    serviceType: {
      type: String,
      enum: {
        values: ['restaurant', 'hall', 'general', 'room'],
        message: '{VALUE} is not a valid inquiry type',
      },
      required: true,
    },
    message: {
      type: String,
      required: [true, 'Please provide a message'],
      trim: true,
      maxlength: [3000, 'Message cannot exceed 3000 characters'],
    },
    eventDate: Date,
    guestCount: { type: Number, min: 1, max: 5000 },
    status: {
      type: String,
      enum: ['new', 'in-progress', 'resolved'],
      default: 'new',
      index: true,
    },
    staffNotes: { type: String, maxlength: 3000 },
    staffResponse: { type: String, maxlength: 3000, default: '' },
    respondedAt: Date,
    respondedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true }
);

inquirySchema.index({ status: 1, createdAt: -1 });
inquirySchema.index({ email: 1, createdAt: -1 });

module.exports = mongoose.model('Inquiry', inquirySchema);
