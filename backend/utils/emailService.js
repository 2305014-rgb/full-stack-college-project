import nodemailer from 'nodemailer';

/**
 * Email service for sending emails
 * Configure SMTP settings in .env file
 *
 * Gmail: use an App Password (not your normal login password):
 * Google Account → Security → 2-Step Verification → App passwords
 */

let transporter = null;

/**
 * Initialize email transporter
 */
const initTransporter = () => {
  if (transporter) return transporter;

  // For development without SMTP, log emails to the console
  if (process.env.NODE_ENV === 'development' && !process.env.SMTP_HOST) {
    transporter = {
      sendMail: async (options) => {
        console.log('\n📧 EMAIL (Development Mode - Not Sent):');
        console.log('To:', options.to);
        console.log('Subject:', options.subject);
        console.log('Text:', options.text || '(html only)');
        console.log('---\n');
        return { messageId: 'dev-' + Date.now() };
      },
    };
    return transporter;
  }

  const smtpUser = (process.env.SMTP_USER || '').trim();
  // Gmail app passwords are often copied with spaces — strip them
  const smtpPass = (process.env.SMTP_PASS || '').replace(/\s+/g, '');

  if (!smtpUser || !smtpPass) {
    throw new Error('SMTP_USER and SMTP_PASS must be set in backend/.env');
  }

  const port = parseInt(process.env.SMTP_PORT || '587', 10);
  const secure = process.env.SMTP_SECURE === 'true' || port === 465;

  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port,
    secure,
    requireTLS: !secure,
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
  });

  return transporter;
};

/** Reset cached transporter (e.g. after .env change) */
export const resetEmailTransporter = () => {
  transporter = null;
};

/**
 * Send password reset email
 * @param {string} email - Recipient email
 * @param {string} resetToken - Password reset token
 * @param {string} resetUrl - Full reset URL
 */
export const sendPasswordResetEmail = async (email, resetToken, resetUrl) => {
  try {
    const emailTransporter = initTransporter();

    const mailOptions = {
      from: `"FurEver Care" <${process.env.SMTP_USER || 'noreply@furevercare.com'}>`,
      to: email,
      subject: 'Password Reset Request - FurEver Care',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Password Reset</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #20b2aa 0%, #ff6b6b 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="color: white; margin: 0;">FurEver Care</h1>
          </div>
          
          <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; border: 1px solid #e0e0e0;">
            <h2 style="color: #20b2aa; margin-top: 0;">Password Reset Request</h2>
            
            <p>Hello,</p>
            
            <p>We received a request to reset your password for your FurEver Care account.</p>
            
            <p>Click the button below to reset your password:</p>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${resetUrl}" 
                 style="background: #20b2aa; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block; font-weight: bold;">
                Reset Password
              </a>
            </div>
            
            <p style="font-size: 14px; color: #666;">
              Or copy and paste this link into your browser:<br>
              <a href="${resetUrl}" style="color: #20b2aa; word-break: break-all;">${resetUrl}</a>
            </p>
            
            <p style="font-size: 14px; color: #666; margin-top: 30px;">
              <strong>This link will expire in 1 hour.</strong>
            </p>
            
            <p style="font-size: 14px; color: #666;">
              If you did not request a password reset, please ignore this email or contact support if you have concerns.
            </p>
            
            <hr style="border: none; border-top: 1px solid #e0e0e0; margin: 30px 0;">
            
            <p style="font-size: 12px; color: #999; text-align: center;">
              © ${new Date().getFullYear()} FurEver Care. All rights reserved.
            </p>
          </div>
        </body>
        </html>
      `,
      text: `
        Password Reset Request - FurEver Care
        
        We received a request to reset your password.
        
        Click this link to reset your password:
        ${resetUrl}
        
        This link will expire in 1 hour.
        
        If you did not request this, please ignore this email.
      `,
    };

    const info = await emailTransporter.sendMail(mailOptions);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Email sending error:', error);
    throw new Error('Failed to send password reset email');
  }
};

/**
 * Send welcome email
 * @param {string} email - Recipient email
 * @param {string} username - User's username
 */
export const sendWelcomeEmail = async (email, username) => {
  try {
    const emailTransporter = initTransporter();

    const mailOptions = {
      from: `"FurEver Care" <${process.env.SMTP_USER || 'noreply@furevercare.com'}>`,
      to: email,
      subject: 'Welcome to FurEver Care!',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Welcome</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #20b2aa 0%, #ff6b6b 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="color: white; margin: 0;">Welcome to FurEver Care!</h1>
          </div>
          
          <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; border: 1px solid #e0e0e0;">
            <p>Hello ${username || 'there'},</p>
            
            <p>Thank you for joining FurEver Care! We're excited to have you as part of our community.</p>
            
            <p>You can now:</p>
            <ul>
              <li>Book veterinary appointments</li>
              <li>Browse pets available for adoption</li>
              <li>Book grooming and other services</li>
              <li>Manage your profile</li>
            </ul>
            
            <p>If you have any questions, feel free to contact our support team.</p>
            
            <hr style="border: none; border-top: 1px solid #e0e0e0; margin: 30px 0;">
            
            <p style="font-size: 12px; color: #999; text-align: center;">
              © ${new Date().getFullYear()} FurEver Care. All rights reserved.
            </p>
          </div>
        </body>
        </html>
      `,
    };

    const info = await emailTransporter.sendMail(mailOptions);
    console.log(`✅ Welcome email sent to ${email} (${info.messageId})`);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Welcome email sending error:', error.message || error);
    // Don't throw - welcome email failure shouldn't block registration
    return { success: false, error: error.message };
  }
};

/**
 * Send login notification email
 * @param {string} email - Recipient email
 * @param {string} username - User's username
 */
export const sendLoginNotificationEmail = async (email, username) => {
  try {
    const emailTransporter = initTransporter();
    const when = new Date().toLocaleString();

    const mailOptions = {
      from: `"FurEver Care" <${process.env.SMTP_USER || 'noreply@furevercare.com'}>`,
      to: email,
      subject: 'New login to your FurEver Care account',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Login notification</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #20b2aa 0%, #ff6b6b 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="color: white; margin: 0;">FurEver Care</h1>
          </div>
          <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; border: 1px solid #e0e0e0;">
            <h2 style="color: #20b2aa; margin-top: 0;">Successful login</h2>
            <p>Hello ${username || 'there'},</p>
            <p>Your account was just signed in at <strong>${when}</strong>.</p>
            <p style="font-size: 14px; color: #666;">If this wasn't you, reset your password immediately using Forgot Password on the website.</p>
            <hr style="border: none; border-top: 1px solid #e0e0e0; margin: 30px 0;">
            <p style="font-size: 12px; color: #999; text-align: center;">
              © ${new Date().getFullYear()} FurEver Care. All rights reserved.
            </p>
          </div>
        </body>
        </html>
      `,
      text: `Hello ${username || 'there'},\n\nYour FurEver Care account was signed in at ${when}.\nIf this wasn't you, reset your password using Forgot Password.\n`,
    };

    const info = await emailTransporter.sendMail(mailOptions);
    console.log(`✅ Login email sent to ${email} (${info.messageId})`);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Login email sending error:', error.message || error);
    return { success: false, error: error.message };
  }
};

/**
 * Send OTP verification email
 * @param {string} email - Recipient email
 * @param {string} otpCode - 6-digit OTP code
 */
export const sendOTPEmail = async (email, otpCode) => {
  try {
    const emailTransporter = initTransporter();

    const mailOptions = {
      from: `"FurEver Care" <${process.env.SMTP_USER || 'noreply@furevercare.com'}>`,
      to: email,
      subject: 'Your Verification Code - FurEver Care',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Verification Code</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #20b2aa 0%, #ff6b6b 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="color: white; margin: 0;">FurEver Care</h1>
          </div>
          
          <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; border: 1px solid #e0e0e0;">
            <h2 style="color: #20b2aa; margin-top: 0;">Verification Code</h2>
            
            <p>Hello,</p>
            
            <p>You've requested to reset your password. Use the verification code below to continue:</p>
            
            <div style="text-align: center; margin: 30px 0;">
              <div style="background: #20b2aa; color: white; padding: 20px; border-radius: 10px; font-size: 32px; font-weight: bold; letter-spacing: 8px; display: inline-block;">
                ${otpCode}
              </div>
            </div>
            
            <p style="font-size: 14px; color: #666;">
              <strong>This code will expire in 10 minutes.</strong>
            </p>
            
            <p style="font-size: 14px; color: #666;">
              If you did not request this verification code, please ignore this email or contact support if you have concerns.
            </p>
            
            <hr style="border: none; border-top: 1px solid #e0e0e0; margin: 30px 0;">
            
            <p style="font-size: 12px; color: #999; text-align: center;">
              © ${new Date().getFullYear()} FurEver Care. All rights reserved.
            </p>
          </div>
        </body>
        </html>
      `,
      text: `
        Verification Code - FurEver Care
        
        You've requested to reset your password. Use the verification code below:
        
        ${otpCode}
        
        This code will expire in 10 minutes.
        
        If you did not request this, please ignore this email.
      `,
    };

    const info = await emailTransporter.sendMail(mailOptions);
    console.log(`✅ OTP email sent to ${email} (${info.messageId})`);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('OTP email sending error:', error.message || error);
    if (process.env.NODE_ENV === 'development') {
      console.log(`\n🔐 DEV FALLBACK — OTP for ${email}: ${otpCode}\n`);
    }
    throw new Error(
      error.response || error.message
        ? `Failed to send verification code email: ${error.message}`
        : 'Failed to send verification code email'
    );
  }
};

/**
 * Send appointment confirmation email
 * @param {string} email - Recipient email
 * @param {object} appointmentData - Appointment details
 */
export const sendAppointmentConfirmationEmail = async (email, appointmentData) => {
  try {
    const emailTransporter = initTransporter();

    const mailOptions = {
      from: `"FurEver Care" <${process.env.SMTP_USER || 'noreply@furevercare.com'}>`,
      to: email,
      subject: 'Appointment Confirmed - FurEver Care',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Appointment Confirmed</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #20b2aa 0%, #ff6b6b 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="color: white; margin: 0;">FurEver Care</h1>
          </div>
          
          <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; border: 1px solid #e0e0e0;">
            <h2 style="color: #20b2aa; margin-top: 0;">Your Appointment is Confirmed</h2>
            
            <p>Hello ${appointmentData.owner_name || 'there'},</p>
            
            <p>We're pleased to confirm your appointment with FurEver Care.</p>
            
            <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #20b2aa;">
              <p style="margin: 0 0 10px 0;"><strong>Appointment Details:</strong></p>
              <p style="margin: 5px 0;"><strong>Service:</strong> ${appointmentData.service}</p>
              <p style="margin: 5px 0;"><strong>Pet Name:</strong> ${appointmentData.pet_name}</p>
              <p style="margin: 5px 0;"><strong>Pet Type:</strong> ${appointmentData.pet_type}</p>
              <p style="margin: 5px 0;"><strong>Date:</strong> ${new Date(appointmentData.date).toLocaleDateString()}</p>
              <p style="margin: 5px 0;"><strong>Time:</strong> ${appointmentData.time}</p>
            </div>
            
            <p>Please arrive on time for your appointment. If you need to reschedule or have any questions, please contact us.</p>
            
            <p>We look forward to seeing you and your pet!</p>
            
            <hr style="border: none; border-top: 1px solid #e0e0e0; margin: 30px 0;">
            
            <p style="font-size: 12px; color: #999; text-align: center;">
              © ${new Date().getFullYear()} FurEver Care. All rights reserved.
            </p>
          </div>
        </body>
        </html>
      `,
      text: `
        Your Appointment is Confirmed - FurEver Care
        
        Hello ${appointmentData.owner_name || 'there'},
        
        We're pleased to confirm your appointment with FurEver Care.
        
        Appointment Details:
        Service: ${appointmentData.service}
        Pet Name: ${appointmentData.pet_name}
        Pet Type: ${appointmentData.pet_type}
        Date: ${new Date(appointmentData.date).toLocaleDateString()}
        Time: ${appointmentData.time}
        
        Please arrive on time for your appointment. If you need to reschedule or have any questions, please contact us.
      `,
    };

    const info = await emailTransporter.sendMail(mailOptions);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Email sending error:', error);
    throw new Error('Failed to send appointment confirmation email');
  }
};

/**
 * Send appointment cancellation email
 * @param {string} email - Recipient email
 * @param {object} appointmentData - Appointment details
 */
export const sendAppointmentCancellationEmail = async (email, appointmentData) => {
  try {
    const emailTransporter = initTransporter();

    const mailOptions = {
      from: `"FurEver Care" <${process.env.SMTP_USER || 'noreply@furevercare.com'}>`,
      to: email,
      subject: 'Appointment Cancelled - FurEver Care',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Appointment Cancelled</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #20b2aa 0%, #ff6b6b 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="color: white; margin: 0;">FurEver Care</h1>
          </div>
          
          <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; border: 1px solid #e0e0e0;">
            <h2 style="color: #ff6b6b; margin-top: 0;">Appointment Cancelled</h2>
            
            <p>Hello ${appointmentData.owner_name || 'there'},</p>
            
            <p>We regret to inform you that your appointment date has expired. Please book again to schedule a new appointment.</p>
            
            <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #ff6b6b;">
              <p style="margin: 0 0 10px 0;"><strong>Cancelled Appointment Details:</strong></p>
              <p style="margin: 5px 0;"><strong>Service:</strong> ${appointmentData.service}</p>
              <p style="margin: 5px 0;"><strong>Pet Name:</strong> ${appointmentData.pet_name}</p>
              <p style="margin: 5px 0;"><strong>Date:</strong> ${new Date(appointmentData.date).toLocaleDateString()}</p>
              <p style="margin: 5px 0;"><strong>Time:</strong> ${appointmentData.time}</p>
            </div>
            
            <p>We apologize for any inconvenience. Please visit our website to book a new appointment at your convenience.</p>
            
            <p>If you have any questions or concerns, please don't hesitate to contact us.</p>
            
            <hr style="border: none; border-top: 1px solid #e0e0e0; margin: 30px 0;">
            
            <p style="font-size: 12px; color: #999; text-align: center;">
              © ${new Date().getFullYear()} FurEver Care. All rights reserved.
            </p>
          </div>
        </body>
        </html>
      `,
      text: `
        Appointment Cancelled - FurEver Care
        
        Hello ${appointmentData.owner_name || 'there'},
        
        We regret to inform you that your appointment date has expired. Please book again to schedule a new appointment.
        
        Cancelled Appointment Details:
        Service: ${appointmentData.service}
        Pet Name: ${appointmentData.pet_name}
        Date: ${new Date(appointmentData.date).toLocaleDateString()}
        Time: ${appointmentData.time}
        
        We apologize for any inconvenience. Please visit our website to book a new appointment.
      `,
    };

    const info = await emailTransporter.sendMail(mailOptions);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Email sending error:', error);
    throw new Error('Failed to send appointment cancellation email');
  }
};

/**
 * Send adoption approval email
 * @param {string} email - Recipient email
 * @param {object} adoptionData - Adoption application details
 */
export const sendAdoptionApprovalEmail = async (email, adoptionData) => {
  try {
    const emailTransporter = initTransporter();

    const mailOptions = {
      from: `"FurEver Care" <${process.env.SMTP_USER || 'noreply@furevercare.com'}>`,
      to: email,
      subject: 'Adoption Application Approved - FurEver Care',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Adoption Approved</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #20b2aa 0%, #ff6b6b 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="color: white; margin: 0;">FurEver Care</h1>
          </div>
          
          <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; border: 1px solid #e0e0e0;">
            <h2 style="color: #20b2aa; margin-top: 0;">Congratulations! Your Adoption Application is Approved</h2>
            
            <p>Hello ${adoptionData.full_name || 'there'},</p>
            
            <p>We're thrilled to inform you that your adoption application has been approved!</p>
            
            <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #20b2aa;">
              <p style="margin: 0 0 10px 0;"><strong>Adoption Details:</strong></p>
              ${adoptionData.pet ? `
                <p style="margin: 5px 0;"><strong>Pet Name:</strong> ${adoptionData.pet.name || 'N/A'}</p>
                <p style="margin: 5px 0;"><strong>Breed:</strong> ${adoptionData.pet.breed || 'N/A'}</p>
                <p style="margin: 5px 0;"><strong>Type:</strong> ${adoptionData.pet.type || 'N/A'}</p>
              ` : ''}
            </div>
            
            <p><strong>Your adoption application is approved. Contact us for further details.</strong></p>
            
            <p>Please contact us at your earliest convenience to complete the adoption process. We'll guide you through the next steps and help you prepare for bringing your new pet home.</p>
            
            <p>We're excited to help you welcome your new family member!</p>
            
            <hr style="border: none; border-top: 1px solid #e0e0e0; margin: 30px 0;">
            
            <p style="font-size: 12px; color: #999; text-align: center;">
              © ${new Date().getFullYear()} FurEver Care. All rights reserved.
            </p>
          </div>
        </body>
        </html>
      `,
      text: `
        Adoption Application Approved - FurEver Care
        
        Hello ${adoptionData.full_name || 'there'},
        
        We're thrilled to inform you that your adoption application has been approved!
        
        Your adoption application is approved. Contact us for further details.
        
        Please contact us at your earliest convenience to complete the adoption process.
      `,
    };

    const info = await emailTransporter.sendMail(mailOptions);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Email sending error:', error);
    throw new Error('Failed to send adoption approval email');
  }
};

/**
 * Send adoption rejection email
 * @param {string} email - Recipient email
 * @param {object} adoptionData - Adoption application details
 */
export const sendAdoptionRejectionEmail = async (email, adoptionData) => {
  try {
    const emailTransporter = initTransporter();

    const mailOptions = {
      from: `"FurEver Care" <${process.env.SMTP_USER || 'noreply@furevercare.com'}>`,
      to: email,
      subject: 'Adoption Application Status - FurEver Care',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Adoption Application Status</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #20b2aa 0%, #ff6b6b 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="color: white; margin: 0;">FurEver Care</h1>
          </div>
          
          <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; border: 1px solid #e0e0e0;">
            <h2 style="color: #ff6b6b; margin-top: 0;">Adoption Application Status</h2>
            
            <p>Hello ${adoptionData.full_name || 'there'},</p>
            
            <p>We regret to inform you that your adoption application has been rejected due to invalid details.</p>
            
            <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #ff6b6b;">
              <p style="margin: 0 0 10px 0;"><strong>Application Details:</strong></p>
              ${adoptionData.pet ? `
                <p style="margin: 5px 0;"><strong>Pet Name:</strong> ${adoptionData.pet.name || 'N/A'}</p>
                <p style="margin: 5px 0;"><strong>Breed:</strong> ${adoptionData.pet.breed || 'N/A'}</p>
              ` : ''}
            </div>
            
            <p>Your adoption application is rejected due to invalid details.</p>
            
            <p>If you believe this is an error or would like to submit a new application with corrected information, please don't hesitate to contact us. We're here to help you find the perfect pet for your family.</p>
            
            <p>Thank you for your interest in adopting from FurEver Care.</p>
            
            <hr style="border: none; border-top: 1px solid #e0e0e0; margin: 30px 0;">
            
            <p style="font-size: 12px; color: #999; text-align: center;">
              © ${new Date().getFullYear()} FurEver Care. All rights reserved.
            </p>
          </div>
        </body>
        </html>
      `,
      text: `
        Adoption Application Status - FurEver Care
        
        Hello ${adoptionData.full_name || 'there'},
        
        We regret to inform you that your adoption application has been rejected due to invalid details.
        
        Your adoption application is rejected due to invalid details.
        
        If you believe this is an error or would like to submit a new application, please contact us.
      `,
    };

    const info = await emailTransporter.sendMail(mailOptions);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Email sending error:', error);
    throw new Error('Failed to send adoption rejection email');
  }
};

/**
 * Send contact form notification email to admin
 * @param {object} contactData - Contact form data
 * @param {string} contactData.name - Sender's name
 * @param {string} contactData.email - Sender's email
 * @param {string} contactData.phone - Sender's phone (optional)
 * @param {string} contactData.message - Message content
 */
export const sendContactFormEmail = async (contactData) => {
  try {
    const emailTransporter = initTransporter();
    const adminEmail = process.env.ADMIN_EMAIL || process.env.SMTP_USER || 'admin@furevercare.com';

    const mailOptions = {
      from: `"FurEver Care Contact Form" <${process.env.SMTP_USER || 'noreply@furevercare.com'}>`,
      to: adminEmail,
      subject: `New Contact Form Submission from ${contactData.name} - FurEver Care`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>New Contact Form Submission</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #20b2aa 0%, #ff6b6b 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="color: white; margin: 0;">New Contact Form Submission</h1>
          </div>
          
          <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; border: 1px solid #e0e0e0;">
            <h2 style="color: #20b2aa; margin-top: 0;">You have a new contact form submission</h2>
            
            <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #20b2aa;">
              <p style="margin: 0 0 15px 0;"><strong style="color: #20b2aa;">Name:</strong> ${contactData.name || 'N/A'}</p>
              <p style="margin: 0 0 15px 0;"><strong style="color: #20b2aa;">Email:</strong> <a href="mailto:${contactData.email || ''}" style="color: #20b2aa; text-decoration: none;">${contactData.email || 'N/A'}</a></p>
              ${contactData.phone ? `<p style="margin: 0 0 15px 0;"><strong style="color: #20b2aa;">Phone:</strong> <a href="tel:${contactData.phone}" style="color: #20b2aa; text-decoration: none;">${contactData.phone}</a></p>` : ''}
            </div>
            
            <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #ff6b6b;">
              <p style="margin: 0 0 10px 0;"><strong style="color: #ff6b6b;">Message:</strong></p>
              <p style="margin: 0; white-space: pre-wrap; color: #333;">${contactData.message || 'N/A'}</p>
            </div>
            
            <p style="font-size: 14px; color: #666; margin-top: 30px;">
              Please respond to this inquiry within 24 hours. You can reply directly to this email at: <a href="mailto:${contactData.email || ''}" style="color: #20b2aa;">${contactData.email || 'N/A'}</a>
            </p>
            
            <hr style="border: none; border-top: 1px solid #e0e0e0; margin: 30px 0;">
            
            <p style="font-size: 12px; color: #999; text-align: center;">
              © ${new Date().getFullYear()} FurEver Care. All rights reserved.
            </p>
          </div>
        </body>
        </html>
      `,
      text: `
        New Contact Form Submission - FurEver Care
        
        You have a new contact form submission:
        
        Name: ${contactData.name || 'N/A'}
        Email: ${contactData.email || 'N/A'}
        ${contactData.phone ? `Phone: ${contactData.phone}\n` : ''}
        
        Message:
        ${contactData.message || 'N/A'}
        
        Please respond to this inquiry within 24 hours.
      `,
    };

    const info = await emailTransporter.sendMail(mailOptions);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Email sending error:', error);
    throw new Error('Failed to send contact form email');
  }
};

/**
 * Send email to user when admin updates their contact inquiry status (read / replied / archived)
 * @param {string} email - User's email (contact form submitter)
 * @param {object} data - { name, status: 'read'|'replied'|'archived', message }
 */
const escapeHtml = (s) => (s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const sendContactStatusUpdateEmail = async (email, data) => {
  const { name, status, message } = data;
  const rawSnippet = (message && message.length > 120) ? message.slice(0, 120) + '...' : (message || '');
  const messageSnippet = escapeHtml(rawSnippet);
  const statusLabels = {
    read: 'has been read',
    replied: 'has been replied to',
    archived: 'has been archived',
  };
  const statusLabel = statusLabels[status] || `is now ${status}`;
  const subjectLines = {
    read: 'Your message has been read - FurEver Care',
    replied: 'We replied to your message - FurEver Care',
    archived: 'Your message has been archived - FurEver Care',
  };
  const subject = subjectLines[status] || `Your message ${statusLabel} - FurEver Care`;

  try {
    const emailTransporter = initTransporter();
    const mailOptions = {
      from: `"FurEver Care" <${process.env.SMTP_USER || 'noreply@furevercare.com'}>`,
      to: email,
      subject,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Message status update</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #20b2aa 0%, #ff6b6b 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="color: white; margin: 0;">FurEver Care</h1>
          </div>
          <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; border: 1px solid #e0e0e0;">
            <h2 style="color: #20b2aa; margin-top: 0;">Your message ${statusLabel}</h2>
            <p>Hello ${name || 'there'},</p>
            <p>This is to inform you that your contact form message to FurEver Care ${statusLabel}.</p>
            ${messageSnippet ? `
            <div style="background: white; padding: 16px; border-radius: 8px; margin: 16px 0; border-left: 4px solid #20b2aa;">
              <p style="margin: 0 0 8px 0; font-size: 14px; color: #666;">Your message:</p>
              <p style="margin: 0; white-space: pre-wrap; font-size: 14px;">${messageSnippet}</p>
            </div>
            ` : ''}
            ${status === 'replied' ? '<p>Please check your inbox (and spam folder) for our reply. If you have any further questions, feel free to contact us again.</p>' : ''}
            <p>Thank you for reaching out to us.</p>
            <hr style="border: none; border-top: 1px solid #e0e0e0; margin: 30px 0;">
            <p style="font-size: 12px; color: #999; text-align: center;">© ${new Date().getFullYear()} FurEver Care. All rights reserved.</p>
          </div>
        </body>
        </html>
      `,
      text: `
        FurEver Care - Your message ${statusLabel}

        Hello ${name || 'there'},

        This is to inform you that your contact form message to FurEver Care ${statusLabel}.
        ${rawSnippet ? `\nYour message:\n${rawSnippet}\n` : ''}
        ${status === 'replied' ? 'Please check your inbox (and spam folder) for our reply.' : ''}
        Thank you for reaching out to us.
      `,
    };
    const info = await emailTransporter.sendMail(mailOptions);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Email sending error:', error);
    throw new Error('Failed to send contact status update email');
  }
};

const getAdminEmail = () => process.env.ADMIN_EMAIL || process.env.SMTP_USER || 'admin@furevercare.com';

/**
 * Notify admin when a new user registers
 */
export const sendNewUserRegistrationEmailToAdmin = async (data) => {
  const { username, email, phone } = data;
  const adminEmail = getAdminEmail();
  try {
    const emailTransporter = initTransporter();
    await emailTransporter.sendMail({
      from: `"FurEver Care" <${process.env.SMTP_USER || 'noreply@furevercare.com'}>`,
      to: adminEmail,
      subject: `New user registered: ${username || email} - FurEver Care`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px;">
          <h2 style="color: #20b2aa;">New user registration</h2>
          <p><strong>Username:</strong> ${escapeHtml(username || '')}</p>
          <p><strong>Email:</strong> ${escapeHtml(email || '')}</p>
          ${phone ? `<p><strong>Phone:</strong> ${escapeHtml(phone)}</p>` : ''}
          <p style="color: #666; font-size: 14px;">They can now book appointments, apply for adoptions, and submit reviews.</p>
        </div>
      `,
      text: `New user registered.\nUsername: ${username || ''}\nEmail: ${email || ''}\n${phone ? `Phone: ${phone}\n` : ''}`,
    });
    return { success: true };
  } catch (error) {
    console.error('Admin new user email error:', error);
    throw error;
  }
};

/**
 * Notify admin when a user books an appointment
 */
export const sendNewAppointmentBookingEmailToAdmin = async (data) => {
  const { owner_name, userEmail, service, date, time, pet_name, pet_type, phone, notes } = data;
  const adminEmail = getAdminEmail();
  const dateStr = date ? new Date(date).toLocaleDateString() : '';
  try {
    const emailTransporter = initTransporter();
    await emailTransporter.sendMail({
      from: `"FurEver Care" <${process.env.SMTP_USER || 'noreply@furevercare.com'}>`,
      to: adminEmail,
      subject: `New appointment booked: ${service} - ${dateStr} - FurEver Care`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px;">
          <h2 style="color: #20b2aa;">New appointment booking</h2>
          <p><strong>Owner:</strong> ${escapeHtml(owner_name || '')}</p>
          <p><strong>Email:</strong> ${escapeHtml(userEmail || '')}</p>
          <p><strong>Phone:</strong> ${escapeHtml(phone || '')}</p>
          <p><strong>Service:</strong> ${escapeHtml(service || '')}</p>
          <p><strong>Date:</strong> ${dateStr}</p>
          <p><strong>Time:</strong> ${escapeHtml(time || '')}</p>
          <p><strong>Pet:</strong> ${escapeHtml(pet_name || '')} (${escapeHtml(pet_type || '')})</p>
          ${notes ? `<p><strong>Notes:</strong> ${escapeHtml(notes)}</p>` : ''}
        </div>
      `,
      text: `New appointment: ${service} on ${dateStr} at ${time}. Owner: ${owner_name}, Email: ${userEmail}, Phone: ${phone}`,
    });
    return { success: true };
  } catch (error) {
    console.error('Admin new appointment email error:', error);
    throw error;
  }
};

/**
 * Notify admin when a user applies for adoption
 */
export const sendNewAdoptionApplicationEmailToAdmin = async (data) => {
  const { full_name, email, phone, pet } = data;
  const petName = pet?.name || 'Unknown pet';
  const adminEmail = getAdminEmail();
  try {
    const emailTransporter = initTransporter();
    await emailTransporter.sendMail({
      from: `"FurEver Care" <${process.env.SMTP_USER || 'noreply@furevercare.com'}>`,
      to: adminEmail,
      subject: `New adoption application: ${full_name} for ${petName} - FurEver Care`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px;">
          <h2 style="color: #20b2aa;">New adoption application</h2>
          <p><strong>Applicant:</strong> ${escapeHtml(full_name || '')}</p>
          <p><strong>Email:</strong> ${escapeHtml(email || '')}</p>
          <p><strong>Phone:</strong> ${escapeHtml(phone || '')}</p>
          <p><strong>Pet:</strong> ${escapeHtml(petName)}${pet?.breed ? ` (${escapeHtml(pet.breed)})` : ''}${pet?.type ? ` - ${escapeHtml(pet.type)}` : ''}</p>
        </div>
      `,
      text: `New adoption application from ${full_name}, email: ${email}, phone: ${phone}, pet: ${petName}`,
    });
    return { success: true };
  } catch (error) {
    console.error('Admin new adoption email error:', error);
    throw error;
  }
};

/**
 * Notify admin when a user submits a review
 */
export const sendNewReviewEmailToAdmin = async (data) => {
  const { full_name, email, rating, comment } = data;
  const adminEmail = getAdminEmail();
  const commentSnippet = (comment && comment.length > 200) ? comment.slice(0, 200) + '...' : (comment || '');
  try {
    const emailTransporter = initTransporter();
    await emailTransporter.sendMail({
      from: `"FurEver Care" <${process.env.SMTP_USER || 'noreply@furevercare.com'}>`,
      to: adminEmail,
      subject: `New review: ${full_name} - ${rating} star(s) - FurEver Care`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px;">
          <h2 style="color: #20b2aa;">New review submitted</h2>
          <p><strong>Name:</strong> ${escapeHtml(full_name || '')}</p>
          <p><strong>Email:</strong> ${escapeHtml(email || '')}</p>
          <p><strong>Rating:</strong> ${Number(rating) || 0} / 5</p>
          <p><strong>Comment:</strong></p>
          <p style="white-space: pre-wrap; background: #f5f5f5; padding: 12px; border-radius: 8px;">${escapeHtml(commentSnippet)}</p>
        </div>
      `,
      text: `New review from ${full_name} (${email}). Rating: ${rating}. Comment: ${commentSnippet}`,
    });
    return { success: true };
  } catch (error) {
    console.error('Admin new review email error:', error);
    throw error;
  }
};/**
 * Notify admin when a user cancels their appointment
 */
export const sendAppointmentCancelledByUserEmailToAdmin = async (data) => {
  const { owner_name, userEmail, service, date, time, pet_name, pet_type, phone } = data;
  const adminEmail = getAdminEmail();
  const dateStr = date ? new Date(date).toLocaleDateString() : '';
  try {
    const emailTransporter = initTransporter();
    await emailTransporter.sendMail({
      from: `"FurEver Care" <${process.env.SMTP_USER || 'noreply@furevercare.com'}>`,
      to: adminEmail,
      subject: `Appointment cancelled by user: ${service} - ${dateStr} - FurEver Care`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px;">
          <h2 style="color: #ff6b6b;">User cancelled appointment</h2>
          <p>A user has cancelled their appointment.</p>
          <p><strong>Owner:</strong> ${escapeHtml(owner_name || '')}</p>
          <p><strong>Email:</strong> ${escapeHtml(userEmail || '')}</p>
          <p><strong>Phone:</strong> ${escapeHtml(phone || '')}</p>
          <p><strong>Service:</strong> ${escapeHtml(service || '')}</p>
          <p><strong>Was scheduled:</strong> ${dateStr} at ${escapeHtml(time || '')}</p>
          <p><strong>Pet:</strong> ${escapeHtml(pet_name || '')} (${escapeHtml(pet_type || '')})</p>
        </div>
      `,
      text: `User cancelled appointment: ${service} on ${dateStr} at ${time}. Owner: ${owner_name}, Email: ${userEmail}`,
    });
    return { success: true };
  } catch (error) {
    console.error('Admin appointment cancelled email error:', error);
    throw error;
  }
};

/**
 * Notify admin when a user reschedules their appointment
 */
export const sendAppointmentRescheduledByUserEmailToAdmin = async (data) => {
  const { owner_name, userEmail, service, pet_name, pet_type, phone, oldDate, oldTime, newDate, newTime } = data;
  const adminEmail = getAdminEmail();
  const oldDateStr = oldDate ? new Date(oldDate).toLocaleDateString() : '';
  const newDateStr = newDate ? new Date(newDate).toLocaleDateString() : '';
  try {
    const emailTransporter = initTransporter();
    await emailTransporter.sendMail({
      from: `"FurEver Care" <${process.env.SMTP_USER || 'noreply@furevercare.com'}>`,
      to: adminEmail,
      subject: `Appointment rescheduled by user: ${service} - FurEver Care`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px;">
          <h2 style="color: #20b2aa;">User rescheduled appointment</h2>
          <p><strong>Owner:</strong> ${escapeHtml(owner_name || '')}</p>
          <p><strong>Email:</strong> ${escapeHtml(userEmail || '')}</p>
          <p><strong>Phone:</strong> ${escapeHtml(phone || '')}</p>
          <p><strong>Service:</strong> ${escapeHtml(service || '')}</p>
          <p><strong>Pet:</strong> ${escapeHtml(pet_name || '')} (${escapeHtml(pet_type || '')})</p>
          <p><strong>Previous:</strong> ${oldDateStr} at ${escapeHtml(oldTime || '')}</p>
          <p><strong>New date & time:</strong> ${newDateStr} at ${escapeHtml(newTime || '')}</p>
        </div>
      `,
      text: `User rescheduled: ${service}. From ${oldDateStr} ${oldTime} to ${newDateStr} ${newTime}. Owner: ${owner_name}, Email: ${userEmail}`,
    });
    return { success: true };
  } catch (error) {
    console.error('Admin appointment rescheduled email error:', error);
    throw error;
  }
};

/**
 * Notify admin when they confirm an appointment (for records)
 */
export const sendAppointmentConfirmedByAdminEmailToAdmin = async (data) => {
  const { owner_name, userEmail, service, date, time, pet_name, pet_type, phone } = data;
  const adminEmail = getAdminEmail();
  const dateStr = date ? new Date(date).toLocaleDateString() : '';
  try {
    const emailTransporter = initTransporter();
    await emailTransporter.sendMail({
      from: `"FurEver Care" <${process.env.SMTP_USER || 'noreply@furevercare.com'}>`,
      to: adminEmail,
      subject: `Appointment confirmed (by you): ${service} - ${dateStr} - FurEver Care`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px;">
          <h2 style="color: #20b2aa;">Appointment confirmed</h2>
          <p>You confirmed the following appointment. The customer has been notified by email.</p>
          <p><strong>Owner:</strong> ${escapeHtml(owner_name || '')}</p>
          <p><strong>Customer email:</strong> ${escapeHtml(userEmail || '')}</p>
          <p><strong>Phone:</strong> ${escapeHtml(phone || '')}</p>
          <p><strong>Service:</strong> ${escapeHtml(service || '')}</p>
          <p><strong>Date & time:</strong> ${dateStr} at ${escapeHtml(time || '')}</p>
          <p><strong>Pet:</strong> ${escapeHtml(pet_name || '')} (${escapeHtml(pet_type || '')})</p>
        </div>
      `,
      text: `Appointment confirmed: ${service} on ${dateStr} at ${time}. Owner: ${owner_name}, Email: ${userEmail}`,
    });
    return { success: true };
  } catch (error) {
    console.error('Admin appointment confirmed email error:', error);
    throw error;
  }
};
