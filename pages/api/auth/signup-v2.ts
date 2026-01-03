/**
 * Signup API v2 - Uses domain AuthService
 */

import type { NextApiRequest, NextApiResponse } from 'next';
import * as AuthService from '../../../domain/auth/AuthService';
import { getEnv } from '../../../config/env';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const { email, password, name } = req.body;

    if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required' });
    }

    try {
        // Use domain AuthService for signup with password validation
        const result = await AuthService.signup({ email, password, name });

        if (!result.success || !result.user) {
            return res.status(400).json({ error: result.error || 'Signup failed' });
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

        return res.status(201).json({
            user: {
                id: result.user.id,
                email: result.user.email,
                name: result.user.name,
            },
            token,
        });
    } catch (error) {
        console.error('Signup error:', error);
        return res.status(500).json({ error: 'Failed to create account' });
    }
}
