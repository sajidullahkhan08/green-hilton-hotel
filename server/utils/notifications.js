const nodemailer = require('nodemailer');

// Email notification
const sendEmail = async (options) => {
  try {
    // Check if SMTP is configured
    if (!process.env.SMTP_EMAIL || process.env.SMTP_EMAIL === 'sajiidullahkhan0348@gmail.com') {
      console.log('📧 [EMAIL STUB] To:', options.email);
      console.log('📧 [EMAIL STUB] Subject:', options.subject);
      console.log('📧 [EMAIL STUB] Message:', options.message);
      return { success: true, stub: true };
    }

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT,
      auth: {
        user: process.env.SMTP_EMAIL,
        pass: process.env.SMTP_PASSWORD,
      },
    });

    const mailOptions = {
      from: `${process.env.FROM_NAME} <${process.env.FROM_EMAIL}>`,
      to: options.email,
      subject: options.subject,
      html: options.message,
    };

    await transporter.sendMail(mailOptions);
    return { success: true };
  } catch (error) {
    console.error('Email error:', error);
    return { success: false, error };
  }
};

// SMS notification (stub)
const sendSMS = async (phone, message) => {
  console.log('📱 [SMS STUB] To:', phone);
  console.log('📱 [SMS STUB] Message:', message);
  return { success: true, stub: true };
};

// Booking confirmation notification
const notifyBookingConfirmed = async (booking) => {
  const emailMsg = `
    <h2>Booking Confirmed! 🎉</h2>
    <p>Dear ${booking.guestName},</p>
    <p>Your booking at <strong>Green Hilton Hotel</strong> has been confirmed!</p>
    <ul>
      <li><strong>Check-in:</strong> ${new Date(booking.checkIn).toLocaleDateString()}</li>
      <li><strong>Check-out:</strong> ${new Date(booking.checkOut).toLocaleDateString()}</li>
      <li><strong>Total:</strong> PKR ${booking.totalPrice}</li>
      <li><strong>Status:</strong> Confirmed ✅</li>
    </ul>
    <p>We look forward to hosting you at Shangla Top!</p>
    <p>— Green Hilton Hotel Team</p>
  `;

  await sendEmail({
    email: booking.guestEmail,
    subject: 'Booking Confirmed - Green Hilton Hotel',
    message: emailMsg,
  });

  await sendSMS(
    booking.guestPhone,
    `Your booking at Green Hilton Hotel is CONFIRMED! Check-in: ${new Date(booking.checkIn).toLocaleDateString()}. See you soon!`
  );
};

// Booking rejection notification
const notifyBookingRejected = async (booking) => {
  const emailMsg = `
    <h2>Booking Update</h2>
    <p>Dear ${booking.guestName},</p>
    <p>Unfortunately, your booking at Green Hilton Hotel could not be confirmed.</p>
    <p><strong>Reason:</strong> ${booking.rejectionReason || 'Payment verification failed'}</p>
    <p>Please contact us at 03481093662 for assistance.</p>
    <p>— Green Hilton Hotel Team</p>
  `;

  await sendEmail({
    email: booking.guestEmail,
    subject: 'Booking Update - Green Hilton Hotel',
    message: emailMsg,
  });

  await sendSMS(
    booking.guestPhone,
    `Green Hilton Hotel: Your booking could not be confirmed. Reason: ${booking.rejectionReason || 'Payment issue'}. Contact: 03481093662`
  );
};

module.exports = {
  sendEmail,
  sendSMS,
  notifyBookingConfirmed,
  notifyBookingRejected,
};
