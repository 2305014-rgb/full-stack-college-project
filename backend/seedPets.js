import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Pet from './models/Pet.js';
import { fixDnsForAtlas } from './utils/fixDnsForAtlas.js';

dotenv.config();
fixDnsForAtlas();


const pets = [
  {
    name: 'Buddy',
    breed: 'Golden Retriever',
    age: '2 years',
    type: 'Dog',
    gender: 'Male',
    price: 5000,
    image_url: '/pets/buddy.jpg',
    is_available: true,
    vaccinated: true,
  },
  {
    name: 'Luna',
    breed: 'Persian Cat',
    age: '1 year',
    type: 'Cat',
    gender: 'Female',
    price: 3500,
    image_url: '/pets/luna.jpg',
    is_available: true,
    vaccinated: true,
  },
  {
    name: 'Max',
    breed: 'German Shepherd',
    age: '3 years',
    type: 'Dog',
    gender: 'Male',
    price: 6000,
    image_url: '/pets/max.jpg',
    is_available: true,
    vaccinated: true,
  },
  {
    name: 'Whiskers',
    breed: 'Tabby Cat',
    age: '6 months',
    type: 'Cat',
    gender: 'Female',
    price: 2500,
    image_url: '/pets/whiskers.jpg',
    is_available: true,
    vaccinated: true,
  },
  {
    name: 'Rocky',
    breed: 'Labrador',
    age: '1.5 years',
    type: 'Dog',
    gender: 'Male',
    price: 4500,
    image_url: '/pets/rocky.jpg',
    is_available: true,
    vaccinated: true,
  },
  {
    name: 'Milo',
    breed: 'Siamese Cat',
    age: '2 years',
    type: 'Cat',
    gender: 'Male',
    price: 4000,
    image_url: '/pets/milo.jpg',
    is_available: true,
    vaccinated: true,
  },
  {
    name: 'Bella',
    breed: 'Beagle',
    age: '8 months',
    type: 'Dog',
    gender: 'Female',
    price: 5500,
    image_url: '/pets/bella.jpg',
    is_available: true,
    vaccinated: true,
  },
  {
    name: 'Shadow',
    breed: 'British Shorthair',
    age: '3 years',
    type: 'Cat',
    gender: 'Male',
    price: 4500,
    image_url: '/pets/shadow.jpg',
    is_available: true,
    vaccinated: true,
  },
  {
    name: 'Charlie',
    breed: 'Pomeranian',
    age: '1 year',
    type: 'Dog',
    gender: 'Male',
    price: 7000,
    image_url: '/pets/charlie.jpg',
    is_available: true,
    vaccinated: true,
  },
  {
    name: 'Cleo',
    breed: 'Maine Coon',
    age: '2.5 years',
    type: 'Cat',
    gender: 'Female',
    price: 5000,
    image_url: '/pets/cleo.jpg',
    is_available: true,
    vaccinated: true,
  },
  {
    name: 'Duke',
    breed: 'Rottweiler',
    age: '4 years',
    type: 'Dog',
    gender: 'Male',
    price: 5500,
    image_url: '/pets/duke.jpg',
    is_available: true,
    vaccinated: true,
  },
  {
    name: 'Nala',
    breed: 'Ragdoll Cat',
    age: '1.5 years',
    type: 'Cat',
    gender: 'Female',
    price: 6000,
    image_url: '/pets/nala.jpg',
    is_available: true,
    vaccinated: true,
  },
];


const seedPets = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/vetpet', {
      dbName: process.env.DATABASE_NAME || 'vetpet',
    });
    console.log('✅ Connected to MongoDB');


    // Clear existing pets (optional - remove this if you want to keep existing pets)
    await Pet.deleteMany({});
    console.log('🗑️  Cleared existing pets');


    // Insert pets
    const insertedPets = await Pet.insertMany(pets);
    console.log(`✅ Successfully seeded ${insertedPets.length} pets:`);
   
    insertedPets.forEach((pet, index) => {
      console.log(`   ${index + 1}. ${pet.name} - ${pet.breed} (${pet.type})`);
    });


    console.log('\n🎉 Database seeding completed!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};


seedPets();
