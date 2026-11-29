// Auto-wires frontend to your Supabase project
// Usage: node scripts/setup.js https://your-project.supabase.co your-anon-key your-service-key

const fs = require('fs');
const args = process.argv.slice(2);

if (args.length < 3) {
  console.log(`
Usage: node scripts/setup.js <SUPABASE_URL> <ANON_KEY> <SERVICE_KEY> [DATABASE_URL]

Example:
node scripts/setup.js https://abcd1234.supabase.co eyJhbG... eyJhbG... postgresql://...

This will auto-wire .env.local to your actual Supabase project.
`);
  process.exit(0);
}

const [supabaseUrl, anonKey, serviceKey, dbUrl] = args;

let envContent = fs.existsSync('.env.local') ? fs.readFileSync('.env.local', 'utf8') : fs.readFileSync('.env.example', 'utf8');

envContent = envContent.replace(/NEXT_PUBLIC_SUPABASE_URL=.*/, `NEXT_PUBLIC_SUPABASE_URL=${supabaseUrl}`);
envContent = envContent.replace(/NEXT_PUBLIC_SUPABASE_ANON_KEY=.*/, `NEXT_PUBLIC_SUPABASE_ANON_KEY=${anonKey}`);
envContent = envContent.replace(/SUPABASE_SERVICE_ROLE_KEY=.*/, `SUPABASE_SERVICE_ROLE_KEY=${serviceKey}`);
if (dbUrl) {
  envContent = envContent.replace(/DATABASE_URL=.*/, `DATABASE_URL=${dbUrl}`);
}

fs.writeFileSync('.env.local', envContent);
console.log('✅ .env.local auto-wired to:', supabaseUrl);
console.log('Now run: npm install && npx prisma db push && npm run dev');
