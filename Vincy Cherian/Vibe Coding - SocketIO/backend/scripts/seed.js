require('dotenv').config();

const connectDatabase = require('../config/db');
const User = require('../models/User');

async function seedUsers() {
  await connectDatabase();

  const adminEmail = process.env.ADMIN_EMAIL || 'admin@example.com';
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin123!';
  const customerEmail = process.env.CUSTOMER_EMAIL || 'customer@example.com';
  const customerPassword = process.env.CUSTOMER_PASSWORD || 'Customer123!';

  const seedUser = async ({ name, email, password, role }) => {
    let user = await User.findOne({ email }).select('+password');

    if (!user) {
      user = new User({ name, email, password, role });
    } else {
      user.name = name;
      user.role = role;
      user.password = password;
    }

    await user.save();
  };

  await seedUser({
    name: 'System Admin',
    email: adminEmail,
    password: adminPassword,
    role: 'admin',
  });

  await seedUser({
    name: 'Demo Customer',
    email: customerEmail,
    password: customerPassword,
    role: 'customer',
  });

  console.log('Seed users are ready');
  console.log(`Admin: ${adminEmail} / ${adminPassword}`);
  console.log(`Customer: ${customerEmail} / ${customerPassword}`);
  await require('mongoose').disconnect();
}

seedUsers().catch((error) => {
  console.error(error);
  process.exit(1);
});
