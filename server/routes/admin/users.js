const express = require('express');
const User = require('../../models/User');
const asyncHandler = require('../../utils/asyncHandler');
const AppError = require('../../utils/AppError');
const validate = require('../../middleware/validate');
const { authorize } = require('../../middleware/rbacMiddleware');
const adminValidators = require('../../validators/adminValidators');
const { getPagination, buildPaginated } = require('../../utils/pagination');
const { requireParamId } = require('../../utils/requestHelpers');

const router = express.Router();
const OWNER = authorize('owner');
const OWNER_OR_MANAGER = authorize('owner', 'manager');

const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

router.get('/', OWNER_OR_MANAGER, asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query, { defaultLimit: 20 });
  const filter = {};

  if (req.query.role) filter.role = req.query.role;
  if (req.query.q) {
    const term = escapeRegex(req.query.q).slice(0, 60);
    filter.$or = [
      { name: { $regex: term, $options: 'i' } },
      { email: { $regex: term, $options: 'i' } },
    ];
  }

  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    User.countDocuments(filter),
  ]);

  res.json({ success: true, ...buildPaginated(users, total, { page, limit }) });
}));

router.post('/', OWNER, validate(adminValidators.createUser), asyncHandler(async (req, res) => {
  const { name, email, phone, password, role } = req.body;

  const existing = await User.findOne({ email });
  if (existing) throw AppError.conflict('An account with that email already exists');

  const user = await User.create({ name, email, phone, password, role });
  res.status(201).json({ success: true, data: user });
}));

router.put('/:id', OWNER, validate(adminValidators.updateUser), asyncHandler(async (req, res) => {
  const user = await User.findById(requireParamId(req.params.id));
  if (!user) throw AppError.notFound('User not found');

  const isSelf = user._id.toString() === req.user._id.toString();

  if (isSelf && (req.body.role || req.body.isActive === false)) {
    throw AppError.badRequest('You cannot change your own role or disable your own account');
  }

  if (req.body.email && req.body.email !== user.email) {
    const clash = await User.findOne({ email: req.body.email, _id: { $ne: user._id } });
    if (clash) throw AppError.conflict('That email is already registered');
  }

  if (user.role === 'owner' && (req.body.role !== undefined && req.body.role !== 'owner')) {
    const owners = await User.countDocuments({ role: 'owner', isActive: true });
    if (owners <= 1) throw AppError.conflict('At least one owner account must remain');
  }

  ['name', 'email', 'phone', 'role', 'isActive'].forEach((field) => {
    if (req.body[field] !== undefined) user[field] = req.body[field];
  });

  await user.save();
  res.json({ success: true, data: user });
}));

router.delete('/:id', OWNER, asyncHandler(async (req, res) => {
  const user = await User.findById(requireParamId(req.params.id));
  if (!user) throw AppError.notFound('User not found');

  if (user._id.toString() === req.user._id.toString()) {
    throw AppError.badRequest('You cannot delete your own account');
  }

  if (user.role === 'owner') {
    const owners = await User.countDocuments({ role: 'owner' });
    if (owners <= 1) throw AppError.conflict('At least one owner account must remain');
  }

  await user.deleteOne();
  res.json({ success: true, message: 'User deleted' });
}));

module.exports = router;
