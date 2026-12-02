import mongoose from 'mongoose';

const serviceSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Service name is required'],
    trim: true,
    unique: true,
    index: true,
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true,
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price cannot be negative'],
  },
  image_url: {
    type: String,
    default: null,
  },
  icon: {
    type: String,
    default: 'Scissors', // Default icon name (will map to lucide-react icons)
  },
  color: {
    type: String,
    enum: ['primary', 'accent'],
    default: 'primary',
  },
  category: {
    type: String,
    enum: ['main', 'additional'],
    default: 'main',
  },
  is_active: {
    type: Boolean,
    default: true,
  },
  duration: {
    type: String, // e.g., "30 minutes", "1 hour"
    default: null,
  },
}, {
  timestamps: true,
});

const Service = mongoose.model('Service', serviceSchema);
export default Service;


