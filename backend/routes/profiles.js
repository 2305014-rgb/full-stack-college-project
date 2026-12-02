import express from 'express';
import Profile from '../models/Profile.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/me', protect, async (req, res) => {
  try {
    const profile = await Profile.findOne({ user: req.user._id });

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Profile not found',
      });
    }

    res.status(200).json({
      success: true,
      data: profile,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Server error',
    });
  }
});

router.put('/me', protect, async (req, res) => {
  try {
    let profile = await Profile.findOne({ user: req.user._id });

    if (!profile) {
      profile = await Profile.create({
        user: req.user._id,
        username: req.body.username || req.user.email.split('@')[0],
        email: req.user.email,
        phone: req.body.phone || null,
      });
    } else {
      profile = await Profile.findOneAndUpdate(
        { user: req.user._id },
        {
          username: req.body.username || profile.username,
          phone: req.body.phone !== undefined ? req.body.phone : profile.phone,
        },
        { new: true, runValidators: true }
      );
    }

    res.status(200).json({
      success: true,
      data: profile,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Server error',
    });
  }
});

export default router;

