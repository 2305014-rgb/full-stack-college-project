import express from 'express';
import ServiceBooking from '../models/ServiceBooking.js';
import { protect, authorize } from '../middleware/auth.js';
import { sanitizeBody } from '../middleware/sanitize.js';
import { isValidPhone, isValidEmail, isValidTime, isFutureDate } from '../utils/validators.js';

const router = express.Router();

/**
 * @route   GET /api/service-bookings
 * @desc    Get all service bookings
 * @access  Private
 */
router.get('/', protect, async (req, res) => {
  try {
    let query = {};
    
    if (req.user.role !== 'admin') {
      query.user = req.user._id;
    }

    const bookings = await ServiceBooking.find(query)
      .sort({ preferred_date: -1, createdAt: -1 })
      .populate('user', 'email');

    res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings,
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
 * @route   POST /api/service-bookings
 * @desc    Create new service booking
 * @access  Private
 */
router.post('/', protect, sanitizeBody, async (req, res) => {
  try {
    const { service_name, owner_name, pet_name, email, phone, preferred_date, preferred_time, notes } = req.body;

    // Service price mapping
    const servicePrices = {
      'Pet Grooming': 1500,
      'Grooming': 1500,
      'grooming': 1500,
      'Veterinary Care': 2000,
      'Health Checkup': 2000,
      'checkup': 2000,
      'Vaccinations': 1200,
      'Vaccination': 1200,
      'vaccination': 1200,
      'Vet Consultation': 1500,
      'Consultation': 1500,
      'consultation': 1500,
      'Emergency Care': 3000,
      'Emergency': 3000,
      'emergency': 3000,
      'Diet Planning': 800,
    };

    // Calculate price based on service name
    const serviceNameLower = service_name?.trim().toLowerCase();
    let price = 0;
    
    // Find matching service price
    for (const [key, value] of Object.entries(servicePrices)) {
      if (serviceNameLower === key.toLowerCase() || serviceNameLower.includes(key.toLowerCase())) {
        price = value;
        break;
      }
    }

    // If no match found, default to 1500
    if (price === 0) {
      price = 1500;
    }

    // Validation: Required fields
    const errors = {};

    if (!service_name || service_name.trim().length < 2) {
      errors.service_name = 'Service name is required and must be at least 2 characters';
    }

    if (!owner_name || owner_name.trim().length < 2) {
      errors.owner_name = 'Owner name is required and must be at least 2 characters';
    }

    if (!pet_name || pet_name.trim().length < 2) {
      errors.pet_name = 'Pet name is required and must be at least 2 characters';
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

    if (!preferred_date) {
      errors.preferred_date = 'Preferred date is required';
    } else if (!isFutureDate(preferred_date)) {
      errors.preferred_date = 'Preferred date must be in the future';
    }

    if (!preferred_time) {
      errors.preferred_time = 'Preferred time is required';
    } else if (!isValidTime(preferred_time)) {
      errors.preferred_time = 'Time must be in HH:MM format (24-hour)';
    }

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors
      });
    }

    // Check if phone already has a booking for the same date/time
    const conflictingBooking = await ServiceBooking.findOne({
      phone: phone.trim(),
      preferred_date: new Date(preferred_date),
      preferred_time: preferred_time.trim(),
      status: { $in: ['pending', 'confirmed'] }
    });

    if (conflictingBooking) {
      return res.status(400).json({
        success: false,
        message: 'A service booking already exists for this phone number at the selected date and time',
        errors: {
          phone: 'A service booking already exists for this phone number at the selected date and time'
        }
      });
    }

    // Create booking
    const bookingData = {
      user: req.user._id,
      service_name: service_name.trim(),
      price: price,
      owner_name: owner_name.trim(),
      pet_name: pet_name.trim(),
      email: email.toLowerCase().trim(),
      phone: phone.trim(),
      preferred_date: new Date(preferred_date),
      preferred_time: preferred_time.trim(),
      notes: notes ? notes.trim() : null,
    };

    const booking = await ServiceBooking.create(bookingData);

    res.status(201).json({
      success: true,
      message: 'Service booking created successfully',
      data: booking,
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
 * @route   PUT /api/service-bookings/:id
 * @desc    Update service booking status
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

    const validStatuses = ['pending', 'confirmed', 'completed', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status',
        errors: {
          status: `Status must be one of: ${validStatuses.join(', ')}`
        }
      });
    }

    const booking = await ServiceBooking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found',
      });
    }

    const updatedBooking = await ServiceBooking.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: 'Service booking updated successfully',
      data: updatedBooking,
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
