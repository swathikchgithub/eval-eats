import OpenAI from 'openai';
import { z } from 'zod';
import { zodResponseFormat } from 'openai/helpers/zod';

const openai = new OpenAI(); // Uses OPENAI_API_KEY environment variable

const EstimationSchema = z.object({
  calories: z.number().nullable(),
  protein_g: z.number().nullable(),
  carbs_g: z.number().nullable(),
  fat_g: z.number().nullable(),
  sodium_mg: z.number().nullable(),
  sugar_g: z.number().nullable(),
  fiber_g: z.number().nullable(),
  saturated_fat_g: z.number().nullable(),
  cholesterol_mg: z.number().nullable(),
  serving_size: z.string().nullable(),
  confidence_score: z.number().min(0).max(100),
  hidden_calorie_flags: z.array(z.string()),
});

export type EstimationResult = z.infer<typeof EstimationSchema>;

export async function estimateMacros(
  itemName: string,
  itemDescription: string
): Promise<EstimationResult> {
  const completion = await openai.chat.completions.parse({
    model: 'gpt-4o-2024-08-06',
    messages: [
      {
        role: 'system',
        content: 'You are an expert nutritionist. Estimate the nutrition facts for the given restaurant menu item, including calories, protein, carbs, fat, sodium, sugar, fiber, saturated fat, cholesterol, and a typical serving size. Provide the hidden_calorie_flags if you suspect hidden butter, oils, or sugars. Give a confidence_score between 0 and 100.',
      },
      {
        role: 'user',
        content: `Item: ${itemName}\nDescription: ${itemDescription}`,
      },
    ],
    response_format: zodResponseFormat(EstimationSchema, 'estimation_result'),
  });

  const parsed = completion.choices[0].message.parsed;
  if (!parsed) {
    throw new Error('Failed to parse LLM response.');
  }

  return parsed;
}
