import express from 'express';
import AdoptionApplication from '../models/AdoptionApplication.js';
import Pet from '../models/Pet.js';
import { protect, authorize } from '../middleware/auth.js';
import { sanitizeBody } from '../middleware/sanitize.js';
import { isValidPhone, isValidEmail } from '../utils/validators.js';
import { sendNewAdoptionApplicationEmailToAdmin } from '../utils/emailService.js';

const router = express.Router();

/**
 * @route   GET /api/adoptions
 * @desc    Get all adoption applications
 * @access  Private
 */
router.get('/', protect, async (req, res) => {
  try {
    let query = {};
    
    if (req.user.role !== 'admin') {
      query.user = req.user._id;
    }

    const applications = await AdoptionApplication.find(query)
      .populate('pet', 'name breed type image_url')
      .populate('user', 'email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: applications.length,
      data: applications,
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
 * @route   POST /api/adoptions
 * @desc    Create new adoption application
 * @access  Private
 */
router.post('/', protect, sanitizeBody, async (req, res) => {
  try {
    const { pet, full_name, email, phone, address, reason } = req.body;

    // Validation: Required fields
    const errors = {};

    if (!pet) {
      errors.pet = 'Pet selection is required';
    }

    if (!full_name || full_name.trim().length < 2) {
      errors.full_name = 'Full name is required and must be at least 2 characters';
    }

    if (!email) {
      errors.email = 'Email is required';
    } else if (!isValidEmail(email)) {
      errors.email = 'Please provide a valid email address';
    }

    if (!phone) {
      errors.phone = 'Phone number is required';
    } else if (!isValidPhone(phone)) {
      errors.phone = 'Phone number must be exactly 10 digits';
    }

    if (!address || address.trim().length < 10) {
      errors.address = 'Address is required and must be at least 10 characters';
    }

    if (!reason || reason.trim().length < 10) {
      errors.reason = 'Reason for adoption is required and must be at least 10 characters';
    }

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors
      });
    }

    // Check if pet exists
    const petDoc = await Pet.findById(pet);
    if (!petDoc) {
      return res.status(404).json({
        success: false,
        message: 'Pet not found',
        errors: {
          pet: 'Pet not found'
        }
      });
    }

    // Check if pet is available
    if (!petDoc.is_available) {
      return res.status(400).json({
        success: false,
        message: 'Pet is not available for adoption',
        errors: {
          pet: 'Pet is not available for adoption'
        }
      });
    }

    // Check if user already has a pending application for this pet
    const existingApplication = await AdoptionApplication.findOne({
      user: req.user._id,
      pet: pet,
      status: 'pending'
    });

    if (existingApplication) {
      return res.status(400).json({
        success: false,
        message: 'You already have a pending application for this pet',
        errors: {
          pet: 'You already have a pending application for this pet'
        }
      });
    }

    // Create application
    const applicationData = {
      user: req.user._id,
      pet: pet,
      full_name: full_name.trim(),
      email: email.toLowerCase().trim(),
      phone: phone.trim(),
      address: address.trim(),
      reason: reason.trim(),
    };

    const application = await AdoptionApplication.create(applicationData);

    sendNewAdoptionApplicationEmailToAdmin({
      full_name: applicationData.full_name,
      email: applicationData.email,
      phone: applicationData.phone,
      pet: { name: petDoc.name, breed: petDoc.breed, type: petDoc.type },
    }).catch(err => console.error('Admin new adoption notification failed:', err));

    res.status(201).json({
      success: true,
      message: 'Adoption application submitted successfully',
      data: application,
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
 * @route   PUT /api/adoptions/:id
 * @desc    Update adoption application status
 * @access  Private/Admin
 */
router.put('/:id', protect, authorize('admin'), sanitizeBody, async (req, res) => {
  try {
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'Status is required',
        errors: {
          status: 'Status is required'
        }
      });
    }

    const validStatuses = ['pending', 'approved', 'rejected'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status',
        errors: {
          status: `Status must be one of: ${validStatuses.join(', ')}`
        }
      });
    }

    const application = await AdoptionApplication.findById(req.params.id);

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found',
      });
    }

    const updatedApplication = await AdoptionApplication.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    // If approved, mark pet as unavailable
    if (status === 'approved') {
      await Pet.findByIdAndUpdate(application.pet, { is_available: false });
    }

    // If rejected, mark pet as available again (in case it was marked unavailable)
    if (status === 'rejected') {
      await Pet.findByIdAndUpdate(application.pet, { is_available: true });
    }

    res.status(200).json({
      success: true,
      message: 'Application status updated successfully',
      data: updatedApplication,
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
