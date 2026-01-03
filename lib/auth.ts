import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import type { NextApiRequest } from 'next';

const JWT_EXPIRES_IN = '7d';

/**
 * Get JWT secret lazily to prevent app crash at module import time.
 * Error is only thrown when auth functions are actually used.
 */
function getJwtSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret) {
    throw new Error('SESSION_SECRET environment variable is required for authentication');
  }
  return secret;
}

export interface JWTPayload {
  sub: string;
  email: string;
  name?: string;
  iat?: number;
  exp?: number;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function signToken(payload: { sub: string; email: string; name?: string }): string {
  return jwt.sign(payload, getJwtSecret(), { expiresIn: JWT_EXPIRES_IN });
}

export function verifyToken(token: string): JWTPayload | null {
  try {
    return jwt.verify(token, getJwtSecret()) as JWTPayload;
  } catch {
    return null;
  }
}

export function getTokenFromRequest(req: NextApiRequest): string | null {
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith('Bearer ')) {
    return authHeader.replace('Bearer ', '');
  }

  const cookieToken = req.cookies?.auth_token;
  if (cookieToken) {
    return cookieToken;
  }

  return null;
}

export async function verifyAuth(req: NextApiRequest): Promise<JWTPayload | null> {
  const token = getTokenFromRequest(req);
  if (!token) {
    return null;
  }

  return verifyToken(token);
}

