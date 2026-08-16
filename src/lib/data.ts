import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL! });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

export async function getLocalTakeoutData(zipCode: string) {
  // Note: Our current schema doesn't have a zipCode field on the Restaurant model.
  // For the sake of this dashboard, we will fetch all restaurants and include the necessary relations.
  const restaurants = await prisma.restaurant.findMany({
    include: {
      menuItems: {
        include: {
          nutritionData: true,
        },
      },
    },
  });

  return restaurants;
}
