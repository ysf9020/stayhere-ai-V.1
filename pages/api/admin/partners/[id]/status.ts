
import { NextApiRequest, NextApiResponse } from 'next';
import * as PartnerService from '../../../../../domain/partner/PartnerService';
import { getSession } from '../../../../../domain/auth/AuthService';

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

    const { id } = req.query;

    try {
        if (req.method === 'PUT') {
            const { status } = req.body;
            if (status !== 'active' && status !== 'paused') {
                return res.status(400).json({ error: 'Invalid status' });
            }

            // We need to toggle, but the service takes current status to toggle.
            // Let's just update the service to accept target status or handle it here.
            // The service `togglePartnerStatus` toggles based on current.
            // Let's just use updateStatus directly from Repository if we want to set specific,
            // or update Service to allow setting specific status.
            // For now, let's assume the UI sends the *current* status and we toggle it,
            // OR we just update the repository directly here for simplicity since Service.toggle is specific.

            // Actually, let's stick to the Service. 
            // If the UI sends "toggle", we call toggle.
            // If the UI sends specific status, we should probably add `updatePartnerStatus` to Service.

            // Let's just use the toggle function for now.
            const newStatus = await PartnerService.togglePartnerStatus(id as string, status === 'active' ? 'paused' : 'active');
            return res.status(200).json({ status: newStatus });
        }

        return res.status(405).json({ error: 'Method not allowed' });
    } catch (error) {
        console.error('Admin Partner Status API Error:', error);
        return res.status(500).json({ error: 'Internal Server Error' });
    }
}
