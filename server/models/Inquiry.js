const mongoose = require('mongoose');

const inquirySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide your name'],
    trim: true,
  },
  email: {
    type: String,
    required: [true, 'Please provide your email'],
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
  },
  phone: {
    type: String,
    required: [true, 'Please provide your phone number'],
  },
  serviceType: {
    type: String,
    enum: ['restaurant', 'hall', 'general'],
    required: true,
  },
  message: {
    type: String,
    required: [true, 'Please provide a message'],
  },
  eventDate: {
    type: Date,
  },
  guestCount: {
    type: Number,
  },
  status: {
    type: String,
    enum: ['new', 'in-progress', 'resolved'],
    default: 'new',
  },
  staffNotes: {
    type: String,
  },
  // Staff response visible to the guest
  staffResponse: {
    type: String,
    default: '',
  },
  respondedAt: {
    type: Date,
  },
  respondedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Inquiry', inquirySchema);
