import express from 'express';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import User from '../models/User.js';
import Profile from '../models/Profile.js';
import { protect } from '../middleware/auth.js';
import { authRateLimiter, passwordResetRateLimiter } from '../middleware/rateLimiter.js';
import { sanitizeBody } from '../middleware/sanitize.js';
import { isValidEmail, isValidPhone, validatePassword } from '../utils/validators.js';
import { sendPasswordResetEmail, sendWelcomeEmail, sendOTPEmail, sendNewUserRegistrationEmailToAdmin, sendLoginNotificationEmail } from '../utils/emailService.js';

const router = express.Router();

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d',
  });
};

/**
 * @route   POST /api/auth/register
 * @desc    Register a new user
 * @access  Public
 */
router.post('/register', sanitizeBody, async (req, res) => {
  try {
    const { email, password, username, phone } = req.body;

    // Validation: Check required fields
    if (!email || !password || !username) {
      return res.status(400).json({
        success: false,
        message: 'Email, password, and username are required',
        errors: {
          email: !email ? 'Email is required' : undefined,
          password: !password ? 'Password is required' : undefined,
          username: !username ? 'Username is required' : undefined,
        }
      });
    }

    // Validation: Email format
    if (!isValidEmail(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address',
        errors: {
          email: 'Invalid email format'
        }
      });
    }

    // Validation: Password strength
    const passwordValidation = validatePassword(password);
    if (!passwordValidation.valid) {
      return res.status(400).json({
        success: false,
        message: 'Password does not meet requirements',
        errors: {
          password: passwordValidation.errors
        }
      });
    }

    // Validation: Username length
    if (username.trim().length < 3) {
      return res.status(400).json({
        success: false,
        message: 'Username must be at least 3 characters',
        errors: {
          username: 'Username must be at least 3 characters'
        }
      });
    }

    if (username.trim().length > 30) {
      return res.status(400).json({
        success: false,
        message: 'Username cannot exceed 30 characters',
        errors: {
          username: 'Username cannot exceed 30 characters'
        }
      });
    }

    // Validation: Phone number (if provided)
    if (phone) {
      if (!isValidPhone(phone)) {
        return res.status(400).json({
          success: false,
          message: 'Phone number must be exactly 10 digits',
          errors: {
            phone: 'Phone number must be exactly 10 digits (numbers only)'
          }
        });
      }

      // Check if phone already exists in User or Profile
      const phoneExistsInUser = await User.findOne({ phone: phone.trim() });
      const phoneExistsInProfile = await Profile.findOne({ phone: phone.trim() });
      
      if (phoneExistsInUser || phoneExistsInProfile) {
        return res.status(400).json({
          success: false,
          message: 'Phone number already exists',
          errors: {
            phone: 'Phone number already exists'
          }
        });
      }
    }

    // Check if email already exists (User model)
    const userExists = await User.findOne({ email: email.toLowerCase().trim() });
    if (userExists) {
      return res.status(400).json({
        success: false,
        message: 'Email already exists',
        errors: {
          email: 'Email already exists'
        }
      });
    }

    // Check if email already exists in Profile (for consistency)
    const emailExistsInProfile = await Profile.findOne({ email: email.toLowerCase().trim() });
    if (emailExistsInProfile) {
      return res.status(400).json({
        success: false,
        message: 'Email already exists',
        errors: {
          email: 'Email already exists'
        }
      });
    }

    // Create user
    const userData = {
      email: email.toLowerCase().trim(),
      password, // Will be hashed by pre-save hook
    };

    if (phone) {
      userData.phone = phone.trim();
    }

    const user = await User.create(userData);

    // Create profile
    const profileData = {
      user: user._id,
      username: username.trim(),
      email: user.email,
    };

    if (phone) {
      profileData.phone = phone.trim();
    }

    try {
      await Profile.create(profileData);
    } catch (profileError) {
      // Avoid orphaned users if profile creation fails (e.g. unique constraint)
      await User.findByIdAndDelete(user._id).catch(() => {});
      throw profileError;
    }

    // Generate token
    const token = generateToken(user._id);

    // Send welcome email (non-blocking)
    sendWelcomeEmail(user.email, username).catch(err => {
      console.error('Welcome email failed:', err.message || err);
    });
    // Notify admin of new registration (non-blocking)
    sendNewUserRegistrationEmailToAdmin({
      username: username.trim(),
      email: user.email,
      phone: user.phone || null,
    }).catch(err => console.error('Admin new user notification failed:', err.message || err));

    res.status(201).json({
      success: true,
      message: 'Registration successful. A welcome email has been sent.',
      token,
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    // Handle duplicate key errors (MongoDB unique constraint)
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern)[0];
      if (field === 'email') {
        return res.status(400).json({
          success: false,
          message: 'Email already exists',
          errors: {
            email: 'Email already exists'
          }
        });
      }
      if (field === 'phone') {
        return res.status(400).json({
          success: false,
          message: 'Phone number already exists',
          errors: {
            phone: 'Phone number already exists'
          }
        });
      }
    }

    res.status(500).json({
      success: false,
      message: 'Server error during registration',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * @route   POST /api/auth/login
 * @desc    Login user
 * @access  Public
 */
router.post('/login', sanitizeBody, authRateLimiter, async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validation: Check required fields
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password',
        errors: {
          email: !email ? 'Email is required' : undefined,
          password: !password ? 'Password is required' : undefined,
        }
      });
    }

    // Validation: Email format
    if (!isValidEmail(email)) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password', // Generic message for security
      });
    }

    // Find user with password field
    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');

    // Generic error message for security (don't reveal if email exists)
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    // Compare password
    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    // Generate token
    const token = generateToken(user._id);

    // Login notification email (non-blocking)
    Profile.findOne({ user: user._id })
      .then((profile) => {
        const name = profile?.username || user.email.split('@')[0];
        return sendLoginNotificationEmail(user.email, name);
      })
      .catch((err) => console.error('Login email failed:', err.message || err));

    res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error during login',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * @route   GET /api/auth/me
 * @desc    Get current user
 * @access  Private
 */
router.get('/me', protect, async (req, res) => {
  try {
    const profile = await Profile.findOne({ user: req.user._id });
    
    res.status(200).json({
      success: true,
      user: {
        id: req.user._id,
        email: req.user.email,
        role: req.user.role,
        profile: profile || null,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * @route   POST /api/auth/send-otp
 * @desc    Send OTP code to email (after wrong password)
 * @access  Public
 */
router.post('/send-otp', sanitizeBody, passwordResetRateLimiter, async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email',
        errors: {
          email: 'Email is required'
        }
      });
    }

    if (!isValidEmail(email)) {
      // Return generic message even for invalid email format
      return res.status(200).json({
        success: true,
        message: 'If the email exists, a verification code has been sent',
      });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });

    // Generic message for security (don't reveal if email exists)
    if (!user) {
      return res.status(200).json({
        success: true,
        message: 'If the email exists, a verification code has been sent',
      });
    }

    // Generate OTP
    const otpCode = user.generateOTP();
    await user.save({ validateBeforeSave: false });

    try {
      // Send OTP email
      await sendOTPEmail(user.email, otpCode);

      res.status(200).json({
        success: true,
        message: 'If the email exists, a verification code has been sent',
      });
    } catch (emailError) {
      console.error('Email sending error:', emailError.message || emailError);

      // In development, keep OTP so you can still test from the server console log
      if (process.env.NODE_ENV === 'development') {
        return res.status(200).json({
          success: true,
          message:
            'Email delivery failed (check SMTP credentials). OTP was logged in the backend console for development.',
        });
      }

      // Reset OTP fields if email fails in production
      user.otpCode = undefined;
      user.otpExpire = undefined;
      await user.save({ validateBeforeSave: false });

      return res.status(500).json({
        success: false,
        message: 'Failed to send verification code. Please check email settings and try again later.',
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * @route   POST /api/auth/verify-otp
 * @desc    Verify OTP code and allow password reset
 * @access  Public
 */
router.post('/verify-otp', sanitizeBody, async (req, res) => {
  try {
    const { email, otpCode } = req.body;

    if (!email || !otpCode) {
      return res.status(400).json({
        success: false,
        message: 'Email and OTP code are required',
        errors: {
          email: !email ? 'Email is required' : undefined,
          otpCode: !otpCode ? 'OTP code is required' : undefined,
        }
      });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid email format',
        errors: {
          email: 'Invalid email format'
        }
      });
    }

    // Find user with valid OTP and not expired
    const user = await User.findOne({
      email: email.toLowerCase().trim(),
      otpCode: otpCode.trim(),
      otpExpire: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired verification code',
        errors: {
          otpCode: 'Invalid or expired verification code'
        }
      });
    }

    // OTP verified - generate reset token for password reset
    const resetToken = user.getResetPasswordToken();
    // Clear OTP after successful verification
    user.otpCode = undefined;
    user.otpExpire = undefined;
    await user.save({ validateBeforeSave: false });

    res.status(200).json({
      success: true,
      message: 'Verification code verified successfully',
      resetToken: resetToken, // Return token for password reset
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error during OTP verification',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * @route   POST /api/auth/forgot-password
 * @desc    Request password reset (legacy - kept for compatibility)
 * @access  Public
 */
router.post('/forgot-password', sanitizeBody, passwordResetRateLimiter, async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email',
        errors: {
          email: 'Email is required'
        }
      });
    }

    if (!isValidEmail(email)) {
      // Return generic message even for invalid email format
      return res.status(200).json({
        success: true,
        message: 'If the email exists, a reset link has been sent',
      });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });

    // Generic message for security (don't reveal if email exists)
    if (!user) {
      return res.status(200).json({
        success: true,
        message: 'If the email exists, a reset link has been sent',
      });
    }

    // Generate reset token
    const resetToken = user.getResetPasswordToken();
    await user.save({ validateBeforeSave: false });

    // Create reset URL
    const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/reset-password?token=${resetToken}`;

    try {
      // Send email
      await sendPasswordResetEmail(user.email, resetToken, resetUrl);

      res.status(200).json({
        success: true,
        message: 'If the email exists, a reset link has been sent',
      });
    } catch (emailError) {
      // Reset token fields if email fails
      user.resetPasswordToken = undefined;
      user.resetPasswordExpire = undefined;
      await user.save({ validateBeforeSave: false });

      console.error('Email sending error:', emailError);
      return res.status(500).json({
        success: false,
        message: 'Failed to send password reset email. Please try again later.',
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * @route   POST /api/auth/reset-password
 * @desc    Reset password with token (from OTP verification)
 * @access  Public
 */
router.post('/reset-password', sanitizeBody, async (req, res) => {
  try {
    const { token, password, email } = req.body;

    if (!password) {
      return res.status(400).json({
        success: false,
        message: 'Password is required',
        errors: {
          password: 'Password is required'
        }
      });
    }

    let user;

    // If token is provided, use token-based reset (legacy)
    if (token) {
      // Hash token to compare with stored hash
      const hashedToken = crypto
        .createHash('sha256')
        .update(token)
        .digest('hex');

      // Find user with valid token and not expired
      user = await User.findOne({
        resetPasswordToken: hashedToken,
        resetPasswordExpire: { $gt: Date.now() }
      });

      if (!user) {
        return res.status(400).json({
          success: false,
          message: 'Invalid or expired reset token',
          errors: {
            token: 'Invalid or expired reset token'
          }
        });
      }
    } 
    // If email is provided, use OTP-verified reset (new flow)
    else if (email) {
      // Find user with valid reset token (set after OTP verification)
      user = await User.findOne({
        email: email.toLowerCase().trim(),
        resetPasswordToken: { $exists: true, $ne: null },
        resetPasswordExpire: { $gt: Date.now() }
      });

      if (!user) {
        return res.status(400).json({
          success: false,
          message: 'Please verify your email with OTP first',
          errors: {
            email: 'Please verify your email with OTP first'
          }
        });
      }
    } else {
      return res.status(400).json({
        success: false,
        message: 'Token or email is required',
        errors: {
          token: 'Token or email is required'
        }
      });
    }

    // Validate password strength
    const passwordValidation = validatePassword(password);
    if (!passwordValidation.valid) {
      return res.status(400).json({
        success: false,
        message: 'Password does not meet requirements',
        errors: {
          password: passwordValidation.errors
        }
      });
    }

    // Set new password
    user.password = password; // Will be hashed by pre-save hook
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    user.otpCode = undefined; // Clear OTP if exists
    user.otpExpire = undefined;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password reset successful',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error during password reset',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

export default router;
