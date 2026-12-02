import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Service from './models/Service.js';
import { DEFAULT_SERVICES } from './data/defaultServices.js';
import { fixDnsForAtlas } from './utils/fixDnsForAtlas.js';

dotenv.config();
fixDnsForAtlas();

/**
 * Idempotent: only inserts services whose name is not already in the DB.
 * Run: node seedServices.js   or   npm run seed:services
 */
const seedServices = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/vetpet', {
      dbName: process.env.DATABASE_NAME || 'vetpet',
    });
    console.log('✅ Connected to MongoDB');

    let added = 0;
    for (const doc of DEFAULT_SERVICES) {
      const res = await Service.updateOne(
        { name: doc.name },
        { $setOnInsert: doc },
        { upsert: true }
      );
      if (res.upsertedCount === 1) added += 1;
    }

    // Fix broken thumbnails for services that used old Unsplash IDs
    const refreshImages = ['Pet Grooming', 'Vaccinations'];
    for (const doc of DEFAULT_SERVICES) {
      if (refreshImages.includes(doc.name)) {
        await Service.updateOne(
          { name: doc.name },
          { $set: { image_url: doc.image_url } }
        );
      }
    }

    const total = await Service.countDocuments();
    console.log(`✅ Done. Added ${added} new service(s). Total services in DB: ${total}`);
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding services:', error);
    process.exit(1);
  }
};

seedServices();
