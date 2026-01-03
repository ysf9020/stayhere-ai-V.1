/**
 * Logout API v2 - Clears auth cookie and invalidates session
 */

import type { NextApiRequest, NextApiResponse } from 'next';
import * as AuthService from '../../../domain/auth/AuthService';
import { getEnv } from '../../../config/env';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    // Invalidate session on server
    const { cookies } = req;
    const token = cookies.auth_token;
    if (token) {
        AuthService.logout(token);
    }

    // Clear the auth cookie
    const isProduction = getEnv().IS_PRODUCTION;
    const cookieOptions = `auth_token=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${isProduction ? '; Secure' : ''}`;
    res.setHeader('Set-Cookie', cookieOptions);

    return res.status(200).json({ success: true, message: 'Logged out successfully' });
}
