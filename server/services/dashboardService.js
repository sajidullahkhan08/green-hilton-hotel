const Booking = require('../models/Booking');
const Room = require('../models/Room');
const Inquiry = require('../models/Inquiry');
const User = require('../models/User');

const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const getDashboard = async () => {
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setUTCMonth(sixMonthsAgo.getUTCMonth() - 5, 1);
  sixMonthsAgo.setUTCHours(0, 0, 0, 0);

  const [
    totalBookings,
    pendingBookings,
    confirmedBookings,
    totalRooms,
    newInquiries,
    totalGuests,
    revenue,
    monthly,
    recentBookings,
  ] = await Promise.all([
    Booking.countDocuments(),
    Booking.countDocuments({ status: 'Pending Confirmation' }),
    Booking.countDocuments({ status: 'Confirmed' }),
    Room.countDocuments({ type: 'room' }),
    Inquiry.countDocuments({ status: 'new' }),
    User.countDocuments({ role: 'guest' }),
    Booking.aggregate([
      { $match: { status: { $in: ['Confirmed', 'Completed'] } } },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$totalPrice' },
          totalDeposits: { $sum: '$depositAmount' },
        },
      },
    ]),
    Booking.aggregate([
      {
        $match: {
          status: { $in: ['Confirmed', 'Completed'] },
          createdAt: { $gte: sixMonthsAgo },
        },
      },
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          revenue: { $sum: '$totalPrice' },
          bookings: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]),
    Booking.find()
      .populate('room', 'name type')
      .sort({ createdAt: -1 })
      .limit(8)
      .lean(),
  ]);

  const revenueByMonth = [];
  for (let offset = 5; offset >= 0; offset -= 1) {
    const date = new Date();
    date.setUTCDate(1);
    date.setUTCMonth(date.getUTCMonth() - offset);
    const year = date.getUTCFullYear();
    const month = date.getUTCMonth() + 1;
    const match = monthly.find((row) => row._id.year === year && row._id.month === month);
    revenueByMonth.push({
      key: `${year}-${String(month).padStart(2, '0')}`,
      label: `${MONTH_LABELS[month - 1]} ${String(year).slice(2)}`,
      revenue: match?.revenue || 0,
      bookings: match?.bookings || 0,
    });
  }

  return {
    totalBookings,
    pendingBookings,
    confirmedBookings,
    totalRooms,
    newInquiries,
    totalGuests,
    totalRevenue: revenue[0]?.totalRevenue || 0,
    totalDeposits: revenue[0]?.totalDeposits || 0,
    revenueByMonth,
    recentBookings,
  };
};

module.exports = { getDashboard };
