import express from 'express';
import Contact from '../models/Contact.js';
import { protect } from '../middleware/auth.js';
import { adminProtect } from '../middleware/adminAuth.js';
import { sanitizeBody } from '../middleware/sanitize.js';
import { isValidEmail } from '../utils/validators.js';
import { sendContactFormEmail } from '../utils/emailService.js';

const router = express.Router();

/**
 * @route   POST /api/contacts
 * @desc    Submit contact form
 * @access  Public
 */
router.post('/', sanitizeBody, async (req, res) => {
  try {
    const { name, email, phone, message } = req.body;

    // Validation
    const errors = {};

    if (!name || name.trim().length < 2 || name.trim().length > 100) {
      errors.name = 'Name is required and must be between 2 and 100 characters';
    }

    if (!email || !isValidEmail(email)) {
      errors.email = 'Please provide a valid email address';
    }

    if (!message || message.trim().length < 10 || message.trim().length > 2000) {
      errors.message = 'Message is required and must be between 10 and 2000 characters';
    }

    // Phone is optional, but if provided, validate it
    if (phone && phone.trim().length > 0) {
      const phoneRegex = /^[0-9]{10}$/;
      const cleanedPhone = phone.replace(/\D/g, '');
      if (cleanedPhone.length !== 10) {
        errors.phone = 'Phone number must be exactly 10 digits';
      }
    }

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors
      });
    }

    // Create contact submission
    const contact = await Contact.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      phone: phone ? phone.replace(/\D/g, '') : null,
      message: message.trim(),
      status: 'new',
    });

    // Send email notification to admin
    try {
      await sendContactFormEmail({
        name: contact.name,
        email: contact.email,
        phone: contact.phone,
        message: contact.message,
      });
    } catch (emailError) {
      console.error('Failed to send contact form email:', emailError);
      // Don't fail the request if email fails
    }

    res.status(201).json({
      success: true,
      message: 'Thank you for contacting us! We will get back to you within 24 hours.',
      data: {
        id: contact._id,
        name: contact.name,
        email: contact.email,
      },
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
 * @route   GET /api/contacts
 * @desc    Get all contact submissions (Admin only)
 * @access  Private (Admin)
 */
router.get('/', adminProtect, async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    
    const query = {};
    if (status && ['new', 'read', 'replied', 'archived'].includes(status)) {
      query.status = status;
    }

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const contacts = await Contact.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum)
      .lean();

    const total = await Contact.countDocuments(query);

    res.status(200).json({
      success: true,
      count: contacts.length,
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
      data: contacts,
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
 * @route   GET /api/contacts/:id
 * @desc    Get single contact submission (Admin only)
 * @access  Private (Admin)
 */
router.get('/:id', adminProtect, async (req, res) => {
  try {
    const contact = await Contact.findById(req.params.id);

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: 'Contact submission not found',
      });
    }

    res.status(200).json({
      success: true,
      data: contact,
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
 * @route   PUT /api/contacts/:id
 * @desc    Update contact submission status or notes (Admin only)
 * @access  Private (Admin)
 */
router.put('/:id', adminProtect, sanitizeBody, async (req, res) => {
  try {
    const { status, admin_notes } = req.body;

    const updateData = {};

    if (status && ['new', 'read', 'replied', 'archived'].includes(status)) {
      updateData.status = status;
    }

    if (admin_notes !== undefined) {
      updateData.admin_notes = admin_notes ? admin_notes.trim() : null;
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No valid fields to update',
      });
    }

    const contact = await Contact.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: 'Contact submission not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Contact submission updated successfully',
      data: contact,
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
 * @route   DELETE /api/contacts/:id
 * @desc    Delete contact submission (Admin only)
 * @access  Private (Admin)
 */
router.delete('/:id', adminProtect, async (req, res) => {
  try {
    const contact = await Contact.findByIdAndDelete(req.params.id);

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: 'Contact submission not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Contact submission deleted successfully',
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

