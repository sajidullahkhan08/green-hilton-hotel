const Inquiry = require('../models/Inquiry');
const AppError = require('../utils/AppError');

const createInquiry = async ({ payload, user = null }) => {
  const inquiry = await Inquiry.create({
    user: user?._id || null,
    name: payload.name || user?.name,
    email: payload.email || user?.email,
    phone: payload.phone || user?.phone,
    serviceType: payload.serviceType,
    message: payload.message,
    eventDate: payload.eventDate || undefined,
    guestCount: payload.guestCount || undefined,
  });

  return inquiry;
};

const listInquiriesForUser = (userId) =>
  Inquiry.find({ user: userId })
    .populate('respondedBy', 'name role')
    .sort({ createdAt: -1 });

const updateInquiry = async ({ inquiry, payload, staffUser }) => {
  if (payload.status !== undefined) inquiry.status = payload.status;
  if (payload.staffNotes !== undefined) inquiry.staffNotes = payload.staffNotes;

  if (payload.staffResponse !== undefined) {
    inquiry.staffResponse = payload.staffResponse;
    if (payload.staffResponse.trim()) {
      inquiry.respondedAt = new Date();
      inquiry.respondedBy = staffUser._id;
    }
  }

  await inquiry.save();
  await inquiry.populate('respondedBy', 'name role');
  return inquiry;
};

const findInquiry = async (id) => {
  const inquiry = await Inquiry.findById(id);
  if (!inquiry) throw AppError.notFound('Inquiry not found');
  return inquiry;
};

module.exports = { createInquiry, listInquiriesForUser, updateInquiry, findInquiry };
