import express from 'express';
import jwt from 'jsonwebtoken';
import { sanitizeBody } from '../middleware/sanitize.js';
import { authRateLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

// Hard-coded admin credentials
const ADMIN_CREDENTIALS = {
  username: 'Admin',
  email: 'karansawntbcaintern@gmail.com',
  password: 'Karanadmin@2006',
};

// Generate a hash for the admin password (run this once to get the hash)
// const hash = await bcrypt.hash(ADMIN_CREDENTIALS.password, 12);
// For now, we'll hash it on the fly for comparison

const generateToken = (adminId) => {
  return jwt.sign({ id: adminId, role: 'admin', type: 'admin' }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d',
  });
};

/**
 * @route   POST /api/admin/auth/login
 * @desc    Admin login (hard-coded credentials)
 * @access  Public
 */
router.post('/login', sanitizeBody, authRateLimiter, async (req, res) => {
  try {
    const { email, password, username } = req.body;

    // Validation: Check required fields
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required',
        errors: {
          email: !email ? 'Email is required' : undefined,
          password: !password ? 'Password is required' : undefined,
        }
      });
    }

    // Check if credentials match (case-insensitive email)
    const emailMatch = email.toLowerCase().trim() === ADMIN_CREDENTIALS.email.toLowerCase();
    const usernameMatch = username && username.trim() === ADMIN_CREDENTIALS.username;
    
    if (!emailMatch && !usernameMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid Admin Credentials',
      });
    }

    // Compare password directly (hard-coded credentials)
    const passwordMatch = password === ADMIN_CREDENTIALS.password;

    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid Admin Credentials',
      });
    }

    // Generate admin token
    const adminId = 'admin-' + Date.now(); // Unique admin identifier
    const token = generateToken(adminId);

    res.status(200).json({
      success: true,
      message: 'Admin login successful',
      token,
      admin: {
        id: adminId,
        username: ADMIN_CREDENTIALS.username,
        email: ADMIN_CREDENTIALS.email,
        role: 'admin',
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error during admin login',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * @route   GET /api/admin/auth/me
 * @desc    Get current admin
 * @access  Private (Admin)
 */
router.get('/me', async (req, res) => {
  try {
    // This will be protected by admin middleware
    res.status(200).json({
      success: true,
      admin: {
        username: ADMIN_CREDENTIALS.username,
        email: ADMIN_CREDENTIALS.email,
        role: 'admin',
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

export default router;

