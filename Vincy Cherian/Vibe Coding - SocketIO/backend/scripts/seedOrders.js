require('dotenv').config();

const mongoose = require('mongoose');
const connectDatabase = require('../config/db');
const Order = require('../models/Order');
const User = require('../models/User');

async function seedOrders() {
  await connectDatabase();

  const customerEmail = process.env.CUSTOMER_EMAIL || 'customer@example.com';
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@example.com';
  const customer = await User.findOne({ email: customerEmail, role: 'customer' });
  const admin = await User.findOne({ email: adminEmail, role: 'admin' });

  if (!customer || !admin) {
    throw new Error('Run npm run seed first to create the demo users');
  }

  await Order.deleteMany({ customerId: customer._id });

  const now = new Date();
  const orders = [
    {
      customerId: customer._id,
      products: [{ name: 'Wireless Headphones', quantity: 1, price: 2499 }],
      totalAmount: 2499,
      currentStatus: 'Processing',
      statusHistory: [
        { status: 'Order Placed', updatedAt: now, updatedBy: admin._id },
        { status: 'Order Confirmed', updatedAt: now, updatedBy: admin._id },
        { status: 'Processing', updatedAt: now, updatedBy: admin._id },
      ],
    },
    {
      customerId: customer._id,
      products: [{ name: 'Mechanical Keyboard', quantity: 1, price: 3999 }],
      totalAmount: 3999,
      currentStatus: 'Shipped',
      statusHistory: [
        { status: 'Order Placed', updatedAt: now, updatedBy: admin._id },
        { status: 'Packed', updatedAt: now, updatedBy: admin._id },
        { status: 'Shipped', updatedAt: now, updatedBy: admin._id },
      ],
    },
  ];

  await Order.insertMany(orders);
  console.log(`Seeded ${orders.length} orders for ${customer.email}`);
  await mongoose.disconnect();
}

seedOrders().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
