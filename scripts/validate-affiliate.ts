
import fs from 'fs';
import path from 'path';

// Load environment variables from .env.local manually
const envPath = path.resolve(process.cwd(), '.env.local');
console.log(`Debug: Loading env from ${envPath}`);

if (fs.existsSync(envPath)) {
    console.log("Debug: .env.local found");
    const envConfig = fs.readFileSync(envPath, 'utf8');
    // console.log("Debug: First 100 chars:", envConfig.substring(0, 100)); 
    envConfig.split('\n').forEach(line => {
        const match = line.match(/^([^=]+)=(.*)$/);
        if (match) {
            const key = match[1].trim();
            const value = match[2].trim().replace(/^["']|["']$/g, '');
            process.env[key] = value;
        }
    });
    console.log("Debug: DATABASE_URL is " + (process.env.DATABASE_URL ? "SET" : "UNSET"));
} else {
    console.error("Debug: .env.local NOT found");
}

async function runValidation() {
    console.log("🚀 Starting Affiliate System Validation...");

    // Dynamic imports to ensure env vars are loaded first
    const PartnerService = await import('../domain/partner/PartnerService');
    const AuthService = await import('../domain/auth/AuthService');
    const UserRepository = await import('../infra/db/repositories/UserRepository');
    const { getPool } = await import('../infra/db/pool');

    try {
        // 1. Create a Partner
        console.log("\n1️⃣ Creating Partner...");
        const partnerName = "Test Ambassador " + Date.now();
        const partner = await PartnerService.createPartner(partnerName);
        console.log(`✅ Partner Created: ${partner.name} (Code: ${partner.code})`);

        // 2. Sign up a User with the Partner Code
        console.log("\n2️⃣ Signing up User with Referral Code...");
        const userEmail = `referred_user_${Date.now()}@example.com`;
        const signupResult = await AuthService.signup({
            email: userEmail,
            password: "password123",
            name: "Referred User",
            referralCode: partner.code
        });

        if (!signupResult.success || !signupResult.user) {
            throw new Error(`Signup failed: ${signupResult.error}`);
        }
        console.log(`✅ User Signed Up: ${signupResult.user.email}`);

        // 3. Verify Database Link
        console.log("\n3️⃣ Verifying Database Link...");
        const dbUser = await UserRepository.findById(signupResult.user.id);
        if (!dbUser) throw new Error("User not found in DB");

        if (dbUser.partner_id === partner.id) {
            console.log(`✅ SUCCESS: User linked to partner ${partner.code}`);
        } else {
            console.error(`❌ FAILURE: User partner_id mismatch. Expected ${partner.id}, got ${dbUser.partner_id}`);
        }

        if (dbUser.referred_at) {
            console.log(`✅ SUCCESS: referred_at timestamp is set`);
        } else {
            console.error(`❌ FAILURE: referred_at is null`);
        }

        // 4. Verify Stats
        console.log("\n4️⃣ Verifying Partner Stats...");
        const PartnerRepository = await import('../domain/partner/PartnerRepository');
        const repoStats = await PartnerRepository.getStats(partner.id);

        console.log(`Stats: Referrals=${repoStats.referrals}, ActiveSubs=${repoStats.activeSubscriptions}, Commission=${repoStats.totalCommission}`);

        if (repoStats.referrals === 1) {
            console.log(`✅ SUCCESS: Referral count is correct (1)`);
        } else {
            console.error(`❌ FAILURE: Referral count incorrect. Expected 1, got ${repoStats.referrals}`);
        }

    } catch (err) {
        console.error("\n❌ Validation Failed:", err);
    } finally {
        await getPool().end();
    }
}

runValidation();
