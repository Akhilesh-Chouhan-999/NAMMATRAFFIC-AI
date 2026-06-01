/**
 * src/config/db.js — MongoDB connection with retry logic.
 * Uses Mongoose. Retries up to MAX_RETRIES times on failure.
 */

const mongoose = require('mongoose');

const MAX_RETRIES = 5;
const RETRY_DELAY_MS = 3000;

let retryCount = 0;

const connectDB = async () => {
  const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/nammatraffic';

  try {
    const conn = await mongoose.connect(uri, {
      // Mongoose 8 no longer needs useNewUrlParser / useUnifiedTopology
      serverSelectionTimeoutMS: 5000,
    });

    retryCount = 0; // reset on success
    console.log(`✅ MongoDB connected: ${conn.connection.host}`);
  } catch (err) {
    retryCount += 1;
    console.error(`❌ MongoDB connection error (attempt ${retryCount}/${MAX_RETRIES}): ${err.message}`);

    if (retryCount >= MAX_RETRIES) {
      console.error('💥 Max retries reached. Exiting process.');
      process.exit(1);
    }

    console.log(`🔄 Retrying in ${RETRY_DELAY_MS / 1000}s...`);
    setTimeout(connectDB, RETRY_DELAY_MS);
  }
};

// ── Connection Event Hooks ────────────────────────────────────────────────────
mongoose.connection.on('connected', () => {
  console.log('🟢 Mongoose: connection established.');
});

mongoose.connection.on('disconnected', () => {
  console.warn('🔴 Mongoose: connection lost. Attempting reconnect...');
  connectDB();
});

mongoose.connection.on('error', (err) => {
  console.error(`Mongoose connection error: ${err.message}`);
});

// Graceful shutdown
process.on('SIGINT', async () => {
  await mongoose.connection.close();
  console.log('Mongoose connection closed via SIGINT.');
  process.exit(0);
});

module.exports = connectDB;
