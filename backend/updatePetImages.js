import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Pet from './models/Pet.js';
import { fixDnsForAtlas } from './utils/fixDnsForAtlas.js';

dotenv.config();
fixDnsForAtlas();


/**
 * Images from frontend/public/pets
 */
const PET_IMAGE_UPDATES = [
  { name: 'Buddy', image_url: '/pets/buddy.jpg' },
  { name: 'Luna', image_url: '/pets/luna.jpg' },
  { name: 'Max', image_url: '/pets/max.jpg' },
  { name: 'Whiskers', image_url: '/pets/whiskers.jpg' },
  { name: 'Rocky', image_url: '/pets/rocky.jpg' },
  { name: 'Milo', image_url: '/pets/milo.jpg' },
  { name: 'Bella', image_url: '/pets/bella.jpg' },
  { name: 'Shadow', image_url: '/pets/shadow.jpg' },
  { name: 'Charlie', image_url: '/pets/charlie.jpg' },
  { name: 'Cleo', image_url: '/pets/cleo.jpg' },
  { name: 'Duke', image_url: '/pets/duke.jpg' },
  { name: 'Nala', image_url: '/pets/nala.jpg' },
];


const updatePetImages = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/vetpet', {
      dbName: process.env.DATABASE_NAME || 'vetpet',
    });
    console.log('✅ Connected to MongoDB');


    let updated = 0;
    for (const row of PET_IMAGE_UPDATES) {
      const res = await Pet.updateMany(
        { name: row.name },
        { $set: { image_url: row.image_url } }
      );
      if (res.modifiedCount > 0 || res.matchedCount > 0) {
        updated += res.modifiedCount || res.matchedCount;
        console.log(`   ✓ ${row.name} → ${row.image_url}`);
      }
    }


    console.log(`\n✅ Updated pet image(s). Refresh the Adoption page.`);
    process.exit(0);
  } catch (error) {
    console.error('❌ Error updating pet images:', error);
    process.exit(1);
  }
};


updatePetImages();
