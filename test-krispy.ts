import * as dotenv from 'dotenv';
dotenv.config({ path: ['.env.local', '.env'] });
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL! });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function run() {
  const restaurant = await prisma.restaurant.findFirst({
    where: { name: { contains: 'Krispy', mode: 'insensitive' } },
    include: {
      menuItems: {
        include: { nutritionData: true }
      }
    }
  });
  
  if (!restaurant) {
    console.log("Restaurant not found.");
    return;
  }
  
  console.log(`Found: ${restaurant.name}`);
  for (const item of restaurant.menuItems) {
    console.log(`- ${item.name} (${item.nutritionData?.calories} kcal, ${item.nutritionData?.protein}g pro)`);
  }
}
run().catch(console.error).finally(() => prisma.$disconnect());
