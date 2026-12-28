import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { pathToFileURL } from 'node:url';

// Import models
import { User } from '../models/User.js';
import { Product } from '../models/Product.js';
import { Cart } from '../models/Cart.js';
import { Order } from '../models/Order.js';
import MonthlyStats from '../models/MonthlyStats.js';
import { CATEGORIES } from '../lib/categories.js';
import { catalogue } from './catalogue.js';

// Sample data
const sampleUsers = [
  {
    name: 'Admin User',
    email: 'admin@ecommerce.com',
    // Set SEED_ADMIN_PASSWORD for a public site: the default is printed in the README
    password: process.env.SEED_ADMIN_PASSWORD || 'admin123',
    role: 'admin'
  },
  {
    name: 'John Doe',
    email: 'john.doe@example.com',
    password: 'password123',
    role: 'customer'
  },
  {
    name: 'Jane Smith',
    email: 'jane.smith@example.com',
    password: 'password123',
    role: 'customer'
  },
  {
    name: 'Mike Johnson',
    email: 'mike.johnson@example.com',
    password: 'password123',
    role: 'customer'
  },
  {
    name: 'Sarah Wilson',
    email: 'sarah.wilson@example.com',
    password: 'password123',
    role: 'customer'
  },
  {
    name: 'David Brown',
    email: 'david.brown@example.com',
    password: 'password123',
    role: 'customer'
  }
];

// Function to create sample orders
const createSampleOrders = async (users, products) => {
  const orders = [];
  const regions = ['North', 'South', 'East', 'West', 'Central'];
  const statuses = ['pending', 'processing', 'shipped', 'delivered'];
  const paymentMethods = ['credit_card', 'debit_card', 'paypal'];
  
  // Create orders for the past 6 months
  const now = new Date();
  
  for (let i = 0; i < 50; i++) {
    // Random date within last 6 months
    const orderDate = new Date(now.getTime() - Math.random() * 180 * 24 * 60 * 60 * 1000);
    
    // Random customer (skip admin user)
    const customer = users[Math.floor(Math.random() * (users.length - 1)) + 1];
    
    // Random number of items (1-4)
    const itemCount = Math.floor(Math.random() * 4) + 1;
    const orderItems = [];
    let totalAmount = 0;
    
    for (let j = 0; j < itemCount; j++) {
      const product = products[Math.floor(Math.random() * products.length)];
      const quantity = Math.floor(Math.random() * 3) + 1;
      const itemTotal = Math.round(product.price * quantity * 100) / 100;
      
      orderItems.push({
        productId: product._id,
        productName: product.name,
        quantity,
        price: product.price,
        total: itemTotal
      });
      
      totalAmount += itemTotal;
    }
    
    const order = {
      userId: customer._id,
      region: regions[Math.floor(Math.random() * regions.length)],
      items: orderItems,
      totalAmount: Math.round(totalAmount * 100) / 100,
      status: statuses[Math.floor(Math.random() * statuses.length)],
      paymentMethod: paymentMethods[Math.floor(Math.random() * paymentMethods.length)],
      paymentStatus: Math.random() > 0.1 ? 'completed' : 'pending',
      shippingAddress: {
        street: `${Math.floor(Math.random() * 9999) + 1} Main St`,
        city: 'Sample City',
        state: 'CA',
        zipCode: '90210',
        country: 'USA'
      },
      createdAt: orderDate,
      updatedAt: orderDate
    };
    
    orders.push(order);
  }
  
  return orders;
};

// Main seed function
const seedDatabase = async () => {
  try {
    console.log('🌱 Starting database seeding...');
    
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    console.log('🧹 Clearing existing data...');
    await Promise.all([
      User.deleteMany({}),
      Product.deleteMany({}),
      Order.deleteMany({}),
      Cart.deleteMany({}),
      MonthlyStats.deleteMany({})
    ]);
    console.log('✅ Existing data cleared');

    // Create users
    console.log('👥 Creating users...');
    const createdUsers = [];
    for (const userData of sampleUsers) {
      const user = new User(userData);
      await user.save();
      createdUsers.push(user);
    }
    console.log(`✅ Created ${createdUsers.length} users`);

    // Create products
    console.log('📦 Creating products...');
    const createdProducts = [];
    for (const productData of catalogue) {
      const product = new Product(productData);
      await product.save();
      createdProducts.push(product);
    }
    console.log(`✅ Created ${createdProducts.length} products`);

    // Create orders
    console.log('🛒 Creating orders...');
    const orderData = await createSampleOrders(createdUsers, createdProducts);
    // insertMany skips the pre('save') hook, so assign order numbers here
    orderData.forEach((order, i) => {
      order.orderNumber = `ORD-${Date.now()}-${(i + 1).toString().padStart(4, '0')}`;
    });
    const createdOrders = await Order.insertMany(orderData);
    console.log(`✅ Created ${createdOrders.length} orders`);

    // Generate materialized view data
    console.log('📊 Generating materialized view data...');
    const currentYear = new Date().getFullYear();
    await MonthlyStats.refreshYearlyStats(currentYear);
    
    // Also generate data for previous year if we have orders
    const previousYear = currentYear - 1;
    await MonthlyStats.refreshYearlyStats(previousYear);
    console.log('✅ Materialized views generated');

    // Display summary
    console.log('\n📈 Seeding Summary:');
    console.log(`Users: ${createdUsers.length}`);
    console.log(`  - Admins: ${createdUsers.filter(u => u.role === 'admin').length}`);
    console.log(`  - Customers: ${createdUsers.filter(u => u.role === 'customer').length}`);
    console.log(`Products: ${createdProducts.length}`);
    for (const category of CATEGORIES) {
      console.log(`  - ${category}: ${createdProducts.filter(p => p.category === category).length}`);
    }
    console.log(`Orders: ${createdOrders.length}`);
    
    const totalRevenue = createdOrders
      .filter(o => o.paymentStatus === 'completed')
      .reduce((sum, o) => sum + o.totalAmount, 0);
    console.log(`Total Revenue: $${Math.round(totalRevenue * 100) / 100}`);

    console.log('\n🔐 Test Credentials:');
    console.log(`Admin: admin@ecommerce.com / ${process.env.SEED_ADMIN_PASSWORD ? '(SEED_ADMIN_PASSWORD)' : 'admin123'}`);
    console.log('Customer: john.doe@example.com / password123');

    console.log('\n🧪 MongoDB Features Demonstrated:');
    console.log('✅ CRUD Operations');
    console.log('✅ Aggregation Pipelines');
    console.log('✅ Indexing');
    console.log('✅ Query Optimization');
    console.log('✅ Transactions (ready for order creation)');
    console.log('✅ Concurrency Control (OCC/PCC)');
    console.log('✅ Sharding (schema prepared)');
    console.log('✅ Views (will be created on server start)');
    console.log('✅ Materialized Views');
    console.log('✅ DB Security (validation & sanitization)');
    console.log('✅ Injection Prevention');

    console.log('\n🎉 Database seeding completed successfully!');

  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log('📦 Disconnected from MongoDB');
    process.exit(0);
  }
};

// Run seeding if this file is executed directly
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  seedDatabase();
}

export { seedDatabase }; 