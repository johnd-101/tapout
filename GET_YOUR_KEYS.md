# Get Your Keys for https://wvjwfaogmjgpoykwylpn.supabase.co

Your project URL is already wired. You need 3 values:

### 1. Go to API Keys page:
https://app.supabase.com/project/wvjwfaogmjgpoykwylpn/settings/api

Copy:
- **anon public** -> this is NEXT_PUBLIC_SUPABASE_ANON_KEY
- **service_role** (secret) -> this is SUPABASE_SERVICE_ROLE_KEY

### 2. Go to Database page:
https://app.supabase.com/project/wvjwfaogmjgpoykwylpn/settings/database

- Under Connection string > URI, copy the password or reset it
- Paste password into DATABASE_URL and DIRECT_URL in .env.local (replace [YOUR-PASSWORD])

### 3. Done
Your .env.local should look like:

NEXT_PUBLIC_SUPABASE_URL=https://wvjwfaogmjgpoykwylpn.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOi...
DATABASE_URL=postgresql://postgres.wvjwfaogmjgpoykwylpn:YOUR_REAL_PASSWORD@aws-0-eu-west-1.pooler.supabase.com:6543/postgres?pgbouncer=true

Then:
npx prisma db push
npm run dev
