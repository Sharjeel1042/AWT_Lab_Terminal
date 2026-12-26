import jwt from 'jsonwebtoken';
import { User } from '@/models/User';

// Read the Bearer token from the request headers
const getToken = (req) => {
  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer')) {
    return header.split(' ')[1];
  }
  return null;
};

// JWT Authentication - DB Security Feature
// Attaches the user to req.user. Returns an error { status, body } when the
// request must be rejected, or null when it may continue.
export const authenticate = async (req) => {
  const token = getToken(req);

  if (!token) {
    return { status: 401, body: { message: 'Access denied. No token provided.' } };
  }

  try {
    // Verify JWT token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Get user from database (exclude password)
    const user = await User.getSanitizedUser(decoded.id);

    if (!user) {
      return { status: 401, body: { message: 'Token is valid but user not found' } };
    }

    req.user = user;
    return null;
  } catch (jwtError) {
    if (jwtError.name === 'TokenExpiredError') {
      return { status: 401, body: { message: 'Token has expired' } };
    }
    if (jwtError.name === 'JsonWebTokenError') {
      return { status: 401, body: { message: 'Invalid token' } };
    }
    throw jwtError;
  }
};

// Optional Authentication (for public endpoints that benefit from user context)
export const optionalAuth = async (req) => {
  const token = getToken(req);
  if (!token) return;

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.getSanitizedUser(decoded.id);
    if (user) req.user = user;
  } catch (error) {
    // Silently continue without user context
    console.log('Optional auth failed:', error.message);
  }
};

// Role-based Authorization - DB Security Feature
export const authorize = (req, roles) => {
  if (!req.user) {
    return { status: 401, body: { message: 'Access denied. Authentication required.' } };
  }

  if (!roles.includes(req.user.role)) {
    return {
      status: 403,
      body: { message: `Access denied. Required role: ${roles.join(' or ')}. Your role: ${req.user.role}` }
    };
  }

  return null;
};

// Generate JWT Token
export const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '30d',
  });
};

// Verify Token (utility function)
export const verifyToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    throw new Error('Invalid or expired token');
  }
};
