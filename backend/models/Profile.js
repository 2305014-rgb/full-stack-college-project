import mongoose from 'mongoose';

const profileSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
    index: true,
  },
  username: {
    type: String,
    required: [true, 'Username is required'],
    trim: true,
    minlength: [3, 'Username must be at least 3 characters'],
    maxlength: [30, 'Username cannot exceed 30 characters'],
  },
  email: {
    type: String,
    required: true,
    lowercase: true,
    trim: true,
  },
  phone: {
    type: String,
    // Do not default to null — sparse unique indexes still index null values,
    // which blocks every later signup that has no phone number.
    unique: true,
    sparse: true, // Skip docs where phone is missing; enforce uniqueness when set
    trim: true,
    validate: {
      validator: function(v) {
        if (!v) return true; // Optional field
        return /^\d{10}$/.test(v);
      },
      message: 'Phone number must be exactly 10 digits'
    }
  },
}, {
  timestamps: true,
});

// Create indexes
profileSchema.index({ user: 1 }, { unique: true });
profileSchema.index({ phone: 1 }, { unique: true, sparse: true });

const Profile = mongoose.model('Profile', profileSchema);
export default Profile;

