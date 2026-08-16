import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL! });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Start seeding database...');
  
  // Clear existing records to ensure idempotent seeding
  await prisma.estimationLog.deleteMany();
  await prisma.nutritionData.deleteMany();
  await prisma.menuItem.deleteMany();
  await prisma.restaurant.deleteMany();

  // Create mock restaurant
  const burgerPlace = await prisma.restaurant.create({
    data: {
      id: 'burger-palace-95376',
      name: 'Burger Palace (Zip: 95376)',
    }
  });

  // Add items with nutrition data
  await prisma.menuItem.create({
    data: {
      name: 'Double Smashburger',
      description: 'Two beef patties, cheese, secret sauce on brioche bun',
      price: 12.99,
      restaurantId: burgerPlace.id,
      nutritionData: {
        create: {
          calories: 850,
          protein: 45,
          carbs: 40,
          fat: 55,
        }
      }
    }
  });

  await prisma.menuItem.create({
    data: {
      name: 'Grilled Chicken Salad',
      description: 'Mixed greens, grilled chicken, vinaigrette',
      price: 9.99,
      restaurantId: burgerPlace.id,
      nutritionData: {
        create: {
          calories: 350,
          protein: 35,
          carbs: 15,
          fat: 18,
        }
      }
    }
  });
  
  await prisma.menuItem.create({
    data: {
      name: 'Protein Style Cheeseburger',
      description: 'Beef patty, cheese, lettuce wrapped',
      price: 6.99,
      restaurantId: burgerPlace.id,
      nutritionData: {
        create: {
          calories: 400,
          protein: 30,
          carbs: 8,
          fat: 25,
        }
      }
    }
  });

  const veganBistro = await prisma.restaurant.create({
    data: {
      id: 'vegan-bistro-95376',
      name: 'Vegan Bistro',
    }
  });

  await prisma.menuItem.create({
    data: {
      name: 'Tofu Power Bowl',
      description: 'Quinoa, marinated tofu, broccoli, tahini dressing',
      price: 14.99,
      restaurantId: veganBistro.id,
      nutritionData: {
        create: {
          calories: 550,
          protein: 28,
          carbs: 65,
          fat: 22,
        }
      }
    }
  });

  console.log('Successfully seeded restaurants and menu items!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
