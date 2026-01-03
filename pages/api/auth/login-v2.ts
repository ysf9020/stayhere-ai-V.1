/**
 * Login API v2 - Uses domain AuthService
 */

import type { NextApiRequest, NextApiResponse } from 'next';
import { withRateLimit } from '../../../lib/rateLimit';
import * as AuthService from '../../../domain/auth/AuthService';
import { getEnv } from '../../../config/env';

async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required' });
    }

    try {
        // Use domain AuthService
        const result = await AuthService.login({ email, password });

        if (!result.success || !result.user) {
            return res.status(401).json({ error: result.error || 'Invalid credentials' });
        }

        // Sign JWT token
        const token = AuthService.signToken({
            sub: result.user.id,
            email: result.user.email,
            name: result.user.name || undefined,
        });

        // Set HttpOnly cookie
        const isProduction = getEnv().IS_PRODUCTION;
        const cookieOptions = `auth_token=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${60 * 60 * 24 * 7}${isProduction ? '; Secure' : ''}`;
        res.setHeader('Set-Cookie', cookieOptions);

        return res.status(200).json({
            user: {
                id: result.user.id,
                email: result.user.email,
                name: result.user.name,
            },
            token,
        });
    } catch (error) {
        console.error('Login error:', error);
        return res.status(500).json({ error: 'Login failed' });
    }
}

// Rate limit: 5 attempts per 5 minutes per IP
export default withRateLimit(handler, 5, 300000);
