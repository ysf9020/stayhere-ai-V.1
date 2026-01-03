# Phase 0 – Stabilization & Security Plan

**Project:** StayHere.ai  
**Created:** January 3, 2026  
**Duration:** 5 Days  
**Status:** Pre-Production Stabilization

---

## 0. Objective

Phase 0 exists to **eliminate security vulnerabilities and prevent application crashes** before any further development occurs. The project currently has exposed API keys, XSS vulnerabilities, and architectural issues that will cause failures in production environments.

**Phase 0 does NOT make the project production-ready.** It only makes it safe to run internally without risk of credential theft, data exposure, or immediate system failures. Production readiness requires additional phases covering testing, monitoring, payment integration, and scalability.

---

## 1. Immediate Emergency Actions (Day 0)

These actions must be completed **before any other work**. Every hour of delay increases exposure.

### 1.1 Revoke Exposed RapidAPI Key

**What:** The file `.replit` contains a hardcoded API key in plaintext.

**Location:** `.replit`, line 64
```
RAPIDAPI_KEY = "b8010c27afmsh24b79fc5efccfb9p13a646jsn305f1509f029"
```

**Action:**
1. Go to RapidAPI dashboard immediately
2. Revoke/delete this API key
3. Generate a new key
4. Store new key ONLY in environment variables (never in code)

**Why Critical:** Anyone with repo access can steal this key and make API calls billed to your account.

---

### 1.2 Audit All Other API Keys

**What:** Verify no other keys are exposed in code.

**Files to search:**
```bash
grep -r "APIKEY\|API_KEY\|apikey\|secret\|password" --include="*.ts" --include="*.tsx" --include="*.js" --include="*.json" .
```

**Keys to rotate (even if not found in code):**
- `AMADEUS_API_KEY` / `AMADEUS_API_SECRET`
- `GOOGLE_PLACES_API_KEY`
- `VIATOR_API_KEY`
- `RAPIDAPI_KEY` (already identified)
- `AI_INTEGRATIONS_OPENAI_API_KEY`
- `SESSION_SECRET`

**Action:** Rotate all keys as a precaution. Assume compromise.

---

### 1.3 Remove Sensitive Files from Git History

**What:** Even after deletion, files remain in git history.

**Action:**
```bash
# Install git-filter-repo if not present
pip install git-filter-repo

# Remove .replit from entire history
git filter-repo --path .replit --invert-paths

# Force push (coordinate with team)
git push origin --force --all
```

**Alternative (if history purge is not possible):**
- Accept that old key is permanently exposed in history
- Ensure key is revoked (Step 1.1)
- Never reuse that key

---

## 2. Repository Cleanup & Hygiene (Day 1)

### 2.1 Files to Delete Permanently

| Path | Reason | Command |
|------|--------|---------|
| `.replit` | Replit config with exposed secret | `git rm .replit` |
| `.breakpoints` | IDE debug artifact | `git rm .breakpoints` |
| `replit.md` | Platform-specific docs | `git rm replit.md` |
| `.config/` | Replit config directory | `git rm -r .config/` |
| `.local/` | Replit state directory | `git rm -r .local/` |
| `cache/` | Cache should not be versioned | `git rm -r cache/` |
| `attached_assets/` | 38MB development screenshots | `git rm -r attached_assets/` |
| `pages/trip_old.tsx` | Dead code (57KB) | `git rm pages/trip_old.tsx` |
| `pages/trip_older.tsx` | Dead code (57KB) | `git rm pages/trip_older.tsx` |

**Execute:**
```bash
git rm .replit .breakpoints replit.md
git rm -r .config/ .local/ cache/ attached_assets/
git rm pages/trip_old.tsx pages/trip_older.tsx
git commit -m "chore: remove platform artifacts and dead code"
```

---

### 2.2 Update .gitignore

**File:** `.gitignore`

**Add these entries:**
```gitignore
# Platform-specific
.replit
replit.md
.breakpoints
.config/
.local/

# Cache and build
cache/
.cache/

# Development assets
attached_assets/

# Environment
.env
.env.local
.env.*.local

# IDE
.idea/
.vscode/
*.swp
*.swo
```

---

### 2.3 Create .env.example

**File:** `.env.example` (new file)

```env
# Database
DATABASE_URL=postgresql://user:password@host:5432/dbname

# Authentication (generate with: openssl rand -base64 32)
SESSION_SECRET=your-secret-here-min-32-chars

# Google Places API
GOOGLE_PLACES_API_KEY=

# Amadeus Flight API
AMADEUS_API_KEY=
AMADEUS_API_SECRET=

# Viator Activities API
VIATOR_API_KEY=

# RapidAPI (for Booking.com, TripAdvisor)
RAPIDAPI_KEY=

# OpenAI
AI_INTEGRATIONS_OPENAI_API_KEY=
AI_INTEGRATIONS_OPENAI_BASE_URL=https://api.openai.com/v1
```

---

## 3. Security Hardening (Days 2–3)

### 3.1 Fix Token Storage (XSS Prevention)

**Current Problem:**  
JWT tokens stored in `localStorage` are accessible to any JavaScript, including XSS payloads.

**Location:** `lib/AuthContext.tsx`, lines 77, 102, 121

**Fix:**

Remove all localStorage token operations. The HttpOnly cookie is already set by the server.

```typescript
// lib/AuthContext.tsx

// REMOVE these lines:
// localStorage.setItem('auth_token', data.token);
// localStorage.getItem('auth_token');
// localStorage.removeItem('auth_token');

// REMOVE token from state (line 23):
// const [token, setToken] = useState<string | null>(null);

// Modify checkSession (lines 30-58):
const checkSession = async () => {
  try {
    const res = await fetch('/api/auth/session', {
      credentials: 'include'
    });
    const data = await res.json();
    if (data.user) {
      setUser(data.user);
    } else {
      setUser(null);
    }
  } catch (error) {
    console.error('Session check error:', error);
    setUser(null);
  } finally {
    setLoading(false);
  }
};
```

**Expected Result:** Tokens only exist in HttpOnly cookies, inaccessible to JavaScript.

---

### 3.2 Add API Rate Limiting

**Current Problem:**  
No rate limiting on any endpoint. Attackers can:
- Exhaust OpenAI budget with repeated trip generation
- DDoS the application
- Brute-force login credentials

**Fix:**

Create rate limiting middleware:

**File:** `lib/rateLimit.ts` (new file)

```typescript
import type { NextApiRequest, NextApiResponse } from 'next';

interface RateLimitRecord {
  count: number;
  resetTime: number;
}

const ipRequests = new Map<string, RateLimitRecord>();

export function withRateLimit(
  handler: (req: NextApiRequest, res: NextApiResponse) => Promise<void>,
  limit: number = 10,
  windowMs: number = 60000
) {
  return async (req: NextApiRequest, res: NextApiResponse) => {
    const forwarded = req.headers['x-forwarded-for'];
    const ip = typeof forwarded === 'string' 
      ? forwarded.split(',')[0] 
      : req.socket.remoteAddress || 'unknown';
    
    const now = Date.now();
    const record = ipRequests.get(ip);

    if (!record || now > record.resetTime) {
      ipRequests.set(ip, { count: 1, resetTime: now + windowMs });
      return handler(req, res);
    }

    if (record.count >= limit) {
      res.setHeader('Retry-After', Math.ceil((record.resetTime - now) / 1000));
      return res.status(429).json({ 
        error: 'Too many requests. Please try again later.' 
      });
    }

    record.count++;
    return handler(req, res);
  };
}
```

**Apply to critical endpoints:**

```typescript
// pages/api/generate-trip.ts
import { withRateLimit } from '../../lib/rateLimit';

async function handler(req: NextApiRequest, res: NextApiResponse) {
  // existing code
}

export default withRateLimit(handler, 5, 60000); // 5 requests per minute

// pages/api/auth/login.ts
export default withRateLimit(handler, 5, 300000); // 5 attempts per 5 minutes
```

---

### 3.3 Add Input Length Limits

**Current Problem:**  
No limits on input sizes. Malicious inputs can cause expensive AI calls.

**Location:** `pages/api/generate-trip.ts`, `validateInputs` function

**Fix:**

```typescript
// pages/api/generate-trip.ts, validateInputs function

function validateInputs(body: any): { valid: boolean; error?: string; data?: TripRequest } {
  // Add length checks
  if (!body.fromCity || typeof body.fromCity !== "string") 
    return { valid: false, error: "Missing fromCity" };
  if (!body.toCity || typeof body.toCity !== "string") 
    return { valid: false, error: "Missing toCity" };
  
  // NEW: Length limits
  if (body.fromCity.length > 100) 
    return { valid: false, error: "City name too long" };
  if (body.toCity.length > 100) 
    return { valid: false, error: "City name too long" };
  if (body.styles && body.styles.length > 10) 
    return { valid: false, error: "Too many styles selected" };

  // Sanitize inputs
  const sanitize = (s: string) => s.trim().slice(0, 100);

  return {
    valid: true,
    data: {
      fromCity: sanitize(body.fromCity),
      toCity: sanitize(body.toCity),
      // ... rest unchanged
    },
  };
}
```

---

### 3.4 Strengthen Password Requirements

**Current Problem:**  
6-character minimum is too weak.

**Location:** `pages/api/auth/signup.ts`, line 26

**Fix:**

```typescript
// pages/api/auth/signup.ts

// Replace the password validation (lines 26-28):
if (password.length < 8) {
  return res.status(400).json({ error: 'Password must be at least 8 characters' });
}

// Add complexity check:
const hasUppercase = /[A-Z]/.test(password);
const hasLowercase = /[a-z]/.test(password);
const hasNumber = /[0-9]/.test(password);

if (!hasUppercase || !hasLowercase || !hasNumber) {
  return res.status(400).json({ 
    error: 'Password must contain uppercase, lowercase, and a number' 
  });
}
```

---

## 4. Stability & Crash Prevention (Days 3–4)

### 4.1 Create Shared Database Pool

**Current Problem:**  
Each API file creates its own `Pool` instance. In serverless environments, this exhausts database connections.

**Locations:**
- `pages/api/auth/signup.ts`, line 5
- `pages/api/auth/login.ts`, line 5
- `pages/api/auth/session.ts`, line 5
- `lib/subscription.ts`, line 3

**Fix:**

**File:** `lib/db.ts` (new file)

```typescript
import { Pool } from 'pg';

let pool: Pool | null = null;

export function getPool(): Pool {
  if (!pool) {
    const connectionString = process.env.DATABASE_URL;
    
    if (!connectionString) {
      throw new Error('DATABASE_URL environment variable is not set');
    }

    pool = new Pool({
      connectionString,
      ssl: process.env.NODE_ENV === 'production' 
        ? { rejectUnauthorized: false } 
        : false,
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
    });

    pool.on('error', (err) => {
      console.error('Unexpected database pool error:', err);
    });
  }

  return pool;
}
```

**Update all files to use shared pool:**

```typescript
// In each auth file, replace:
// const pool = new Pool({ connectionString: process.env.DATABASE_URL, ... });

// With:
import { getPool } from '../../../lib/db';
const pool = getPool();
```

---

### 4.2 Fix Module-Level Crash

**Current Problem:**  
`lib/auth.ts` throws at module import if `SESSION_SECRET` is missing, crashing the entire app.

**Location:** `lib/auth.ts`, lines 5-10

**Fix:**

```typescript
// lib/auth.ts

// REPLACE lines 5-10:
// const JWT_SECRET = process.env.SESSION_SECRET;
// const JWT_EXPIRES_IN = '7d';
// if (!JWT_SECRET) {
//   throw new Error('SESSION_SECRET environment variable is required');
// }

// WITH:
const JWT_EXPIRES_IN = '7d';

function getJwtSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret) {
    throw new Error('SESSION_SECRET environment variable is required');
  }
  return secret;
}

// Update signToken (line 28-30):
export function signToken(payload: { sub: string; email: string; name?: string }): string {
  return jwt.sign(payload, getJwtSecret(), { expiresIn: JWT_EXPIRES_IN });
}

// Update verifyToken (line 32-38):
export function verifyToken(token: string): JWTPayload | null {
  try {
    return jwt.verify(token, getJwtSecret()) as JWTPayload;
  } catch {
    return null;
  }
}
```

**Expected Result:** App loads without crashing. Error only occurs when auth is actually used.

---

### 4.3 Add Startup Validation Script

**File:** `scripts/validate-env.ts` (new file)

```typescript
const required = [
  'DATABASE_URL',
  'SESSION_SECRET',
];

const optional = [
  'GOOGLE_PLACES_API_KEY',
  'AMADEUS_API_KEY',
  'AMADEUS_API_SECRET',
  'VIATOR_API_KEY',
  'RAPIDAPI_KEY',
  'AI_INTEGRATIONS_OPENAI_API_KEY',
];

function validate() {
  const missing: string[] = [];
  const warnings: string[] = [];

  for (const key of required) {
    if (!process.env[key]) {
      missing.push(key);
    }
  }

  for (const key of optional) {
    if (!process.env[key]) {
      warnings.push(key);
    }
  }

  if (missing.length > 0) {
    console.error('❌ Missing required environment variables:');
    missing.forEach(k => console.error(`   - ${k}`));
    process.exit(1);
  }

  if (warnings.length > 0) {
    console.warn('⚠️  Missing optional environment variables (some features may not work):');
    warnings.forEach(k => console.warn(`   - ${k}`));
  }

  console.log('✅ Environment validation passed');
}

validate();
```

**Add to package.json:**
```json
{
  "scripts": {
    "predev": "npx tsx scripts/validate-env.ts",
    "prebuild": "npx tsx scripts/validate-env.ts"
  }
}
```

---

## 5. Minimal Structural Fixes (Days 4–5)

### 5.1 Enable TypeScript Strict Mode

**Current Problem:**  
`strict: false` allows implicit `any`, null errors, and type unsafety.

**File:** `tsconfig.json`

**Fix:**

```json
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true
  }
}
```

**Action after enabling:**
1. Run `npm run build`
2. Fix type errors (expect 50-200 errors initially)
3. For temporary fixes, use explicit `any` annotations with `// TODO: fix type` comments

---

### 5.2 Remove Unused Dependency

**Current Problem:**  
`@supabase/supabase-js` is installed but never used. App uses raw `pg`.

**Fix:**
```bash
npm uninstall @supabase/supabase-js
```

---

### 5.3 Extract Inline Components from trip.tsx

**Current Problem:**  
`trip.tsx` is 1,461 lines with components defined inside the main function, causing re-renders.

**Minimal Fix (not full refactor):**

Extract `ActivitySegment` to its own file:

**File:** `components/trip/ActivitySegment.tsx`

Move lines ~647-820 from `pages/trip.tsx` to this new file.

```typescript
// components/trip/ActivitySegment.tsx
import TrackedAffiliateLink from '../TrackedAffiliateLink';

interface ActivitySegmentProps {
  segment: ActivitySegmentData;
  dayIndex: number;
  isLastDay: boolean;
  toCity: string;
  muslimFriendly: boolean;
  veganFriendly: boolean;
  colors: ReturnType<typeof getTimeColors>;
}

export function ActivitySegment({ 
  segment, 
  dayIndex, 
  isLastDay, 
  toCity, 
  muslimFriendly, 
  veganFriendly,
  colors 
}: ActivitySegmentProps) {
  // Move existing component code here
}
```

---

## 6. Validation Checklist (End of Phase 0)

Complete this checklist before Phase 0 is considered done:

### Security
- [ ] Old RapidAPI key revoked
- [ ] All API keys rotated
- [ ] No secrets in repository (verified with `git log` search)
- [ ] `.replit` file removed from repo and history
- [ ] JWT tokens no longer in localStorage
- [ ] Rate limiting active on `/api/generate-trip` and `/api/auth/login`
- [ ] Password minimum increased to 8 chars with complexity

### Repository
- [ ] All Replit artifacts removed (`.replit`, `replit.md`, `.breakpoints`, `.config/`, `.local/`)
- [ ] Dead code removed (`trip_old.tsx`, `trip_older.tsx`)
- [ ] `attached_assets/` removed (38MB savings)
- [ ] `.gitignore` updated
- [ ] `.env.example` created

### Stability
- [ ] Shared database pool implemented (`lib/db.ts`)
- [ ] All auth files use shared pool
- [ ] `lib/auth.ts` no longer crashes at import
- [ ] Environment validation script works

### TypeScript
- [ ] `strict: true` enabled
- [ ] Build completes without errors
- [ ] Unused Supabase dependency removed

### Verification Commands
```bash
# Verify no secrets in code
grep -r "b8010c27" .  # Should return nothing

# Verify build works
npm run build

# Verify app starts
npm run dev

# Verify rate limiting works
for i in {1..10}; do curl -X POST http://localhost:5000/api/auth/login -d '{}'; done
# Should see 429 responses after 5 attempts
```

---

## 7. Explicit Non-Goals

Phase 0 **intentionally does NOT address**:

| Item | Reason |
|------|--------|
| Stripe payment integration | Feature work, not security |
| Email verification | Feature work |
| Admin dashboard | Feature work |
| Full test suite | Phase 1+ work |
| CI/CD pipeline | Phase 1+ work |
| Error monitoring (Sentry) | Phase 1 work |
| Performance optimization | Phase 1+ work |
| Mobile responsiveness fixes | UX work |
| SEO improvements | Marketing work |
| New features | Explicitly out of scope |
| Database migrations runner | Phase 1 work |
| Full trip.tsx refactor | Only minimal extraction |
| API response caching | Performance work |
| Documentation | Phase 1 work |

---

## Timeline Summary

| Day | Focus | Deliverables |
|-----|-------|--------------|
| 0 | Emergency | Keys revoked, secrets audit complete |
| 1 | Cleanup | Repo cleaned, .gitignore/.env.example added |
| 2-3 | Security | Token fix, rate limiting, input validation |
| 3-4 | Stability | Shared pool, crash prevention, env validation |
| 4-5 | Structure | TypeScript strict, dependency cleanup, minimal extraction |

**Total Estimated Effort:** 24-40 hours

---

**End of Phase 0 Execution Plan**
