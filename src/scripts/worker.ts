import * as dotenv from 'dotenv';
dotenv.config({ path: ['.env.local', '.env'] });
import { Worker, Job } from 'bullmq';
import Redis from 'ioredis';
import { PrismaClient } from '@prisma/client';
import { estimateMacros } from '../features/llm-parser/parser';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL! });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

const connection = process.env.REDIS_URL 
  ? new Redis(process.env.REDIS_URL, { maxRetriesPerRequest: null }) 
  : new Redis({ host: '127.0.0.1', port: 6379, maxRetriesPerRequest: null });

import { scrapeRestaurantMenu } from './scraper';
import { QUEUE_NAME } from '../lib/queue';

const worker = new Worker(
  QUEUE_NAME,
  async (job: Job) => {
    console.log(`[Worker] Processing job ${job.id} of type ${job.name}`);
    
    if (job.name === 'scrape-restaurant') {
      const { zipCode, address, restaurantId } = job.data;
      const location = zipCode || address || 'unknown location';
      console.log(`[Worker] Scraping menu for restaurant ${restaurantId} at ${location}...`);
      
      // 1. Ensure a restaurant exists
      const restaurantNameRaw = restaurantId.replace(/-/g, ' ');
      const restaurantName = restaurantNameRaw.charAt(0).toUpperCase() + restaurantNameRaw.slice(1);
      
      const restaurant = await prisma.restaurant.upsert({
        where: { id: restaurantId },
        update: { name: restaurantName },
        create: {
          id: restaurantId,
          name: restaurantName,
        },
      });

      // 2. Real Web Scraping using Cheerio
      console.log(`[Worker] Invoking Cheerio scraper for ${restaurant.name}...`);
      const scrapedItems = await scrapeRestaurantMenu(restaurant.name);
      console.log(`[Worker] Scraper returned ${scrapedItems.length} items to process.`);

      const processedIds: string[] = [];

      for (const itemData of scrapedItems) {
        // Create the menu item in the database
        const menuItem = await prisma.menuItem.create({
          data: {
            name: itemData.name,
            description: itemData.description,
            restaurantId: restaurant.id,
          },
        });
        
        console.log(`[Worker] Scraped item: ${menuItem.name} (ID: ${menuItem.id})`);

        // 3. Call estimateMacros via OpenAI
        console.log(`[Worker] Estimating macros via LLM for ${menuItem.name}...`);
        try {
          const estimatedData = await estimateMacros(menuItem.name, menuItem.description || '');
          console.log(`[Worker] LLM estimation result for ${menuItem.name}:`, estimatedData);

          // 4. Save NutritionData
          await prisma.nutritionData.create({
            data: {
              menuItemId: menuItem.id,
              calories: estimatedData.calories,
              protein: estimatedData.protein_g,
              carbs: estimatedData.carbs_g,
              fat: estimatedData.fat_g,
              sodium: estimatedData.sodium_mg,
              sugar: estimatedData.sugar_g,
              fiber: estimatedData.fiber_g,
              saturatedFat: estimatedData.saturated_fat_g,
              cholesterol: estimatedData.cholesterol_mg,
              servingSize: estimatedData.serving_size,
            },
          });

          // 5. Save EstimationLog
          await prisma.estimationLog.create({
            data: {
              menuItemId: menuItem.id,
              rawLLMOutput: JSON.stringify(estimatedData),
              parsedStatus: 'SUCCESS',
            },
          });
          
          processedIds.push(menuItem.id);
        } catch (llmError) {
          const errorMessage = llmError instanceof Error ? llmError.message : String(llmError);
          console.error(`[Worker] Failed to estimate macros for ${menuItem.name}:`, errorMessage);
          
          await prisma.estimationLog.create({
            data: {
              menuItemId: menuItem.id,
              rawLLMOutput: errorMessage,
              parsedStatus: 'FAILED',
            },
          });
        }
      }

      console.log(`[Worker] Successfully processed ${processedIds.length} items for ${restaurant.name}`);
      return { success: true, processedItemCount: processedIds.length, restaurantId: restaurant.id };
    }

    return { success: false, reason: 'Unknown job type' };
  },
  { connection }
);

worker.on('completed', (job) => {
  console.log(`[Worker] Job ${job.id} completed successfully`);
});

worker.on('failed', (job, err) => {
  console.error(`[Worker] Job ${job?.id} failed with error:`, err.message);
});

console.log(`BullMQ worker is running and listening for jobs on "${QUEUE_NAME}"...`);
