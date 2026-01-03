
/**
 * Auth Service
 * Authentication business logic.
 */

import jwt from 'jsonwebtoken';
import { getEnv } from '../../config/env';
import * as UserRepository from '../../infra/db/repositories/UserRepository';
import * as PartnerService from '../partner/PartnerService';
import { hashPassword, verifyPassword, validatePassword } from './PasswordPolicy';
import type { User, Session, LoginInput, SignupInput, AuthResult } from './types';

// Simple UUID v4 generator (compatible with all environments)
function generateId(): string {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
        const r = Math.random() * 16 | 0;
        const v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
}

const JWT_EXPIRES_IN = '7d';

/**
 * Get JWT secret lazily.
 */
function getJwtSecret(): string {
    return getEnv().SESSION_SECRET;
}

export interface JWTPayload {
    sub: string;
    email: string;
    name?: string;
    iat?: number;
    exp?: number;
}

/**
 * Sign a JWT token.
 */
export function signToken(payload: { sub: string; email: string; name?: string }): string {
    return jwt.sign(payload, getJwtSecret(), { expiresIn: JWT_EXPIRES_IN });
}

/**
 * Verify a JWT token.
 */
export function verifyToken(token: string): JWTPayload | null {
    try {
        return jwt.verify(token, getJwtSecret()) as JWTPayload;
    } catch {
        return null;
    }
}

const sessions = new Map<string, Session>();

/**
 * Sign up a new user.
 */
export async function signup(input: SignupInput): Promise<AuthResult> {
    const { email, password, name } = input;

    // Validate email format
    const emailLower = email.toLowerCase().trim();
    if (!emailLower || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailLower)) {
        return { success: false, error: 'Invalid email address' };
    }

    // Validate password
    const passwordValidation = validatePassword(password);
    if (!passwordValidation.valid) {
        return { success: false, error: passwordValidation.errors.join('. ') };
    }

    try {
        // Check if user exists
        const existing = await UserRepository.findByEmail(emailLower);
        if (existing) {
            return { success: false, error: 'Email already registered' };
        }

        // Handle Referral
        let partnerId: string | undefined;
        let referredAt: Date | undefined;

        if (input.referralCode) {
            const partner = await PartnerService.validateReferralCode(input.referralCode);
            if (partner) {
                partnerId = partner.id;
                referredAt = new Date();
            }
        }

        // Create user
        const hashedPassword = await hashPassword(password);
        const dbUser = await UserRepository.create({
            id: generateId(),
            email: emailLower,
            password_hash: hashedPassword,
            name: name || undefined,
            partner_id: partnerId,
            referred_at: referredAt,
        });

        const user: User = {
            id: dbUser.id,
            email: dbUser.email,
            name: dbUser.name,
            freeTripsUsed: dbUser.free_trips_used,
            createdAt: dbUser.created_at,
        };

        // Generate token
        const token = signToken({
            sub: user.id,
            email: user.email,
            name: user.name || undefined,
        });

        // Store session
        sessions.set(token, {
            userId: user.id,
            email: user.email,
            name: user.name,
            expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000, // 7 days
        });

        return { success: true, token, user };
    } catch (error) {
        console.error('AuthService.signup error:', error);
        throw error;
    }
}

/**
 * Log in a user.
 */
export async function login(input: LoginInput): Promise<AuthResult> {
    const { email, password } = input;

    const emailLower = email.toLowerCase().trim();
    if (!emailLower) {
        return { success: false, error: 'Email is required' };
    }

    try {
        const dbUser = await UserRepository.findByEmail(emailLower);
        if (!dbUser) {
            return { success: false, error: 'Invalid email or password' };
        }

        const passwordValid = await verifyPassword(password, dbUser.password_hash);
        if (!passwordValid) {
            return { success: false, error: 'Invalid email or password' };
        }

        const user: User = {
            id: dbUser.id,
            email: dbUser.email,
            name: dbUser.name,
            freeTripsUsed: dbUser.free_trips_used,
            createdAt: dbUser.created_at,
        };

        // Generate token
        const token = signToken({
            sub: user.id,
            email: user.email,
            name: user.name || undefined,
        });

        // Store session
        sessions.set(token, {
            userId: user.id,
            email: user.email,
            name: user.name,
            expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000, // 7 days
        });

        return { success: true, token, user };
    } catch (error) {
        console.error('AuthService.login error:', error);
        throw error;
    }
}

/**
 * Log out a user.
 */
export function logout(token: string): void {
    sessions.delete(token);
}

/**
 * Get session from JWT token.
 */
export function getSession(token: string): Session | null {
    // Check in-memory session first
    const session = sessions.get(token);
    if (!session) return null;

    // Verify JWT as double check
    const payload = verifyToken(token);
    if (!payload) {
        sessions.delete(token);
        return null;
    }

    // Check expiration
    if (session.expiresAt < Date.now()) {
        sessions.delete(token);
        return null;
    }

    return session;
}

/**
 * Map database user to domain user.
 */
export function mapDbUserToUser(dbUser: UserRepository.User): User {
    return {
        id: dbUser.id,
        email: dbUser.email,
        name: dbUser.name,
        freeTripsUsed: dbUser.free_trips_used,
        createdAt: dbUser.created_at,
    };
}
