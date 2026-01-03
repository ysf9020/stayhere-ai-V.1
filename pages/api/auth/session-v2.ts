/**
 * Session API v2 - Uses domain AuthService
 */

import type { NextApiRequest, NextApiResponse } from 'next';
import * as AuthService from '../../../domain/auth/AuthService';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== 'GET') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    try {
        // Get token from cookie or Authorization header
        const token = req.cookies?.auth_token ||
            req.headers.authorization?.replace('Bearer ', '');

        if (!token) {
            return res.status(401).json({ error: 'Not authenticated', authenticated: false });
        }

        // Verify token using domain AuthService
        const session = AuthService.getSession(token);

        if (!session) {
            return res.status(401).json({ error: 'Invalid or expired token', authenticated: false });
        }

        return res.status(200).json({
            authenticated: true,
            user: {
                id: session.userId,
                email: session.email,
                name: session.name,
            },
        });
    } catch (error) {
        console.error('Session check error:', error);
        return res.status(500).json({ error: 'Session check failed' });
    }
}
