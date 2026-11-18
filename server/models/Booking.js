const mongoose = require('mongoose');

const BOOKING_STATUSES = [
  'Pending Confirmation',
  'Confirmed',
  'Rejected',
  'Cancelled',
  'Completed',
];

const bookingSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    room: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Room',
      required: true,
    },
    serviceType: {
      type: String,
      enum: { values: ['room', 'hall'], message: '{VALUE} is not a bookable service' },
      required: true,
    },
    checkIn: {
      type: Date,
      required: [true, 'Please provide a check-in date'],
    },
    checkOut: {
      type: Date,
      required: [true, 'Please provide a check-out date'],
    },
    nights: {
      type: Number,
      required: true,
      min: 1,
    },
    guests: {
      type: Number,
      required: true,
      min: [1, 'At least one guest is required'],
    },
    pricePerNight: {
      type: Number,
      required: true,
      min: 0,
    },
    totalPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    depositAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    paymentProofUrl: {
      type: String,
      default: '',
    },
    paymentProofPublicId: {
      type: String,
      default: '',
    },
    paymentProofFormat: {
      type: String,
      default: 'jpg',
    },
    paymentProofUploadedAt: Date,
    status: {
      type: String,
      enum: { values: BOOKING_STATUSES, message: '{VALUE} is not a valid booking status' },
      default: 'Pending Confirmation',
      index: true,
    },
    rejectionReason: { type: String, maxlength: 500 },
    cancellationReason: { type: String, maxlength: 500 },
    guestName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    guestEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    guestPhone: {
      type: String,
      required: true,
      trim: true,
      maxlength: 20,
    },
    guestCnic: { type: String, trim: true, maxlength: 20, default: '' },
    specialRequests: { type: String, maxlength: 1000, default: '' },
    lastHandledBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    confirmedAt: Date,
    rejectedAt: Date,
    cancelledAt: Date,
    completedAt: Date,
  },
  { timestamps: true }
);

bookingSchema.index({ room: 1, status: 1, checkIn: 1, checkOut: 1 });
bookingSchema.index({ status: 1, createdAt: -1 });
bookingSchema.index({ createdAt: -1 });

bookingSchema.pre('validate', function validateDates(next) {
  if (this.checkOut && this.checkIn && this.checkOut <= this.checkIn) {
    return next(new Error('Check-out must be after check-in'));
  }
  return next();
});

bookingSchema.statics.ACTIVE_STATUSES = ['Pending Confirmation', 'Confirmed'];
bookingSchema.statics.STATUSES = BOOKING_STATUSES;

const Booking = mongoose.model('Booking', bookingSchema);

module.exports = Booking;
