const express = require('express');
const asyncHandler = require('../../utils/asyncHandler');
const { getDashboard } = require('../../services/dashboardService');

const router = express.Router();

router.get('/', asyncHandler(async (req, res) => {
  const data = await getDashboard();
  res.json({ success: true, data });
}));

module.exports = router;
