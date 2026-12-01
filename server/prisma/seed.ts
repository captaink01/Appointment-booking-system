import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import bcrypt from 'bcryptjs';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

async function main() {
  // 1. Create or upgrade the owner account
  const passwordHash = await bcrypt.hash('password123', 10);
  const owner = await prisma.user.upsert({
    where: { email: 'owner@example.com' },
    update: { role: 'OWNER', password: passwordHash, name: 'Business Owner' },
    create: {
      email: 'owner@example.com',
      password: passwordHash,
      name: 'Business Owner',
      role: 'OWNER',
    },
  });
  console.log('Owner:', owner.email, 'role:', owner.role);

  // 2. Replace all services (idempotent seed)
  await prisma.service.deleteMany({});
  await prisma.service.createMany({
    data: [
      { name: 'Haircut', description: 'Standard cut', duration: 30, price: 25 },
      { name: 'Beard Trim', description: 'Line-up and trim', duration: 20, price: 15 },
      { name: 'Full Service', description: 'Cut + beard + wash', duration: 60, price: 50 },
    ],
  });

  // 3. Replace weekly availability: Mon–Fri 09:00–17:00
  await prisma.availability.deleteMany({});
  await prisma.availability.createMany({
    data: [1, 2, 3, 4, 5].map((dayOfWeek) => ({
      dayOfWeek,
      startTime: '09:00',
      endTime: '17:00',
      ownerId: owner.id,
    })),
  });

  const [services, availability] = await Promise.all([
    prisma.service.count(),
    prisma.availability.count(),
  ]);
  console.log(`Seeded ${services} services and ${availability} availability blocks.`);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());