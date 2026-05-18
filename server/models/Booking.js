const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
  },
  room: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Room',
    required: true,
  },
  serviceType: {
    type: String,
    enum: ['room', 'flat', 'hall'],
    required: true,
  },
  checkIn: {
    type: Date,
    required: [true, 'Please provide check-in date'],
  },
  checkOut: {
    type: Date,
    required: [true, 'Please provide check-out date'],
  },
  guests: {
    type: Number,
    required: true,
    default: 1,
  },
  totalPrice: {
    type: Number,
    required: true,
  },
  depositAmount: {
    type: Number,
    required: true,
  },
  paymentProofUrl: {
    type: String,
  },
  paymentProofPublicId: {
    type: String,
  },
  status: {
    type: String,
    enum: ['Pending Confirmation', 'Confirmed', 'Rejected', 'Cancelled', 'Completed'],
    default: 'Pending Confirmation',
  },
  rejectionReason: {
    type: String,
  },
  guestName: String,
  guestEmail: String,
  guestPhone: String,
  guestCnic: String,
  specialRequests: String,
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Booking', bookingSchema);
