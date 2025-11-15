const db = require('../config/db');
const { findByEmail, createUser } = require('../models/userModel');
const { hashPassword } = require('../utils/hash');

async function seedAdmin() {
  const email = process.env.DEFAULT_ADMIN_EMAIL;
  const password = process.env.DEFAULT_ADMIN_PASSWORD;

  if (!email || !password) {
    console.warn('Skipping admin seeding: DEFAULT_ADMIN_EMAIL or DEFAULT_ADMIN_PASSWORD is missing');
    return;
  }

  const existing = await findByEmail(email);
  if (existing) {
    console.log('Admin user already exists');
    return;
  }

  const passwordHash = await hashPassword(password);
  await createUser({ name: 'Administrator', email, passwordHash });
  console.log(`Seeded admin user: ${email}`);
}

module.exports = seedAdmin;