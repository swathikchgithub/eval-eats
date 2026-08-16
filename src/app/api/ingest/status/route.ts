import { NextResponse } from 'next/server';
import { Queue } from 'bullmq';
import Redis from 'ioredis';
import { QUEUE_NAME } from '@/lib/queue';

const connection = process.env.REDIS_URL
  ? new Redis(process.env.REDIS_URL, { maxRetriesPerRequest: null })
  : new Redis({ host: '127.0.0.1', port: 6379, maxRetriesPerRequest: null });

const queue = new Queue(QUEUE_NAME, { connection });

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const jobId = searchParams.get('jobId');

  if (!jobId) {
    return NextResponse.json({ error: 'Job ID is required' }, { status: 400 });
  }

  try {
    const job = await queue.getJob(jobId);
    
    if (!job) {
      return NextResponse.json({ error: 'Job not found' }, { status: 404 });
    }

    const state = await job.getState();
    const returnvalue = job.returnvalue;
    const failedReason = job.failedReason;

    return NextResponse.json({
      id: job.id,
      state, // 'waiting', 'active', 'completed', 'failed', 'delayed', etc.
      returnvalue,
      failedReason
    });
  } catch (error) {
    console.error("Error fetching job status:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
