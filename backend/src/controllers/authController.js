const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { z } = require('zod');
const { supabase } = require('../db/supabase');
const { HttpError } = require('../utils/httpError');

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

async function login(req, res, next) {
  try {
    const { email, password } = loginSchema.parse(req.body);

    const { data: user, error } = await supabase
      .from('users')
      .select('id,name,email,password_hash,role,created_at')
      .eq('email', email.toLowerCase())
      .maybeSingle();

    if (error) throw new HttpError(500, error.message);
    if (!user) throw new HttpError(401, 'Invalid email or password');

    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) throw new HttpError(401, 'Invalid email or password');

    const secret = process.env.JWT_SECRET;
    if (!secret) throw new Error('Missing required env var: JWT_SECRET');

    const token = jwt.sign(
      { sub: user.id, email: user.email, role: user.role, name: user.name },
      secret,
      { expiresIn: '8h' }
    );

    res.json({
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    if (err?.name === 'ZodError') return next(new HttpError(400, err.issues.map(i => i.message).join(', ')));
    next(err);
  }
}

module.exports = { login };

