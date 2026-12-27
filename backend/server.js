const { env, validateEnv } = require('./src/config/env');
const { connectDB, disconnectDB } = require('./src/config/db');
const { ensureUploadDir } = require('./src/middleware/upload');
const app = require('./src/app');

let server;

async function start() {
  try {
    validateEnv();
    ensureUploadDir();
    await connectDB();
    console.log('✅ Connected to MongoDB Atlas');

    server = app.listen(env.port, () => {
      console.log(`🚀 CampusDrive API running on port ${env.port} (${env.nodeEnv})`);
      console.log(`🌐 Allowed CORS: ${env.corsOrigins.join(', ')}`);
    });
  } catch (err) {
    console.error('❌ Failed to start CampusDrive API:', err.message);
    process.exit(1);
  }
}

async function shutdown(sig) {
  console.log(`\n${sig} received. Shutting down...`);
  if (server) {
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
  } else {
    process.exit(0);
  }
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

start();
