import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';
import RestaurantMenu from '@/features/deficit-engine/RestaurantMenu';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL! });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

export default async function RestaurantPage(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const restaurant = await prisma.restaurant.findUnique({
    where: { id: params.id },
    include: {
      menuItems: {
        include: {
          nutritionData: true,
        },
      },
    },
  });

  if (!restaurant) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-slate-950 selection:bg-cyan-500/30">
      {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
      <RestaurantMenu restaurant={restaurant as any} />
    </main>
  );
}
