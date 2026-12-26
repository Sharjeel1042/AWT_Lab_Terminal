import { NextResponse } from 'next/server';

// Health Check Route
export function GET() {
  return NextResponse.json({ message: 'Server is running', timestamp: new Date().toISOString() });
}
