import * as dotenv from 'dotenv';
dotenv.config({ path: ['.env.local', '.env'] });
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL! });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function run() {
  const items = await prisma.menuItem.findMany({
    include: { nutritionData: true, restaurant: true }
  });
  console.log("Total items in DB:", items.length);
  for (const item of items) {
    console.log(`- ${item.restaurant.name}: ${item.name} (${item.nutritionData?.calories} kcal, ${item.nutritionData?.protein}g pro)`);
  }
}
run().catch(console.error).finally(() => prisma.$disconnect());
