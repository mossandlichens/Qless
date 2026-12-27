// Creates an organization and its first administrator on a fresh (non-demo) install.
// Usage (inside the backend container):
//   node scripts/create-admin.js --org "City Clinic" --industry HEALTHCARE \
//     --name "Alex Morgan" --email alex@cityclinic.com --password 'S3cure-pass'
import { parseArgs } from 'node:util';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const INDUSTRIES = ['HEALTHCARE', 'SALON', 'SERVICE_CENTER', 'BANK', 'GOVERNMENT', 'OTHER'];
const { values } = parseArgs({
  options: {
    org: { type: 'string' },
    industry: { type: 'string', default: 'OTHER' },
    name: { type: 'string' },
    email: { type: 'string' },
    password: { type: 'string' },
  },
});

const fail = (msg) => {
  console.error(msg);
  process.exit(1);
};
if (!values.org || !values.name || !values.email || !values.password) fail('Required: --org --name --email --password');
if (!INDUSTRIES.includes(values.industry)) fail(`--industry must be one of ${INDUSTRIES.join(', ')}`);
if (values.password.length < 8 || !/\d/.test(values.password) || !/[A-Za-z]/.test(values.password)) {
  fail('Password needs 8+ characters with at least one letter and one number');
}

const prisma = new PrismaClient();
try {
  const email = values.email.toLowerCase();
  if (await prisma.user.findUnique({ where: { email } })) fail(`A user with ${email} already exists`);
  const organization = await prisma.organization.create({ data: { name: values.org, industry: values.industry } });
  await prisma.user.create({
    data: {
      name: values.name,
      email,
      role: 'ADMIN',
      title: 'Administrator',
      organizationId: organization.id,
      passwordHash: await bcrypt.hash(values.password, 10),
    },
  });
  console.log(`Created "${organization.name}" with admin ${email}. Sign in and add services and staff from Setup.`);
} finally {
  await prisma.$disconnect();
}
