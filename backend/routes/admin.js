import express from 'express';
import User from '../models/User.js';
import Pet from '../models/Pet.js';
import Service from '../models/Service.js';
import Appointment from '../models/Appointment.js';
import AdoptionApplication from '../models/AdoptionApplication.js';
import Contact from '../models/Contact.js';
import Profile from '../models/Profile.js';
import { adminProtect } from '../middleware/adminAuth.js';
import { sanitizeBody } from '../middleware/sanitize.js';
import {
  sendAppointmentConfirmationEmail,
  sendAppointmentCancellationEmail,
  sendAppointmentConfirmedByAdminEmailToAdmin,
  sendAdoptionApprovalEmail,
  sendAdoptionRejectionEmail,
  sendContactStatusUpdateEmail,
} from '../utils/emailService.js';

const router = express.Router();

// All admin routes require authentication
router.use(adminProtect);

/**
 * @route   GET /api/admin/dashboard/overview
 * @desc    Get dashboard overview statistics
 * @access  Private (Admin)
 */
router.get('/dashboard/overview', async (req, res) => {
  try {
    const [
      totalUsers,
      totalPets,
      totalServices,
      totalAppointments,
      totalAdoptionApplications,
      totalContacts,
      upcomingAppointments,
    ] = await Promise.all([
      User.countDocuments({ role: 'user' }),
      Pet.countDocuments(),
      Service.countDocuments(),
      Appointment.countDocuments(),
      AdoptionApplication.countDocuments(),
      Contact.countDocuments(),
      Appointment.find({
        date: { $gte: new Date() },
        status: { $in: ['pending', 'confirmed'] }
      })
        .sort({ date: 1, time: 1 })
        .limit(10)
        .populate('user', 'email')
        .lean(),
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalUsers,
        totalPets,
        totalServices,
        totalAppointments,
        totalServiceBookings: totalAppointments, // Service bookings are now part of appointments
        totalAdoptionApplications,
        totalContacts,
        upcomingAppointments,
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
 * @route   GET /api/admin/users
 * @desc    Get all users
 * @access  Private (Admin)
 */
router.get('/users', async (req, res) => {
  try {
    const users = await User.find({ role: 'user' })
      .select('-password -resetPasswordToken -otpCode')
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      count: users.length,
      data: users,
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
 * @route   PUT /api/admin/users/:id/block
 * @desc    Block or unblock a user
 * @access  Private (Admin)
 */
router.put('/users/:id/block', sanitizeBody, async (req, res) => {
  try {
    const { blocked } = req.body;
    const userId = req.params.id;

    if (typeof blocked !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'Blocked status must be a boolean',
      });
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { blocked },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    res.status(200).json({
      success: true,
      message: `User ${blocked ? 'blocked' : 'unblocked'} successfully`,
      data: user,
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
 * @route   GET /api/admin/pets
 * @desc    Get all pets
 * @access  Private (Admin)
 */
router.get('/pets', async (req, res) => {
  try {
    const pets = await Pet.find().sort({ createdAt: -1 }).lean();

    res.status(200).json({
      success: true,
      count: pets.length,
      data: pets,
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
 * @route   POST /api/admin/pets
 * @desc    Create new pet
 * @access  Private (Admin)
 */
router.post('/pets', sanitizeBody, async (req, res) => {
  try {
    const pet = await Pet.create(req.body);

    res.status(201).json({
      success: true,
      message: 'Pet created successfully',
      data: pet,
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
 * @route   PUT /api/admin/pets/:id
 * @desc    Update pet
 * @access  Private (Admin)
 */
router.put('/pets/:id', sanitizeBody, async (req, res) => {
  try {
    let pet = await Pet.findById(req.params.id);

    if (!pet) {
      return res.status(404).json({
        success: false,
        message: 'Pet not found',
      });
    }

    pet = await Pet.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      message: 'Pet updated successfully',
      data: pet,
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
 * @route   DELETE /api/admin/pets/:id
 * @desc    Delete pet
 * @access  Private (Admin)
 */
router.delete('/pets/:id', async (req, res) => {
  try {
    const pet = await Pet.findById(req.params.id);

    if (!pet) {
      return res.status(404).json({
        success: false,
        message: 'Pet not found',
      });
    }

    await pet.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Pet deleted successfully',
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
 * @route   GET /api/admin/services
 * @desc    Get all services
 * @access  Private (Admin)
 */
router.get('/services', async (req, res) => {
  try {
    const services = await Service.find().sort({ category: 1, createdAt: -1 }).lean();

    res.status(200).json({
      success: true,
      count: services.length,
      data: services,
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
 * @route   POST /api/admin/services
 * @desc    Create service (admin JWT)
 * @access  Private (Admin)
 */
router.post('/services', sanitizeBody, async (req, res) => {
  try {
    const { name, description, price, image_url, icon, color, category, duration, is_active } = req.body;

    const errors = {};
    if (!name || name.trim().length < 2) {
      errors.name = 'Service name is required and must be at least 2 characters';
    }
    if (!description || description.trim().length < 10) {
      errors.description = 'Description is required and must be at least 10 characters';
    }
    if (price === undefined || price === null || price < 0) {
      errors.price = 'Price is required and must be a positive number';
    }
    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ success: false, message: 'Validation failed', errors });
    }

    const existingService = await Service.findOne({ name: name.trim() });
    if (existingService) {
      return res.status(400).json({
        success: false,
        message: 'Service with this name already exists',
        errors: { name: 'Service name must be unique' },
      });
    }

    const service = await Service.create({
      name: name.trim(),
      description: description.trim(),
      price: parseFloat(price),
      image_url: image_url?.trim() || null,
      icon: icon?.trim() || 'Scissors',
      color: color || 'primary',
      category: category || 'main',
      duration: duration?.trim() || null,
      is_active: is_active !== undefined ? Boolean(is_active) : true,
    });

    res.status(201).json({
      success: true,
      message: 'Service created successfully',
      data: service,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const errors = {};
      Object.keys(error.errors).forEach((key) => {
        errors[key] = error.errors[key].message;
      });
      return res.status(400).json({ success: false, message: 'Validation failed', errors });
    }
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Service with this name already exists',
        errors: { name: 'Service name must be unique' },
      });
    }
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
});

/**
 * @route   PUT /api/admin/services/:id
 * @desc    Update service (admin JWT)
 * @access  Private (Admin)
 */
router.put('/services/:id', sanitizeBody, async (req, res) => {
  try {
    const { name, description, price, image_url, icon, color, category, duration, is_active } = req.body;

    const service = await Service.findById(req.params.id);
    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }

    const errors = {};
    if (name !== undefined) {
      if (!name || name.trim().length < 2) {
        errors.name = 'Service name must be at least 2 characters';
      } else if (name.trim() !== service.name) {
        const existingService = await Service.findOne({
          name: name.trim(),
          _id: { $ne: req.params.id },
        });
        if (existingService) errors.name = 'Service with this name already exists';
      }
    }
    if (description !== undefined && (!description || description.trim().length < 10)) {
      errors.description = 'Description must be at least 10 characters';
    }
    if (price !== undefined && (price < 0 || Number.isNaN(Number(price)))) {
      errors.price = 'Price must be a positive number';
    }
    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ success: false, message: 'Validation failed', errors });
    }

    const updateData = {};
    if (name !== undefined) updateData.name = name.trim();
    if (description !== undefined) updateData.description = description.trim();
    if (price !== undefined) updateData.price = parseFloat(price);
    if (image_url !== undefined) updateData.image_url = image_url?.trim() || null;
    if (icon !== undefined) updateData.icon = icon?.trim() || 'Scissors';
    if (color !== undefined) updateData.color = color;
    if (category !== undefined) updateData.category = category;
    if (duration !== undefined) updateData.duration = duration?.trim() || null;
    if (is_active !== undefined) updateData.is_active = is_active;

    const updatedService = await Service.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      message: 'Service updated successfully',
      data: updatedService,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const errors = {};
      Object.keys(error.errors).forEach((key) => {
        errors[key] = error.errors[key].message;
      });
      return res.status(400).json({ success: false, message: 'Validation failed', errors });
    }
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Service with this name already exists',
        errors: { name: 'Service name must be unique' },
      });
    }
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
});

/**
 * @route   DELETE /api/admin/services/:id
 * @desc    Delete service (admin JWT)
 * @access  Private (Admin)
 */
router.delete('/services/:id', async (req, res) => {
  try {
    const deleted = await Service.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }
    res.status(200).json({
      success: true,
      message: 'Service deleted successfully',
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
 * @route   GET /api/admin/contacts
 * @desc    Get all contacts
 * @access  Private (Admin)
 */
router.get('/contacts', async (req, res) => {
  try {
    const { status } = req.query;
    
    const query = {};
    if (status && ['new', 'read', 'replied', 'archived'].includes(status)) {
      query.status = status;
    }

    const contacts = await Contact.find(query)
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      count: contacts.length,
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
 * @route   PUT /api/admin/contacts/:id
 * @desc    Update contact submission status or notes
 * @access  Private (Admin)
 */
router.put('/contacts/:id', sanitizeBody, async (req, res) => {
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

    if (updateData.status && ['read', 'replied', 'archived'].includes(updateData.status) && contact.email) {
      try {
        await sendContactStatusUpdateEmail(contact.email, {
          name: contact.name,
          status: contact.status,
          message: contact.message,
        });
      } catch (emailError) {
        console.error('Failed to send contact status email to user:', emailError);
      }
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
 * @route   DELETE /api/admin/contacts/:id
 * @desc    Delete contact submission
 * @access  Private (Admin)
 */
router.delete('/contacts/:id', async (req, res) => {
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

/**
 * @route   GET /api/admin/appointments
 * @desc    Get all appointments
 * @access  Private (Admin)
 */
router.get('/appointments', async (req, res) => {
  try {
    const { status, limit = 100 } = req.query;
    const query = {};
    if (status) {
      query.status = status;
    }

    const appointments = await Appointment.find(query)
      .populate('user', 'email')
      .sort({ date: -1, createdAt: -1 })
      .limit(parseInt(limit))
      .lean();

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
 * @route   PUT /api/admin/appointments/:id
 * @desc    Update appointment status
 * @access  Private (Admin)
 */
router.put('/appointments/:id', sanitizeBody, async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['pending', 'confirmed', 'completed', 'cancelled'];

    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Status must be one of: ${validStatuses.join(', ')}`,
      });
    }

    // Get appointment before updating to check previous status
    const oldAppointment = await Appointment.findById(req.params.id).populate('user', 'email');
    
    if (!oldAppointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found',
      });
    }

    // Update appointment
    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    ).populate('user', 'email');

    // Send email notification based on status change
    try {
      const userEmail = appointment.user?.email || oldAppointment.user?.email;
      
      if (userEmail) {
        if (status === 'confirmed') {
          await sendAppointmentConfirmationEmail(userEmail, {
            owner_name: appointment.owner_name,
            service: appointment.service,
            pet_name: appointment.pet_name,
            pet_type: appointment.pet_type,
            date: appointment.date,
            time: appointment.time,
          });
          sendAppointmentConfirmedByAdminEmailToAdmin({
            owner_name: appointment.owner_name,
            userEmail,
            service: appointment.service,
            date: appointment.date,
            time: appointment.time,
            pet_name: appointment.pet_name,
            pet_type: appointment.pet_type,
            phone: appointment.phone,
          }).catch(err => console.error('Admin confirm copy email failed:', err));
        } else if (status === 'cancelled') {
          await sendAppointmentCancellationEmail(userEmail, {
            owner_name: appointment.owner_name,
            service: appointment.service,
            pet_name: appointment.pet_name,
            pet_type: appointment.pet_type,
            date: appointment.date,
            time: appointment.time,
          });
        }
      }
    } catch (emailError) {
      // Log email error but don't fail the request
      console.error('Failed to send appointment notification email:', emailError);
    }

    res.status(200).json({
      success: true,
      message: 'Appointment updated successfully',
      data: appointment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Service bookings are now handled through appointments endpoint

/**
 * @route   GET /api/admin/adoptions
 * @desc    Get all adoption applications
 * @access  Private (Admin)
 */
router.get('/adoptions', async (req, res) => {
  try {
    const { status } = req.query;
    const query = {};
    if (status) {
      query.status = status;
    }

    const applications = await AdoptionApplication.find(query)
      .populate('user', 'email')
      .populate('pet')
      .sort({ createdAt: -1 })
      .lean();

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
 * @route   PUT /api/admin/adoptions/:id
 * @desc    Update adoption application status
 * @access  Private (Admin)
 */
router.put('/adoptions/:id', sanitizeBody, async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['pending', 'approved', 'rejected'];

    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Status must be one of: ${validStatuses.join(', ')}`,
      });
    }

    const application = await AdoptionApplication.findById(req.params.id).populate('pet');

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Adoption application not found',
      });
    }

    // Store email before updating
    const applicantEmail = application.email;

    // Update application status
    application.status = status;
    await application.save();

    // If approved, mark pet as unavailable
    if (status === 'approved' && application.pet) {
      await Pet.findByIdAndUpdate(application.pet._id, { is_available: false });
    }

    // If rejected, mark pet as available again (if it was marked unavailable)
    if (status === 'rejected' && application.pet) {
      await Pet.findByIdAndUpdate(application.pet._id, { is_available: true });
    }

    const updatedApplication = await AdoptionApplication.findById(req.params.id)
      .populate('user', 'email')
      .populate('pet');

    // Send email notification based on status
    try {
      if (applicantEmail) {
        if (status === 'approved') {
          await sendAdoptionApprovalEmail(applicantEmail, {
            full_name: application.full_name,
            pet: updatedApplication.pet ? {
              name: updatedApplication.pet.name,
              breed: updatedApplication.pet.breed,
              type: updatedApplication.pet.type,
            } : null,
          });
        } else if (status === 'rejected') {
          await sendAdoptionRejectionEmail(applicantEmail, {
            full_name: application.full_name,
            pet: updatedApplication.pet ? {
              name: updatedApplication.pet.name,
              breed: updatedApplication.pet.breed,
            } : null,
          });
        }
      }
    } catch (emailError) {
      // Log email error but don't fail the request
      console.error('Failed to send adoption notification email:', emailError);
    }

    res.status(200).json({
      success: true,
      message: 'Adoption application updated successfully',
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

/**
 * @route   GET /api/admin/stats
 * @desc    Get statistics (legacy endpoint for compatibility)
 * @access  Private (Admin)
 */
router.get('/stats', async (req, res) => {
  try {
    const [
      appointmentsCount,
      applicationsCount,
      petsCount,
      usersCount,
    ] = await Promise.all([
      Appointment.countDocuments(),
      AdoptionApplication.countDocuments(),
      Pet.countDocuments(),
      User.countDocuments({ role: 'user' }),
    ]);

    res.status(200).json({
      success: true,
      data: {
        appointments: appointmentsCount,
        applications: applicationsCount,
        bookings: appointmentsCount, // Service bookings are now part of appointments
        pets: petsCount,
        users: usersCount,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Server error',
    });
  }
});

export default router;
