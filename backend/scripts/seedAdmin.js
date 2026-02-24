require('dotenv').config();

const bcrypt = require('bcryptjs');
const { supabase } = require('../src/db/supabase');

function requireEnv(name) {
  const v = process.env[name];
  if (!v) throw new Error(`Missing required env var: ${name}`);
  return v;
}

async function main() {
  const name = process.env.ADMIN_NAME || 'Admin';
  const email = requireEnv('ADMIN_EMAIL').toLowerCase();
  const password = requireEnv('ADMIN_PASSWORD');
  const role = 'admin';

  const { data: existing, error: findErr } = await supabase
    .from('users')
    .select('id,email')
    .eq('email', email)
    .maybeSingle();

  if (findErr) throw new Error(findErr.message);
  if (existing) {
    // eslint-disable-next-line no-console
    console.log(`User already exists: ${email}`);
    return;
  }

  const password_hash = await bcrypt.hash(password, 12);

  const { error } = await supabase.from('users').insert([{ name, email, password_hash, role }]);
  if (error) throw new Error(error.message);

  // eslint-disable-next-line no-console
  console.log(`Created admin user: ${email}`);
}

main().catch((e) => {
  // eslint-disable-next-line no-console
  console.error(e);
  process.exit(1);
});

