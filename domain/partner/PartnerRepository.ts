
import { query } from '../../infra/db/pool';

export interface Partner {
    id: string;
    name: string;
    code: string;
    status: 'active' | 'paused';
    createdAt: Date;
}

export interface PartnerStats {
    referrals: number;
    activeSubscriptions: number;
    totalCommission: number;
}

export async function create(partner: Partner): Promise<void> {
    const sql = `
        INSERT INTO partners (id, name, code, status, created_at)
        VALUES ($1, $2, $3, $4, $5)
    `;
    await query(sql, [partner.id, partner.name, partner.code, partner.status, partner.createdAt]);
}

export async function findByCode(code: string): Promise<Partner | null> {
    const sql = `SELECT * FROM partners WHERE code = $1`;
    const result = await query<any>(sql, [code]);

    if (result.rows.length === 0) return null;

    const row = result.rows[0];
    return {
        id: row.id,
        name: row.name,
        code: row.code,
        status: row.status,
        createdAt: row.created_at
    };
}

export async function findAll(): Promise<Partner[]> {
    const sql = `SELECT * FROM partners ORDER BY created_at DESC`;
    const result = await query<any>(sql);

    return result.rows.map(row => ({
        id: row.id,
        name: row.name,
        code: row.code,
        status: row.status,
        createdAt: row.created_at
    }));
}

export async function updateStatus(id: string, status: 'active' | 'paused'): Promise<void> {
    const sql = `UPDATE partners SET status = $1 WHERE id = $2`;
    await query(sql, [status, id]);
}

export async function getStats(partnerId: string): Promise<PartnerStats> {
    // Count referrals
    const referralsSql = `SELECT COUNT(*) as count FROM users WHERE partner_id = $1`;
    const referralsResult = await query<any>(referralsSql, [partnerId]);
    const referrals = parseInt(referralsResult.rows[0].count, 10);

    // Count active subscriptions
    const activeSubsSql = `
        SELECT COUNT(DISTINCT u.id) as count 
        FROM users u
        JOIN subscriptions s ON u.id = s.user_id
        WHERE u.partner_id = $1 AND s.status = 'active'
    `;
    const activeSubsResult = await query<any>(activeSubsSql, [partnerId]);
    const activeSubscriptions = parseInt(activeSubsResult.rows[0].count, 10);

    // Sum commissions
    const commissionSql = `SELECT COALESCE(SUM(amount), 0) as total FROM commissions WHERE partner_id = $1`;
    const commissionResult = await query<any>(commissionSql, [partnerId]);
    const totalCommission = parseFloat(commissionResult.rows[0].total);

    return {
        referrals,
        activeSubscriptions,
        totalCommission
    };
}
