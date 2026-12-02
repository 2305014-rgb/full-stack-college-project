import dotenv from 'dotenv';
import nodemailer from 'nodemailer';

dotenv.config();

/**
 * Quick SMTP check: npm run test:email
 * Optionally: npm run test:email -- you@example.com
 */
const to = process.argv[2] || process.env.SMTP_USER;

const smtpUser = (process.env.SMTP_USER || '').trim();
const smtpPass = (process.env.SMTP_PASS || '').replace(/\s+/g, '');

if (!smtpUser || !smtpPass) {
  console.error('❌ Set SMTP_USER and SMTP_PASS in backend/.env');
  process.exit(1);
}

const port = parseInt(process.env.SMTP_PORT || '587', 10);
const secure = process.env.SMTP_SECURE === 'true' || port === 465;

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port,
  secure,
  requireTLS: !secure,
  auth: { user: smtpUser, pass: smtpPass },
});

try {
  await transporter.verify();
  console.log('✅ SMTP login OK');

  const info = await transporter.sendMail({
    from: `"FurEver Care" <${smtpUser}>`,
    to,
    subject: 'FurEver Care — SMTP test',
    text: 'If you received this, email sending works.',
    html: '<p>If you received this, <strong>email sending works</strong>.</p>',
  });

  console.log(`✅ Test email sent to ${to} (${info.messageId})`);
  process.exit(0);
} catch (error) {
  console.error('❌ SMTP failed:', error.message);
  console.error('\nFix: create a Gmail App Password and put it in SMTP_PASS:');
  console.error('https://myaccount.google.com/apppasswords');
  process.exit(1);
}
