import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

const redis = Redis.fromEnv();

// /api/ingest triggers a real OpenAI bill per call, so it gets a tight budget.
const ingestLimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(5, '60 s'),
  prefix: 'ratelimit:ingest',
});

// Read-only routes (restaurant search, job status polling) can be looser.
const readLimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(30, '60 s'),
  prefix: 'ratelimit:read',
});

function getClientIp(request: NextRequest): string {
  const forwardedFor = request.headers.get('x-forwarded-for');
  if (forwardedFor) return forwardedFor.split(',')[0].trim();
  return request.headers.get('x-real-ip') || '127.0.0.1';
}

export default async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Health checks must never be rate-limited, or a deploy platform's
  // probe traffic could trip it and falsely mark the service unhealthy.
  if (pathname === '/api/health') {
    return NextResponse.next();
  }

  const limiter = pathname === '/api/ingest' ? ingestLimit : readLimit;
  const ip = getClientIp(request);

  const { success, limit, remaining, reset } = await limiter.limit(`${pathname}:${ip}`);

  if (!success) {
    return NextResponse.json(
      { error: 'Too many requests. Please slow down and try again shortly.' },
      {
        status: 429,
        headers: {
          'Retry-After': Math.max(0, Math.ceil((reset - Date.now()) / 1000)).toString(),
          'X-RateLimit-Limit': limit.toString(),
          'X-RateLimit-Remaining': remaining.toString(),
        },
      }
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: '/api/:path*',
};
