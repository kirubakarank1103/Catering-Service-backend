// ============================================================
//  SAFFRON FEAST — EMAIL SERVICE (Nodemailer)
//  utils/emailService.js
// ============================================================

const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.EMAIL_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const from = `"Saffron Feast 🍽" <${process.env.EMAIL_FROM || 'noreply@saffronfeast.in'}>`;

// ── Welcome email ─────────────────────────────────────────
const sendWelcomeEmail = async (user) => {
  await transporter.sendMail({
    from,
    to: user.email,
    subject: '🍽 Welcome to Saffron Feast!',
    html: `
      <div style="font-family:sans-serif;max-width:560px;margin:0 auto;padding:32px;">
        <h2 style="color:#E85D04;">Welcome, ${user.name}! 🎉</h2>
        <p>Thank you for joining Saffron Feast — India's premium catering service.</p>
        <p>You can now book events, track orders, and explore our full menu.</p>
        <a href="${process.env.CLIENT_URL}" style="display:inline-block;margin-top:20px;padding:12px 28px;background:#E85D04;color:#fff;border-radius:8px;text-decoration:none;font-weight:600;">
          Explore Menu →
        </a>
        <p style="margin-top:32px;color:#888;font-size:13px;">Saffron Feast · Bengaluru, India</p>
      </div>
    `,
  });
};

// ── Booking confirmation email ────────────────────────────
const sendBookingConfirmationEmail = async (booking) => {
  await transporter.sendMail({
    from,
    to: booking.email,
    subject: `🎉 Booking Confirmed — ${booking.refNumber}`,
    html: `
      <div style="font-family:sans-serif;max-width:560px;margin:0 auto;padding:32px;">
        <h2 style="color:#E85D04;">Your Booking is Confirmed! 🍽</h2>
        <p>Hi ${booking.name}, we've received your booking request.</p>
        <div style="background:#FFF8F0;border-radius:12px;padding:20px;margin:20px 0;border-left:4px solid #E85D04;">
          <p><strong>Booking Ref:</strong> ${booking.refNumber}</p>
          <p><strong>Event:</strong> ${booking.eventType}</p>
          <p><strong>Date:</strong> ${new Date(booking.eventDate).toLocaleDateString('en-IN', { dateStyle: 'full' })}</p>
          <p><strong>Guests:</strong> ${booking.guestCount}</p>
        </div>
        <p>Our team will contact you within <strong>2 hours</strong> to finalize the details.</p>
        <p>Questions? WhatsApp us: <a href="https://wa.me/919876543210">+91 98765 43210</a></p>
        <p style="margin-top:32px;color:#888;font-size:13px;">Saffron Feast · Bengaluru, India · hello@saffronfeast.in</p>
      </div>
    `,
  });
};

module.exports = { sendWelcomeEmail, sendBookingConfirmationEmail };
