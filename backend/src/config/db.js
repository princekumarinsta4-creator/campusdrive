const mongoose = require('mongoose');
const { env } = require('./env');

async function connectDB(uri = env.mongodbUri) {
  mongoose.set('strictQuery', true);
  return mongoose.connect(uri, {
    autoIndex: true,
    serverSelectionTimeoutMS: 10000,
  });
}

async function disconnectDB() {
  await mongoose.disconnect();
}

module.exports = { connectDB, disconnectDB };
