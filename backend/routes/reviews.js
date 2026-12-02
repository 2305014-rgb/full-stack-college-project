import express from 'express';
import Review from '../models/Review.js';
import { protect } from '../middleware/auth.js';
import { sanitizeBody } from '../middleware/sanitize.js';
import { isValidEmail } from '../utils/validators.js';
import { sendNewReviewEmailToAdmin } from '../utils/emailService.js';

const router = express.Router();

/**
 * @route   GET /api/reviews
 * @desc    Get all approved reviews (public) or all reviews (admin)
 * @access  Public (approved only) / Private (all for admin)
 */
router.get('/', async (req, res) => {
  try {
    // If no auth, only return approved reviews
    // If admin, return all reviews
    let query = { status: 'approved' };
    
    // Check if user is admin (optional - can be added later)
    if (req.headers.authorization) {
      try {
        const jwt = require('jsonwebtoken');
        const token = req.headers.authorization.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        // If admin token, show all reviews (can be enhanced later)
        // For now, only show approved reviews publicly
      } catch (err) {
        // Not authenticated or invalid token - show only approved
      }
    }

    const reviews = await Review.find(query)
      .populate('user', 'email')
      .sort({ createdAt: -1 })
      .limit(50) // Limit to latest 50 reviews
      .lean();

    res.status(200).json({
      success: true,
      count: reviews.length,
      data: reviews,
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
 * @route   POST /api/reviews
 * @desc    Create new review
 * @access  Private
 */
router.post('/', protect, sanitizeBody, async (req, res) => {
  try {
    const { full_name, email, rating, comment } = req.body;

    // Validation: Required fields
    const errors = {};

    if (!full_name || full_name.trim().length < 2) {
      errors.full_name = 'Full name is required and must be at least 2 characters';
    }

    if (full_name && full_name.trim().length > 100) {
      errors.full_name = 'Full name must be less than 100 characters';
    }

    if (!email) {
      errors.email = 'Email is required';
    } else if (!isValidEmail(email)) {
      errors.email = 'Please provide a valid email address';
    }

    if (!rating) {
      errors.rating = 'Rating is required';
    } else if (typeof rating !== 'number' || rating < 1 || rating > 5) {
      errors.rating = 'Rating must be a number between 1 and 5';
    }

    if (!comment || comment.trim().length < 10) {
      errors.comment = 'Review comment is required and must be at least 10 characters';
    }

    if (comment && comment.trim().length > 1000) {
      errors.comment = 'Review comment must be less than 1000 characters';
    }

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors
      });
    }

    // Check if user already submitted a review (optional - can allow multiple)
    // For now, we'll allow multiple reviews from same user

    // Create review
    const reviewData = {
      user: req.user._id,
      full_name: full_name.trim(),
      email: email.toLowerCase().trim(),
      rating: parseInt(rating),
      comment: comment.trim(),
      status: 'approved', // Auto-approve for now
    };

    const review = await Review.create(reviewData);

    sendNewReviewEmailToAdmin({
      full_name: reviewData.full_name,
      email: reviewData.email,
      rating: reviewData.rating,
      comment: reviewData.comment,
    }).catch(err => console.error('Admin new review notification failed:', err));

    const populatedReview = await Review.findById(review._id)
      .populate('user', 'email')
      .lean();

    res.status(201).json({
      success: true,
      message: 'Review submitted successfully',
      data: populatedReview,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const errors = {};
      Object.keys(error.errors).forEach(key => {
        errors[key] = error.errors[key].message;
      });
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * @route   GET /api/reviews/my-reviews
 * @desc    Get current user's reviews
 * @access  Private
 */
router.get('/my-reviews', protect, async (req, res) => {
  try {
    const reviews = await Review.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      count: reviews.length,
      data: reviews,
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

