import OpenAI from 'openai';
import { z } from 'zod';
import { zodResponseFormat } from 'openai/helpers/zod';

const openai = new OpenAI();

const MenuSchema = z.object({
  items: z.array(z.object({
    name: z.string(),
    description: z.string()
  }))
});

export async function scrapeRestaurantMenu(restaurantName: string): Promise<{name: string, description: string}[]> {
  console.log(`[Scraper] Generating realistic menu items for ${restaurantName} using AI...`);
  
  try {
    const completion = await openai.chat.completions.parse({
      model: 'gpt-4o-2024-08-06',
      messages: [
        {
          role: 'system',
          content: 'You are an expert food data aggregator. Given a restaurant name, return exactly 4 realistic, well-known menu items from that restaurant. The description must list the exact ingredients (e.g. bun, sauce, meat type, veggies).'
        },
        {
          role: 'user',
          content: `Restaurant: ${restaurantName}`
        }
      ],
      response_format: zodResponseFormat(MenuSchema, 'menu_result'),
    });

    const parsed = completion.choices[0].message.parsed;
    if (!parsed || parsed.items.length === 0) {
      throw new Error('AI returned empty menu.');
    }

    console.log(`[Scraper] Successfully generated ${parsed.items.length} items for ${restaurantName}.`);
    return parsed.items;
  } catch (error) {
    console.error(`[Scraper] Error generating menu for ${restaurantName}:`, error);
    // Fallback on failure
    return [{
      name: `${restaurantName} Deluxe Meal`,
      description: `A large combo meal from ${restaurantName} featuring their most popular sandwich and a side.`
    }];
  }
}
