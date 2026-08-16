import * as dotenv from 'dotenv';
dotenv.config({ path: ['.env.local', '.env'] });
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL! });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function run() {
  await prisma.restaurant.deleteMany({
    where: {
      id: {
        notIn: ['burger-palace-95376', 'vegan-bistro-95376']
      }
    }
  });
  console.log("Database cleaned!");
}
run().catch(console.error).finally(() => prisma.$disconnect());
