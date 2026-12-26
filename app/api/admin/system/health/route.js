import mongoose from 'mongoose';
import { route, json } from '@/lib/api';

// Database Health Check - MongoDB Features Overview
export const GET = route(async (req) => {
  const db = mongoose.connection.db;
  
  // Get database stats
  const dbStats = await db.stats();
  
  // Get collection stats
  const collections = await db.listCollections().toArray();
  const collectionStats = [];
  
  for (const collection of collections) {
    if (collection.type === 'view') continue;
    const stats = await db.collection(collection.name).stats();
    collectionStats.push({
      name: collection.name,
      documents: stats.count,
      avgDocSize: Math.round(stats.avgObjSize || 0),
      totalSize: Math.round(stats.size / 1024), // KB
      indexes: stats.nindexes
    });
  }

  // Check indexes
  const indexInfo = {
    products: await db.collection('products').indexInformation(),
    users: await db.collection('users').indexInformation(),
    orders: await db.collection('orders').indexInformation()
  };

  return json({
    message: 'System health check completed',
    database: {
      name: dbStats.db,
      collections: dbStats.collections,
      documents: dbStats.objects,
      dataSize: Math.round(dbStats.dataSize / 1024 / 1024), // MB
      storageSize: Math.round(dbStats.storageSize / 1024 / 1024), // MB
      indexes: dbStats.indexes
    },
    collections: collectionStats,
    indexesConfigured: Object.keys(indexInfo).reduce((total, collection) => {
      return total + Object.keys(indexInfo[collection]).length;
    }, 0),
    mongodbFeatures: {
      transactionsSupported: true,
      aggregationPipelines: true,
      textIndexes: true,
      compoundIndexes: true,
      viewsSupported: true
    }
  });
}, { roles: ['admin'], errorMessage: 'Health check failed' });
