import express from 'express';
import Service from '../models/Service.js';
import { protect, authorize } from '../middleware/auth.js';
import { adminProtect } from '../middleware/adminAuth.js';
import { sanitizeBody, sanitizeQuery } from '../middleware/sanitize.js';

const router = express.Router();

/**
 * @route   GET /api/services
 * @desc    Get all services (public)
 * @access  Public
 */
router.get('/', sanitizeQuery, async (req, res) => {
  try {
    const { category, is_active } = req.query;
    
    const query = {};
    
    // Filter by category if provided
    if (category && ['main', 'additional'].includes(category)) {
      query.category = category;
    }
    
    // Filter by active status (default to only active services for public)
    if (is_active !== undefined) {
      query.is_active = is_active === 'true';
    } else {
      // By default, only show active services to public
      query.is_active = true;
    }

    const services = await Service.find(query)
      .sort({ category: 1, createdAt: -1 })
      .lean();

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
 * @route   GET /api/services/:id
 * @desc    Get single service
 * @access  Public
 */
router.get('/:id', sanitizeQuery, async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);

    if (!service) {
      return res.status(404).json({
        success: false,
        message: 'Service not found',
      });
    }

    res.status(200).json({
      success: true,
      data: service,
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
 * @route   POST /api/services
 * @desc    Create new service
 * @access  Private (Admin)
 */
router.post('/', adminProtect, sanitizeBody, async (req, res) => {
  try {
    const { name, description, price, image_url, icon, color, category, duration } = req.body;

    // Validation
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
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors
      });
    }

    // Check if service name already exists
    const existingService = await Service.findOne({ 
      name: name.trim(),
    });

    if (existingService) {
      return res.status(400).json({
        success: false,
        message: 'Service with this name already exists',
        errors: {
          name: 'Service name must be unique'
        }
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
      is_active: true,
    });

    res.status(201).json({
      success: true,
      message: 'Service created successfully',
      data: service,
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
    
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Service with this name already exists',
        errors: {
          name: 'Service name must be unique'
        }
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
 * @route   PUT /api/services/:id
 * @desc    Update service
 * @access  Private (Admin)
 */
router.put('/:id', adminProtect, sanitizeBody, async (req, res) => {
  try {
    const { name, description, price, image_url, icon, color, category, duration, is_active } = req.body;

    const service = await Service.findById(req.params.id);

    if (!service) {
      return res.status(404).json({
        success: false,
        message: 'Service not found',
      });
    }

    // Validation
    const errors = {};

    if (name !== undefined) {
      if (!name || name.trim().length < 2) {
        errors.name = 'Service name must be at least 2 characters';
      } else {
        // Check if name is being changed and if new name already exists
        if (name.trim() !== service.name) {
          const existingService = await Service.findOne({ 
            name: name.trim(),
            _id: { $ne: req.params.id }
          });

          if (existingService) {
            errors.name = 'Service with this name already exists';
          }
        }
      }
    }

    if (description !== undefined && (!description || description.trim().length < 10)) {
      errors.description = 'Description must be at least 10 characters';
    }

    if (price !== undefined && (price < 0 || isNaN(price))) {
      errors.price = 'Price must be a positive number';
    }

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors
      });
    }

    // Update fields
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

    const updatedService = await Service.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: 'Service updated successfully',
      data: updatedService,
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

    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Service with this name already exists',
        errors: {
          name: 'Service name must be unique'
        }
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
 * @route   DELETE /api/services/:id
 * @desc    Delete service
 * @access  Private (Admin)
 */
router.delete('/:id', adminProtect, async (req, res) => {
  try {
    const service = await Service.findByIdAndDelete(req.params.id);

    if (!service) {
      return res.status(404).json({
        success: false,
        message: 'Service not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Service deleted successfully',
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


