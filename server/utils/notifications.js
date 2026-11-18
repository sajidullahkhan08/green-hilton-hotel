const nodemailer = require('nodemailer');
const { env } = require('../config/env');
const escapeHtml = require('./escapeHtml');

let transporter = null;

const getTransporter = () => {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.port === 465,
      auth: { user: env.smtp.user, pass: env.smtp.password },
    });
  }
  return transporter;
};

const sendEmail = async ({ to, subject, html, text = '' }) => {
  if (!env.emailEnabled) {
    if (!env.isTest) console.log(`[email:stub] to=${to} subject=${subject}`);
    return { stubbed: true };
  }

  try {
    await getTransporter().sendMail({
      from: `"${env.smtp.fromName}" <${env.smtp.fromEmail}>`,
      to,
      subject,
      html,
      text: text || html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(),
    });
    return { sent: true };
  } catch (error) {
    console.error(`[email] could not send "${subject}" to ${to}: ${error.message}`);
    return { sent: false, error: error.message };
  }
};

const formatMoney = (value) => `PKR ${Number(value || 0).toLocaleString('en-PK')}`;

const formatDate = (value) =>
  new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

const shell = (title, bodyHtml) => `
  <div style="font-family:Georgia,'Times New Roman',serif;color:#1E241F;line-height:1.6;max-width:560px">
    <p style="font-size:12px;letter-spacing:.18em;text-transform:uppercase;color:#55605A;margin:0 0 8px">
      Green Hilton Hotel · Shangla Top
    </p>
    <h1 style="font-size:22px;margin:0 0 16px">${escapeHtml(title)}</h1>
    ${bodyHtml}
    <p style="margin-top:24px;font-size:13px;color:#55605A">
      ${escapeHtml(env.hotel.phone)} · ${escapeHtml(env.hotel.address)}
    </p>
  </div>
`;

const bookingRow = (label, value) => `
  <tr>
    <td style="padding:6px 0;color:#55605A;font-size:14px">${escapeHtml(label)}</td>
    <td style="padding:6px 0;font-size:14px;text-align:right">${escapeHtml(value)}</td>
  </tr>
`;

const notifyBookingConfirmed = async (booking) => {
  const html = shell('Your stay is confirmed', `
    <p>Dear ${escapeHtml(booking.guestName)},</p>
    <p>We have verified your deposit and confirmed your booking. Your reference is
      <strong>${escapeHtml(booking.code)}</strong>.</p>
    <table style="width:100%;border-collapse:collapse;border-top:1px solid #C8CFC4;border-bottom:1px solid #C8CFC4;margin:16px 0">
      ${bookingRow('Arrival', formatDate(booking.checkIn))}
      ${bookingRow('Departure', formatDate(booking.checkOut))}
      ${bookingRow('Guests', String(booking.guests))}
      ${bookingRow('Total', formatMoney(booking.totalPrice))}
      ${bookingRow('Deposit received', formatMoney(booking.depositAmount))}
    </table>
    <p>Please carry the CNIC used for this booking at check-in. If your plans change, reply to this email and we will help.</p>
  `);

  return sendEmail({ to: booking.guestEmail, subject: `Booking ${booking.code} confirmed — Green Hilton Hotel`, html });
};

const notifyBookingRejected = async (booking) => {
  const html = shell('We could not confirm this booking', `
    <p>Dear ${escapeHtml(booking.guestName)},</p>
    <p>We were unable to verify the deposit for booking <strong>${escapeHtml(booking.code)}</strong>.</p>
    <p><strong>Reason:</strong> ${escapeHtml(booking.rejectionReason || 'Payment could not be verified')}</p>
    <p>Your money has not been captured by the hotel. Please contact us at ${escapeHtml(env.hotel.phone)} and we will help you rebook or resolve the payment.</p>
  `);

  return sendEmail({ to: booking.guestEmail, subject: `Update on booking ${booking.code} — Green Hilton Hotel`, html });
};

const notifyBookingCancelled = async (booking) => {
  const html = shell('Booking cancelled', `
    <p>Dear ${escapeHtml(booking.guestName)},</p>
    <p>Booking <strong>${escapeHtml(booking.code)}</strong> has been cancelled. If this was not expected, contact us at ${escapeHtml(env.hotel.phone)}.</p>
  `);

  return sendEmail({ to: booking.guestEmail, subject: `Booking ${booking.code} cancelled — Green Hilton Hotel`, html });
};

module.exports = {
  sendEmail,
  notifyBookingConfirmed,
  notifyBookingRejected,
  notifyBookingCancelled,
};
