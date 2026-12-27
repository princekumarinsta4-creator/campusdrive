const { spawn } = require('child_process');
const path = require('path');
const { MongoMemoryServer } = require('mongodb-memory-server');

function runSeed(env) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [path.join(__dirname, '../seed/seed.js')], {
      env,
      stdio: 'inherit',
    });
    child.on('error', reject);
    child.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`seed.js exited with code ${code}`));
    });
  });
}

async function start() {
  console.log('Starting local in-memory MongoDB for CampusDrive demo...');
  const mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri('campusdrive');

  const env = {
    ...process.env,
    NODE_ENV: 'development',
    PORT: process.env.PORT || '5001',
    MONGODB_URI: uri,
    JWT_SECRET: process.env.JWT_SECRET || 'campusdrive-local-dev-secret-key-min-32-chars',
    JWT_EXPIRES_IN: '7d',
    CORS_ORIGIN: process.env.CORS_ORIGIN || 'http://localhost:5173',
  };

  Object.assign(process.env, env);

  console.log('Seeding demo data into in-memory MongoDB...');
  await runSeed(env);

  console.log('Starting CampusDrive Express API...');
  require('../server');

  const shutdown = async () => {
    console.log('\nStopping in-memory MongoDB...');
    await mongod.stop();
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start().catch((err) => {
  console.error('Failed to start local demo backend:', err);
  process.exit(1);
});
