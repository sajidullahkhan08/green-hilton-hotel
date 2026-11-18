const express = require('express');
const Inquiry = require('../../models/Inquiry');
const asyncHandler = require('../../utils/asyncHandler');
const AppError = require('../../utils/AppError');
const validate = require('../../middleware/validate');
const inquiryValidators = require('../../validators/inquiryValidators');
const { updateInquiry, findInquiry } = require('../../services/inquiryService');
const { getPagination, buildPaginated } = require('../../utils/pagination');
const { requireParamId } = require('../../utils/requestHelpers');

const router = express.Router();

const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

router.get('/', asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query, { defaultLimit: 15 });
  const filter = {};

  if (req.query.status) filter.status = req.query.status;
  if (req.query.q) {
    const term = escapeRegex(req.query.q).slice(0, 60);
    filter.$or = [
      { name: { $regex: term, $options: 'i' } },
      { email: { $regex: term, $options: 'i' } },
      { message: { $regex: term, $options: 'i' } },
    ];
  }

  const [inquiries, total] = await Promise.all([
    Inquiry.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Inquiry.countDocuments(filter),
  ]);

  res.json({ success: true, ...buildPaginated(inquiries, total, { page, limit }) });
}));

router.put('/:id', validate(inquiryValidators.updateInquiry), asyncHandler(async (req, res) => {
  const inquiry = await findInquiry(requireParamId(req.params.id));
  const updated = await updateInquiry({ inquiry, payload: req.body, staffUser: req.user });
  res.json({ success: true, data: updated });
}));

module.exports = router;
