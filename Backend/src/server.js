import { env } from './config/env.js';
import { prisma } from './config/prisma.js';
import { app } from './app.js';
import { startSimulator } from './simulator.js';

const server = app.listen(env.PORT, () => {
  console.log(`Qless API listening on http://localhost:${env.PORT}`);
  if (env.SIMULATE) startSimulator(env.SIMULATE_INTERVAL_MS);
});

const shutdown = async () => {
  server.close();
  await prisma.$disconnect();
  process.exit(0);
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
