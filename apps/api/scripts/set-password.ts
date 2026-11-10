/**
 * Sets a new password on an existing account, e.g. a seeded console account whose password was
 * set from SEED_*_PASSWORD and is no longer known. Signs that account out everywhere.
 *   MONGO_URI=<database> npx tsx apps/api/scripts/set-password.ts aleks@vitalis.com
 * The password comes from NEW_PASSWORD, or a strong one is generated and printed once.
 * Never creates an account (create-admin.ts makes the first administrator).
 */
import { randomBytes } from 'node:crypto';
import mongoose from 'mongoose';
import { User } from '../src/models/User';

async function main() {
  const email = (process.argv[2] ?? '').trim().toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(email)) throw new Error('Usage: set-password.ts <email>');
  if (!process.env.MONGO_URI) throw new Error('Set MONGO_URI');

  const password = process.env.NEW_PASSWORD || `${randomBytes(12).toString('base64url')}!7a`;
  if (password.length < 8) throw new Error('NEW_PASSWORD must be at least 8 characters');
  await mongoose.connect(process.env.MONGO_URI);
  const user = await User.findOne({ email }).select('+password +refreshTokenHash');
  if (!user) {
    console.log(`No account ${email}; nothing changed.`);
  } else {
    user.password = password; // hashed by the model's save hook
    user.refreshTokenHash = undefined; // other devices must sign in again
    await user.save();
    console.log(`New password set for ${email} (role ${user.role}).`);
    if (!process.env.NEW_PASSWORD) console.log(`Password (shown once, store it safely): ${password}`);
  }
  await mongoose.disconnect();
}

main().catch(err => {
  console.error(err.message);
  process.exit(1);
});
