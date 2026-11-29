# Project Over Chat - Wired to https://wvjwfaogmjgpoykwylpn.supabase.co

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/your-repo/project-over-chat&env=NEXT_PUBLIC_SUPABASE_URL,SUPABASE_SERVICE_ROLE_KEY,DATABASE_URL,ADMIN_EMAIL&envDescription=Supabase%20keys%20for%20wvjwfaogmjgpoykwylpn&project-name=project-over-chat-wvjwfaogmjgpoykwylpn&repository-name=project-over-chat)

**Stack:** Next.js 16.3.4 + React 19.2.8 + Tailwind v4 + Prisma 6.19.3 + Supabase + Socket.IO

### ✅ Pre-wired to your project
```
Project ID: wvjwfaogmjgpoykwylpn
URL: https://wvjwfaogmjgpoykwylpn.supabase.co
SQL Editor: https://app.supabase.com/project/wvjwfaogmjgpoykwylpn/sql/new
```

---

### 🚀 One-Click Deploy

**Frontend to Vercel:**

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/your-repo/project-over-chat&env=NEXT_PUBLIC_SUPABASE_URL,NEXT_PUBLIC_SUPABASE_ANON_KEY,SUPABASE_SERVICE_ROLE_KEY,DATABASE_URL,ADMIN_EMAIL&envDescription=Get%20from%20https://app.supabase.com/project/wvjwfaogmjgpoykwylpn/settings/api&project-name=project-over-chat&repository-name=project-over-chat)

**When Vercel asks for env vars, paste:**

| Var | Value | Where to get |
|-----|-------|--------------|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://wvjwfaogmjgpoykwylpn.supabase.co` | Already set |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `eyJhbG...` | https://app.supabase.com/project/wvjwfaogmjgpoykwylpn/settings/api |
| `SUPABASE_SERVICE_ROLE_KEY` | `eyJhbG...` | Same page ^ |
| `DATABASE_URL` | `postgresql://postgres.wvjwfaogmjgpoykwylpn:PASS@aws-0-eu-west-1.pooler.supabase.com:6543/postgres?pgbouncer=true` | https://app.supabase.com/project/wvjwfaogmjgpoykwylpn/settings/database |
| `DIRECT_URL` | Same as above but port 5432 | Same |
| `ADMIN_EMAIL` | `johndmtn@gmail.com` | Locked |
| `NEXT_PUBLIC_SOCKET_URL` | Your socket server URL | After deploying server |

**Socket Server to Render/Railway:**

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/your-repo/project-over-chat)

- Root: `server/`
- Build: `npm install`
- Start: `npm start`
- Env: Same Supabase vars + `PORT=4000`

---

### 🗄️ Setup Database (Run this SQL)

**File:** `supabase/realtime-wvjwfaogmjgpoykwylpn.sql` - Already pre-filled with your project ID `wvjwfaogmjgpoykwylpn`

**Run:**
1. Open: https://app.supabase.com/project/wvjwfaogmjgpoykwylpn/sql/new
2. Copy entire file `realtime-wvjwfaogmjgpoykwylpn.sql`
3. Paste and click Run
4. Go to Database > Realtime and enable toggle for Room, Message, RoomMember, User

This creates:
- Realtime publication for your project
- RLS policies: private rooms only creatable by johndmtn@gmail.com
- Seed rooms: general, tech-talk, over-private (code OVER-2024), admin-only

---

### 🔧 Local Dev

```bash
npm install
# .env.local already has https://wvjwfaogmjgpoykwylpn.supabase.co set
# Just paste 2 keys + DB password in .env.local

npx prisma db push
npx prisma generate
npm run dev # http://localhost:3000

# Terminal 2:
cd server && npm install && npm start # http://localhost:4000
```

---

### 👑 Admin Rights

- **Only johndmtn@gmail.com** can:
  - Create/delete private rooms
  - See all private rooms without code
  - Delete any message, clear rooms, kick users
  - Edit access codes

Enforced in 3 places:
- `middleware.ts` - blocks /api/admin/*
- `lib/supabase.ts` - isAdmin() check
- `server/index.js` - socket isAdmin flag

---

### 📁 Files Included

- `supabase/realtime-wvjwfaogmjgpoykwylpn.sql` - Pre-filled SQL for your project
- `supabase/realtime.sql` - Generic version
- `lib/supabase.ts` - Auto-wired to https://wvjwfaogmjgpoykwylpn.supabase.co
- `server/index.js` - Socket.IO with admin control
- `hooks/useRealtimeChat.ts` - Realtime hook
- `vercel.json` - Vercel config
- `components/EnvCheck.tsx` - Shows if env missing

### Test

- Register as johndmtn@gmail.com -> Admin badge + Admin Panel
- Register as other email -> Public rooms work, private needs code, cannot create private
- Two browsers -> messages sync via Socket.IO + Supabase Realtime
