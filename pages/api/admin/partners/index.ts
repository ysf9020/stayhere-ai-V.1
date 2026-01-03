
import { NextApiRequest, NextApiResponse } from 'next';
import * as PartnerService from '../../../../domain/partner/PartnerService';
import { getSession } from '../../../../domain/auth/AuthService';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    // 1. Auth Check
    const token = req.cookies.auth_token;
    if (!token) {
        return res.status(401).json({ error: 'Unauthorized' });
    }
    const session = getSession(token);
    if (!session) {
        return res.status(401).json({ error: 'Unauthorized' });
    }

    // TODO: Add Admin Role Check here if roles exist
    // if (session.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });

    try {
        if (req.method === 'GET') {
            const partners = await PartnerService.getAllPartners();
            return res.status(200).json({ partners });
        }

        if (req.method === 'POST') {
            const { name } = req.body;
            if (!name) {
                return res.status(400).json({ error: 'Name is required' });
            }
            const partner = await PartnerService.createPartner(name);
            return res.status(201).json({ partner });
        }

        return res.status(405).json({ error: 'Method not allowed' });
    } catch (error) {
        console.error('Admin Partners API Error:', error);
        return res.status(500).json({ error: 'Internal Server Error' });
    }
}
