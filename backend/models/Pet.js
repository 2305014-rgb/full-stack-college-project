import mongoose from 'mongoose';

const petSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Pet name is required'],
    trim: true,
  },
  breed: {
    type: String,
    required: [true, 'Breed is required'],
    trim: true,
  },
  age: {
    type: String,
    required: [true, 'Age is required'],
  },
  type: {
    type: String,
    required: true,
    enum: ['Dog', 'Cat', 'Bird', 'Rabbit', 'Other'],
    default: 'Dog',
  },
  gender: {
    type: String,
    required: true,
    enum: ['Male', 'Female'],
    default: 'Male',
  },
  price: {
    type: Number,
    required: false,
    default: 0,
    min: 0,
  },
  image_url: {
    type: String,
    default: null,
  },
  description: {
    type: String,
    default: null,
  },
  vaccinated: {
    type: Boolean,
    default: false,
  },
  is_available: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true,
});

const Pet = mongoose.model('Pet', petSchema);
export default Pet;

