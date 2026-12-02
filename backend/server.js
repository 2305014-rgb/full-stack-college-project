import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.js';
import petRoutes from './routes/pets.js';
import serviceRoutes from './routes/services.js';
import appointmentRoutes from './routes/appointments.js';
import adoptionRoutes from './routes/adoptions.js';
import profileRoutes from './routes/profiles.js';
import reviewRoutes from './routes/reviews.js';
import contactRoutes from './routes/contacts.js';
import adminRoutes from './routes/admin.js';
import adminAuthRoutes from './routes/adminAuth.js';
import { sanitizeQuery } from './middleware/sanitize.js';
import { apiRateLimiter } from './middleware/rateLimiter.js';
import { ensureDefaultServices } from './utils/ensureDefaultServices.js';
import { fixNullPhones } from './utils/fixNullPhones.js';
import { fixDnsForAtlas } from './utils/fixDnsForAtlas.js';

dotenv.config();
fixDnsForAtlas();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Security: Add sanitization and rate limiting middleware
app.use(sanitizeQuery);
app.use('/api', apiRateLimiter);

// MongoDB Connection (Atlas)
const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/vetpet';
mongoose
  .connect(mongoUri, {
    dbName: process.env.DATABASE_NAME || 'vetpet',
  })
  .then(async () => {
    console.log('✅ MongoDB Atlas Connected');
    await fixNullPhones();
    await ensureDefaultServices();
  })
  .catch((error) => console.error('❌ MongoDB Connection Error:', error));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/pets', petRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/adoptions', adoptionRoutes);
// Service bookings are now handled through appointments endpoint
app.use('/api/profiles', profileRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/contacts', contactRoutes);
app.use('/api/admin/auth', adminAuthRoutes);
app.use('/api/admin', adminRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    success: false, 
    message: 'Something went wrong!', 
    error: process.env.NODE_ENV === 'development' ? err.message : undefined 
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});

