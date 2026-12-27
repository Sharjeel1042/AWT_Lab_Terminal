import { NextResponse } from 'next/server';
import { validationResult } from 'express-validator';
import { connectDB } from './db';
import { authenticate, optionalAuth, authorize } from './auth';

export const json = (body, status = 200) => NextResponse.json(body, { status });

// Only expose internal error messages in development
export const devError = (error) =>
  process.env.NODE_ENV === 'development' ? error.message : undefined;

// Rate Limiting - MongoDB Security Feature (replaces express-rate-limit)
const WINDOW_MS = parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000; // 15 minutes
const MAX_REQUESTS = parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 1000;
// Login and registration get a tighter budget to slow down password guessing
const AUTH_MAX_REQUESTS = parseInt(process.env.AUTH_RATE_LIMIT_MAX_REQUESTS) || 50;
const hits = globalThis.__rateLimitHits || (globalThis.__rateLimitHits = new Map());

const rateLimit = (request, strict) => {
  const max = strict ? AUTH_MAX_REQUESTS : MAX_REQUESTS;
  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0].trim() ||
    request.headers.get('x-real-ip') ||
    'local';
  const now = Date.now();
  const key = strict ? `auth:${ip}` : ip;
  let entry = hits.get(key);

  if (!entry || now > entry.resetAt) {
    // Drop expired entries so the map does not grow forever
    for (const [k, e] of hits) if (now > e.resetAt) hits.delete(k);
    entry = { count: 0, resetAt: now + WINDOW_MS };
    hits.set(key, entry);
  }
  entry.count += 1;

  const headers = {
    'RateLimit-Limit': String(max),
    'RateLimit-Remaining': String(Math.max(0, max - entry.count)),
    'RateLimit-Reset': String(Math.ceil((entry.resetAt - now) / 1000)),
  };

  if (entry.count > max) {
    return NextResponse.json(
      { message: 'Too many requests from this IP, please try again later.' },
      { status: 429, headers }
    );
  }
  return null;
};

/**
 * Wraps a route handler with the behaviour the Express middleware stack used to provide.
 *
 * The handler receives an Express-like `req` object: { body, query, params, headers, user }.
 *
 * Options:
 *  - auth: require a valid JWT
 *  - optionalAuth: attach the user if a valid JWT is present
 *  - roles: allowed roles (implies auth)
 *  - validate: express-validator chains to run against req
 *  - strictRateLimit: use the tighter login/registration rate limit
 *  - errorMessage: message returned on an unexpected error
 */
export function route(handler, options = {}) {
  const { auth = false, roles, validate, errorMessage = 'Server Error' } = options;

  return async (request, context) => {
    const limited = rateLimit(request, options.strictRateLimit);
    if (limited) return limited;

    try {
      await connectDB();

      const params = (await context?.params) || {};
      const query = Object.fromEntries(new URL(request.url).searchParams);
      let body = {};
      if (!['GET', 'HEAD'].includes(request.method)) {
        body = await request.json().catch(() => ({}));
        if (!body || typeof body !== 'object' || Array.isArray(body)) body = {};
      }

      const req = {
        method: request.method,
        headers: Object.fromEntries(request.headers),
        params,
        query,
        body,
        user: null,
      };

      if (auth || roles) {
        const failure = await authenticate(req);
        if (failure) return json(failure.body, failure.status);
      } else if (options.optionalAuth) {
        await optionalAuth(req);
      }

      if (roles) {
        const failure = authorize(req, roles);
        if (failure) return json(failure.body, failure.status);
      }

      // Input validation & sanitization - NoSQL Injection Prevention
      if (validate) {
        for (const chain of validate) {
          await chain.run(req);
        }
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
          return json({ message: 'Validation failed', errors: errors.array() }, 400);
        }
      }

      return await handler(req);
    } catch (error) {
      if (error instanceof HttpError) {
        return json({ message: error.message }, error.status);
      }

      console.error(`${errorMessage}:`, error);

      if (error.name === 'ValidationError' && error.errors) {
        const errors = Object.values(error.errors).map((e) => e.message);
        return json({ message: 'Validation Error', errors }, 400);
      }

      if (error.name === 'CastError') {
        return json({ message: 'Invalid ID format' }, 400);
      }

      return json({ message: errorMessage, error: devError(error) }, error.statusCode || 500);
    }
  };
}

// Error with an HTTP status whose message is safe to show to the client
export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
  }
}

export const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

export const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Parse an integer query parameter, falling back and clamping to [min, max]
export const intParam = (value, fallback, min = 1, max = 100) => {
  const n = parseInt(value, 10);
  return Number.isNaN(n) ? fallback : Math.min(max, Math.max(min, n));
};

export const getPaging = (query, defaultLimit) => {
  const page = intParam(query.page, 1, 1, 1000000);
  const limit = intParam(query.limit, defaultLimit);
  return { page, limit, skip: (page - 1) * limit };
};

export const isObjectId = (id) => /^[0-9a-fA-F]{24}$/.test(id);
