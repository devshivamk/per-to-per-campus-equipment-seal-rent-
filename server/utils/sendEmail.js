const nodemailer = require('nodemailer');

const PLACEHOLDER_VALUES = new Set([
  '',
  'your@gmail.com',
  'dev@campusgear.com',
  'your_app_password',
  'secret',
  'your_password',
]);

let cachedEtherealTransporter = null;

/**
 * Returns true if real SMTP credentials are configured in environment variables.
 */
const isSmtpConfigured = () => {
  const user = (process.env.EMAIL_USER || '').trim();
  const pass = (process.env.EMAIL_PASS || '').trim();
  return Boolean(user && pass && !PLACEHOLDER_VALUES.has(user) && !PLACEHOLDER_VALUES.has(pass));
};

const getDevTransporter = async () => {
  if (cachedEtherealTransporter) return cachedEtherealTransporter;
  const testAccount = await nodemailer.createTestAccount();
  cachedEtherealTransporter = nodemailer.createTransport({
    host: testAccount.smtp.host,
    port: testAccount.smtp.port,
    secure: testAccount.smtp.secure,
    auth: {
      user: testAccount.user,
      pass: testAccount.pass,
    },
  });
  return cachedEtherealTransporter;
};

/**
 * Send an email using configured SMTP credentials, or fall back to an Ethereal/console preview in dev.
 */
const sendEmail = async ({ to, subject, html, text }) => {
  if (process.env.NODE_ENV === 'test' || !to) return null;

  const fromAddress = process.env.EMAIL_FROM || process.env.EMAIL_USER || 'noreply@campusgear.com';
  const mailOptions = {
    from: `"CampusGear" <${fromAddress}>`,
    to,
    subject,
    html,
    ...(text ? { text } : {}),
  };

  if (isSmtpConfigured()) {
    const port = parseInt(process.env.EMAIL_PORT, 10) || 587;
    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST || 'smtp.gmail.com',
      port,
      secure: port === 465,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const info = await transporter.sendMail(mailOptions);
    console.log(`✉️ Email sent to ${to}: "${subject}" (id: ${info.messageId})`);
    return info;
  }

  // Dev fallback when real SMTP credentials are not yet configured
  try {
    const devTransporter = await getDevTransporter();
    const info = await devTransporter.sendMail(mailOptions);
    const previewUrl = nodemailer.getTestMessageUrl(info);
    console.log(`📧 [DEV EMAIL] To: ${to} | Subject: "${subject}"`);
    if (previewUrl) console.log(`   Preview URL: ${previewUrl}`);
    return info;
  } catch (err) {
    // Offline fallback: log cleanly so dev workflow never fails
    console.log(`📧 [DEV EMAIL LOG] To: ${to} | Subject: "${subject}"`);
    return { mocked: true, to, subject };
  }
};

/**
 * Fire-and-forget helper so email latency never blocks or fails API responses.
 */
const sendEmailAsync = (payload) => {
  sendEmail(payload).catch((err) => {
    console.error(`⚠️ Email delivery failed (${payload?.to}):`, err.message);
  });
};

sendEmail.sendEmailAsync = sendEmailAsync;
sendEmail.isSmtpConfigured = isSmtpConfigured;

module.exports = sendEmail;
