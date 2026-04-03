const nodemailer = require('nodemailer');

// @desc    Send contact message
// @route   POST /api/contact
exports.sendMessage = async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: process.env.EMAIL_PORT,
      auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
    });

    // Notify admin
    await transporter.sendMail({
      from: `"Saffron Feast Contact" <${process.env.EMAIL_USER}>`,
      to: process.env.EMAIL_USER,
      subject: `New Enquiry: ${subject}`,
      html: `<p><b>Name:</b> ${name}</p><p><b>Email:</b> ${email}</p><p><b>Message:</b><br>${message}</p>`,
    });

    // Auto-reply to user
    await transporter.sendMail({
      from: `"Saffron Feast 🍽" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Thank you for contacting Saffron Feast!',
      html: `<p>Hi ${name},</p><p>We received your message and will respond within 2 hours!</p><p>– Saffron Feast Team 🍽</p>`,
    });

    res.json({ success: true, message: 'Message sent successfully!' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
