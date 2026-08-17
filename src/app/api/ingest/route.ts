import { NextResponse } from 'next/server';
import { Queue } from 'bullmq';
import Redis from 'ioredis';
import { z } from 'zod';
import { QUEUE_NAME } from '@/lib/queue';

const IngestSchema = z
  .object({
    zipCode: z.string().regex(/^\d{5}$/, 'zipCode must be a 5-digit US zip code').optional(),
    address: z.string().trim().min(1).max(200).optional(),
    restaurantId: z
      .string()
      .min(1)
      .max(100)
      .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'restaurantId must be a lowercase slug'),
  })
  .refine((data) => data.zipCode || data.address, {
    message: 'zipCode or address is required',
  });

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = IngestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Invalid request body' },
        { status: 400 }
      );
    }

    const { zipCode, address, restaurantId } = parsed.data;

    const connection = process.env.REDIS_URL
      ? new Redis(process.env.REDIS_URL, { maxRetriesPerRequest: null })
      : new Redis({ host: '127.0.0.1', port: 6379, maxRetriesPerRequest: null });

    const ingestQueue = new Queue(QUEUE_NAME, { connection });

    const job = await ingestQueue.add('scrape-restaurant', {
      zipCode,
      address,
      restaurantId,
    });

    // Clean up connections for the short-lived API route
    await ingestQueue.close();
    connection.quit();

    return NextResponse.json({ jobId: job.id }, { status: 200 });
  } catch (error) {
    console.error('Ingest API Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
