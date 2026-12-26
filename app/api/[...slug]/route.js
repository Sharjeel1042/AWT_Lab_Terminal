import { NextResponse } from 'next/server';

// 404 Handler for unknown API routes
const notFound = () => NextResponse.json({ message: 'Route not found' }, { status: 404 });

export { notFound as GET, notFound as POST, notFound as PUT, notFound as PATCH, notFound as DELETE };
