import express from 'express';
import Appointment from '../models/Appointment.js';
import { protect, authorize } from '../middleware/auth.js';
import { sanitizeBody } from '../middleware/sanitize.js';
import { isValidPhone, isValidTime, isFutureDate, isValidEmail } from '../utils/validators.js';
import { sendNewAppointmentBookingEmailToAdmin, sendAppointmentCancelledByUserEmailToAdmin, sendAppointmentRescheduledByUserEmailToAdmin } from '../utils/emailService.js';

const router = express.Router();

const hhmmToMinutes = (hhmm) => {
  if (!hhmm || typeof hhmm !== 'string') return null;
  const [h, m] = hhmm.split(':').map((x) => parseInt(x, 10));
  if (Number.isNaN(h) || Number.isNaN(m)) return null;
  return h * 60 + m;
};

const isTimeInFutureIfToday = (date, timeHHMM) => {
  const dateObj = new Date(date);
  const now = new Date();

  const dateOnly = new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate());
  const todayOnly = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  // Not today => OK
  if (dateOnly.getTime() !== todayOnly.getTime()) return true;

  const minutes = hhmmToMinutes(timeHHMM);
  if (minutes === null) return false;
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  return minutes > nowMinutes;
};

/**
 * @route   GET /api/appointments
 * @desc    Get all appointments
 * @access  Private
 */
router.get('/', protect, async (req, res) => {
  try {
    let query = {};
    
    if (req.user.role !== 'admin') {
      query.user = req.user._id;
    }

    // Optional filters (mainly for user history page)
    const { status, service, from, to } = req.query;

    if (status && ['pending', 'confirmed', 'completed', 'cancelled'].includes(status)) {
      query.status = status;
    }

    if (service && typeof service === 'string' && service.trim()) {
      query.service = { $regex: service.trim(), $options: 'i' };
    }

    if (from || to) {
      query.date = {};
      if (from) query.date.$gte = new Date(from);
      if (to) query.date.$lte = new Date(to);
    }

    const appointments = await Appointment.find(query)
      .sort({ date: -1, createdAt: -1 })
      .populate('user', 'email');

    res.status(200).json({
      success: true,
      count: appointments.length,
      data: appointments,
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
 * @route   POST /api/appointments
 * @desc    Create new appointment
 * @access  Private
 */
router.post('/', protect, sanitizeBody, async (req, res) => {
  try {
    const { owner_name, pet_name, pet_type, service, date, time, phone, notes, payment } = req.body;

    // Validation: Required fields
    const errors = {};
    
    if (!owner_name || owner_name.trim().length < 2) {
      errors.owner_name = 'Owner name is required and must be at least 2 characters';
    }

    if (!pet_name || pet_name.trim().length < 2) {
      errors.pet_name = 'Pet name is required and must be at least 2 characters';
    }

    if (!pet_type || pet_type.trim().length < 2) {
      errors.pet_type = 'Pet type is required';
    }

    if (!service || service.trim().length < 2) {
      errors.service = 'Service is required';
    }

    if (!date) {
      errors.date = 'Date is required';
    } else if (!isFutureDate(date)) {
      errors.date = 'Date must be in the future';
    }

    if (!time) {
      errors.time = 'Time is required';
    } else if (!isValidTime(time)) {
      errors.time = 'Time must be in HH:MM format (24-hour)';
    } else if (!isTimeInFutureIfToday(date, time)) {
      errors.time = 'Time must be in the future for today';
    }

    if (!phone) {
      errors.phone = 'Phone number is required';
    } else if (!isValidPhone(phone)) {
      errors.phone = 'Phone number must be exactly 10 digits';
    }

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors
      });
    }

    // Check if phone already exists in another appointment for the same date/time
    const conflictingAppointment = await Appointment.findOne({
      phone: phone.trim(),
      date: new Date(date),
      time: time.trim(),
      status: { $in: ['pending', 'confirmed'] }
    });

    if (conflictingAppointment) {
      return res.status(400).json({
        success: false,
        message: 'An appointment already exists for this phone number at the selected date and time',
        errors: {
          phone: 'An appointment already exists for this phone number at the selected date and time'
        }
      });
    }

    req.body.user = req.user._id;
    req.body.phone = phone.trim();
    req.body.owner_name = owner_name.trim();
    req.body.pet_name = pet_name.trim();
    req.body.pet_type = pet_type.trim();
    req.body.service = service.trim();
    req.body.time = time.trim();
    req.body.notes = notes ? notes.trim() : null;
    // Optional payment info (UPI QR). If reference is provided, mark as pending.
    if (payment && typeof payment === 'object') {
      const method = payment.method === 'upi_qr' ? 'upi_qr' : 'none';
      const reference = typeof payment.reference === 'string' ? payment.reference.trim() : null;
      req.body.payment = {
        method,
        reference: reference && reference.length > 0 ? reference.slice(0, 100) : null,
        status: reference && reference.length > 0 && method !== 'none' ? 'pending' : 'unpaid',
      };
    }

    const appointment = await Appointment.create(req.body);

    sendNewAppointmentBookingEmailToAdmin({
      owner_name: req.body.owner_name,
      userEmail: req.user?.email || null,
      service: req.body.service,
      date: req.body.date,
      time: req.body.time,
      pet_name: req.body.pet_name,
      pet_type: req.body.pet_type,
      phone: req.body.phone,
      notes: req.body.notes || null,
    }).catch(err => console.error('Admin new appointment notification failed:', err));

    res.status(201).json({
      success: true,
      message: 'Appointment created successfully',
      data: appointment,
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
 * @route   PUT /api/appointments/:id
 * @desc    Update appointment status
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

    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found',
      });
    }

    const updatedAppointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: 'Appointment updated successfully',
      data: updatedAppointment,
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
 * @route   PATCH /api/appointments/:id/cancel
 * @desc    Cancel own appointment
 * @access  Private (User)
 */
router.patch('/:id/cancel', protect, sanitizeBody, async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found',
      });
    }

    if (appointment.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to cancel this appointment',
      });
    }

    if (['completed', 'cancelled'].includes(appointment.status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel an appointment that is already ${appointment.status}`,
      });
    }

    appointment.status = 'cancelled';
    await appointment.save();

    sendAppointmentCancelledByUserEmailToAdmin({
      owner_name: appointment.owner_name,
      userEmail: req.user?.email || null,
      service: appointment.service,
      date: appointment.date,
      time: appointment.time,
      pet_name: appointment.pet_name,
      pet_type: appointment.pet_type,
      phone: appointment.phone,
    }).catch(err => console.error('Admin cancel notification failed:', err));

    res.status(200).json({
      success: true,
      message: 'Appointment cancelled successfully',
      data: appointment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
});

/**
 * @route   PATCH /api/appointments/:id/reschedule
 * @desc    Reschedule own appointment (date/time/notes)
 * @access  Private (User)
 */
router.patch('/:id/reschedule', protect, sanitizeBody, async (req, res) => {
  try {
    const { date, time, notes } = req.body;

    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found',
      });
    }

    if (appointment.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to reschedule this appointment',
      });
    }

    if (['completed', 'cancelled'].includes(appointment.status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot reschedule an appointment that is already ${appointment.status}`,
      });
    }

    const errors = {};

    if (!date) {
      errors.date = 'Date is required';
    } else if (!isFutureDate(date)) {
      errors.date = 'Date must be today or in the future';
    }

    if (!time) {
      errors.time = 'Time is required';
    } else if (!isValidTime(time)) {
      errors.time = 'Time must be in HH:MM format (24-hour)';
    } else if (!isTimeInFutureIfToday(date, time)) {
      errors.time = 'Time must be in the future for today';
    }

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors,
      });
    }

    // Same conflict rule as create: prevent same phone booking for same date/time (exclude current appt)
    const conflictingAppointment = await Appointment.findOne({
      _id: { $ne: appointment._id },
      phone: appointment.phone,
      date: new Date(date),
      time: time.trim(),
      status: { $in: ['pending', 'confirmed'] },
    });

    if (conflictingAppointment) {
      return res.status(400).json({
        success: false,
        message: 'An appointment already exists for this phone number at the selected date and time',
        errors: {
          time: 'Time slot is already booked for this phone number',
        },
      });
    }

    const oldDate = appointment.date;
    const oldTime = appointment.time;

    appointment.date = new Date(date);
    appointment.time = time.trim();
    if (notes !== undefined) {
      appointment.notes = notes ? notes.trim() : null;
    }

    await appointment.save();

    sendAppointmentRescheduledByUserEmailToAdmin({
      owner_name: appointment.owner_name,
      userEmail: req.user?.email || null,
      service: appointment.service,
      pet_name: appointment.pet_name,
      pet_type: appointment.pet_type,
      phone: appointment.phone,
      oldDate,
      oldTime: oldTime || '',
      newDate: appointment.date,
      newTime: appointment.time,
    }).catch(err => console.error('Admin reschedule notification failed:', err));

    res.status(200).json({
      success: true,
      message: 'Appointment rescheduled successfully',
      data: appointment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
});

export default router;
