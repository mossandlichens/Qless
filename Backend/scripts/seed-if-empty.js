// Loads the demo data on a brand-new database, once, when SEED_DEMO_IF_EMPTY=true.
// Used by the public demo deployment so the README's demo accounts work right away.
// It never touches a database that already has an organization.
import { execFileSync } from 'node:child_process';
import { PrismaClient } from '@prisma/client';

if (process.env.SEED_DEMO_IF_EMPTY !== 'true') process.exit(0);

const prisma = new PrismaClient();
const organizations = await prisma.organization.count();
await prisma.$disconnect();

if (organizations > 0) {
  console.log('Demo seed skipped: database already has data.');
} else {
  console.log('Empty database: loading demo data…');
  execFileSync('node', ['prisma/seed.js'], { stdio: 'inherit', env: { ...process.env, ALLOW_DEMO_SEED: 'true' } });
}
