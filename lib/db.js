import mongoose from 'mongoose';

// Cache the connection across hot reloads in development and across
// route-handler invocations in production.
const cached = globalThis.__mongoose || (globalThis.__mongoose = { conn: null, promise: null });

// Create Indexes for Performance - MongoDB Indexing Feature
const createIndexes = async () => {
  try {
    const db = mongoose.connection.db;

    // Product indexes
    await db.collection('products').createIndex({ name: 'text', description: 'text' });
    await db.collection('products').createIndex({ category: 1 });
    await db.collection('products').createIndex({ price: 1 });

    // User indexes
    await db.collection('users').createIndex({ email: 1 }, { unique: true });

    // Order indexes
    await db.collection('orders').createIndex({ userId: 1 });
    await db.collection('orders').createIndex({ createdAt: -1 });
    await db.collection('orders').createIndex({ status: 1 });

    console.log('Database indexes created successfully');
  } catch (error) {
    console.log('Index creation info:', error.message);
  }
};

// Create MongoDB Views - Views Feature
const createViews = async () => {
  const db = mongoose.connection.db;
  const existing = await db.listCollections({ name: 'usersSanitized' }).toArray();
  if (existing.length > 0) return;

  try {
    // Sanitized User View (removes password field)
    await db.createCollection('usersSanitized', {
      viewOn: 'users',
      pipeline: [
        {
          $project: {
            _id: 1,
            name: 1,
            email: 1,
            role: 1,
            createdAt: 1,
            updatedAt: 1
          }
        }
      ]
    });
    console.log('Sanitized users view created');
  } catch (error) {
    console.log('View creation info:', error.message);
  }
};

export async function connectDB() {
  if (cached.conn) return cached.conn;

  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is not set. Add it to your .env file.');
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(process.env.MONGODB_URI, { bufferCommands: false })
      .then(async (m) => {
        console.log(`MongoDB Connected: ${m.connection.host}`);
        await createIndexes();
        await createViews();
        return m;
      })
      .catch((error) => {
        cached.promise = null;
        throw error;
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}
