import Profile from '../models/Profile.js';
import User from '../models/User.js';

/**
 * Sparse unique indexes on phone still index explicit nulls.
 * Unset phone:null so multiple users without a phone can register.
 * Also remove orphaned users left by failed Profile.create during signup.
 */
export async function fixNullPhones() {
  try {
    const profileResult = await Profile.updateMany(
      { phone: null },
      { $unset: { phone: '' } }
    );

    const userResult = await User.updateMany(
      { phone: null },
      { $unset: { phone: '' } }
    );

    const profileUserIds = await Profile.distinct('user');
    const orphanDelete = await User.deleteMany({
      _id: { $nin: profileUserIds },
      role: 'user',
    });

    if (profileResult.modifiedCount || userResult.modifiedCount || orphanDelete.deletedCount) {
      console.log(
        `✅ Fixed null phones (profiles: ${profileResult.modifiedCount}, users: ${userResult.modifiedCount})` +
          (orphanDelete.deletedCount ? `, removed ${orphanDelete.deletedCount} orphaned user(s)` : '')
      );
    }
  } catch (error) {
    console.error('⚠️  fixNullPhones failed:', error.message || error);
  }
}
