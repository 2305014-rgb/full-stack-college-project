import Service from '../models/Service.js';
import { DEFAULT_SERVICES } from '../data/defaultServices.js';

/**
 * If the Service collection is empty, insert the default catalog (homepage + admin).
 */
export async function ensureDefaultServices() {
  try {
    const count = await Service.countDocuments();
    if (count > 0) return;

    await Service.insertMany(DEFAULT_SERVICES);
    console.log(`✅ Seeded ${DEFAULT_SERVICES.length} default services`);
  } catch (err) {
    console.error('❌ Default services seed failed:', err.message);
  }
}
