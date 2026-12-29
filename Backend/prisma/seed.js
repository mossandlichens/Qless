import { PrismaClient } from '@prisma/client';
import { DEMO_PASSWORD } from './seed-data.js';
import { seedDemo } from './seed-demo.js';

// The demo seed wipes every table. Never let it run against production by accident.
if (process.env.NODE_ENV === 'production' && process.env.ALLOW_DEMO_SEED !== 'true') {
  console.error('Refusing to seed: NODE_ENV=production. Set ALLOW_DEMO_SEED=true to load demo data (this ERASES all data).');
  process.exit(1);
}

const prisma = new PrismaClient();
seedDemo(prisma)
  .then(({ orgs, users, tokens }) => console.log(`Seeded ${orgs} organizations, ${users} users, ${tokens} tokens. Password for every account: ${DEMO_PASSWORD}`))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
