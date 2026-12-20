require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Product = require('./models/Product');
const User = require('./models/User');
const productsData = require('./data/products.json');

/**
 * Seeds the database with the 24 ShopNest products from Phase 3
 * and creates a default admin account for testing protected routes.
 *
 * Usage: npm run seed
 */
const seedDatabase = async () => {
  try {
    await connectDB();

    // Remove the numeric `id` field from products.json so MongoDB generates ObjectIds
    const formattedProducts = productsData.map(({ id, ...rest }) => rest);

    await Product.deleteMany();
    const insertedProducts = await Product.insertMany(formattedProducts);
    console.log(`Seeded ${insertedProducts.length} products.`);

    const adminEmail = process.env.ADMIN_EMAIL || 'admin@shopnest.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';

    const existingAdmin = await User.findOne({ email: adminEmail });
    if (!existingAdmin) {
      await User.create({
        name: 'ShopNest Admin',
        email: adminEmail,
        password: adminPassword,
        role: 'admin',
      });
      console.log(`Created admin user: ${adminEmail} / ${adminPassword}`);
    } else {
      console.log(`Admin user already exists: ${adminEmail}`);
    }

    await mongoose.connection.close();
    console.log('Database seeding complete.');
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error.message);
    process.exit(1);
  }
};

seedDatabase();
