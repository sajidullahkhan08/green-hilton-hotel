const express = require('express');
const { protect, staffOnly } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, staffOnly);

router.use('/dashboard', require('./admin/dashboard'));
router.use('/bookings', require('./admin/bookings'));
router.use('/inquiries', require('./admin/inquiries'));
router.use('/users', require('./admin/users'));
router.use('/profile', require('./admin/profile'));
router.use('/', require('./admin/inventory'));
router.use('/', require('./admin/content'));

module.exports = router;
