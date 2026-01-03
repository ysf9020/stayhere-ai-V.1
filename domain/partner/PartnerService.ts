
import * as PartnerRepository from './PartnerRepository';
import { Partner } from './PartnerRepository';

// Simple UUID v4 generator
function generateId(): string {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
        const r = Math.random() * 16 | 0;
        const v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
}

export async function createPartner(name: string): Promise<Partner> {
    // Generate a unique code based on name
    let code = name.toUpperCase().replace(/[^A-Z0-9]/g, '').substring(0, 10);
    if (code.length < 3) {
        code = 'PARTNER' + Math.floor(Math.random() * 1000);
    }

    // Ensure uniqueness (simple retry logic)
    let existing = await PartnerRepository.findByCode(code);
    if (existing) {
        code = code + Math.floor(Math.random() * 100);
    }

    const partner: Partner = {
        id: generateId(),
        name,
        code,
        status: 'active',
        createdAt: new Date()
    };

    await PartnerRepository.create(partner);
    return partner;
}

export async function validateReferralCode(code: string): Promise<Partner | null> {
    const partner = await PartnerRepository.findByCode(code);
    if (partner && partner.status === 'active') {
        return partner;
    }
    return null;
}

export async function getAllPartners() {
    const partners = await PartnerRepository.findAll();
    const partnersWithStats = await Promise.all(partners.map(async (p) => {
        const stats = await PartnerRepository.getStats(p.id);
        return { ...p, stats };
    }));
    return partnersWithStats;
}

export async function togglePartnerStatus(id: string, currentStatus: 'active' | 'paused') {
    const newStatus = currentStatus === 'active' ? 'paused' : 'active';
    await PartnerRepository.updateStatus(id, newStatus);
    return newStatus;
}
