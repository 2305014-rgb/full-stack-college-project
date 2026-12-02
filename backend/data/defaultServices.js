/**
 * Default catalog — matches the homepage fallback in ServicesSection.jsx.
 * Stored in MongoDB so admin dashboard and public API stay in sync.
 */
export const DEFAULT_SERVICES = [
  {
    name: 'Pet Grooming',
    description:
      'Professional grooming services including bathing, haircuts, nail trimming, and styling for all breeds.',
    price: 1500,
    // Served from frontend/public/grooming-service.jpg (copy of src/assets/grooming-service.jpg)
    image_url: '/grooming-service.jpg',
    icon: 'Scissors',
    color: 'primary',
    category: 'main',
    is_active: true,
    duration: '60 minutes',
  },
  {
    name: 'Veterinary Care',
    description:
      'Comprehensive health checkups, treatments, and consultations with experienced veterinarians.',
    price: 2000,
    image_url: 'https://images.unsplash.com/photo-1628009368231-7bb7cfcb0def?w=800&q=80',
    icon: 'Stethoscope',
    color: 'accent',
    category: 'main',
    is_active: true,
    duration: '45 minutes',
  },
  {
    name: 'Vaccinations',
    description:
      'Complete vaccination schedules with reminders to keep your pets protected against diseases.',
    price: 1200,
    // Served from frontend/public/vaccination.jpg (copy of src/assets/vaccination.jpg)
    image_url: '/vaccination.jpg',
    icon: 'Syringe',
    color: 'primary',
    category: 'main',
    is_active: true,
    duration: '30 minutes',
  },
  {
    name: 'Pet Adoption',
    description:
      'Find your perfect companion from our loving pets waiting for a forever home. Pricing varies by pet.',
    price: 0,
    image_url: 'https://images.unsplash.com/photo-1450778869180-41d0601e046e?w=800&q=80',
    icon: 'Heart',
    color: 'primary',
    category: 'additional',
    is_active: true,
    duration: null,
  },
  {
    name: 'Diet Planning',
    description:
      "Customized nutrition plans and diet recommendations for your pet's health.",
    price: 800,
    image_url: 'https://images.unsplash.com/photo-1589924691995-400dc9ecc119?w=800&q=80',
    icon: 'Utensils',
    color: 'accent',
    category: 'additional',
    is_active: true,
    duration: '30 minutes',
  },
  {
    name: 'Emergency Care',
    description:
      '24/7 emergency veterinary assistance for urgent pet health situations.',
    price: 3000,
    image_url: 'https://images.unsplash.com/photo-1576201836106-db1758fd1c97?w=800&q=80',
    icon: 'Phone',
    color: 'primary',
    category: 'additional',
    is_active: true,
    duration: 'As needed',
  },
];
