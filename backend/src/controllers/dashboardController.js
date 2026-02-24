const { supabase } = require('../db/supabase');
const { HttpError } = require('../utils/httpError');

async function getStats(_req, res, next) {
  try {
    const totalQ = supabase.from('orders').select('*', { count: 'exact', head: true });
    const pendingQ = supabase.from('orders').select('*', { count: 'exact', head: true }).eq('status', 'Pending');
    const completedQ = supabase.from('orders').select('*', { count: 'exact', head: true }).eq('status', 'Completed');
    const cancelledQ = supabase.from('orders').select('*', { count: 'exact', head: true }).eq('status', 'Cancelled');

    const [total, pending, completed, cancelled] = await Promise.all([totalQ, pendingQ, completedQ, cancelledQ]);

    for (const r of [total, pending, completed, cancelled]) {
      if (r.error) throw new HttpError(500, r.error.message);
    }

    res.json({
      total: total.count || 0,
      pending: pending.count || 0,
      completed: completed.count || 0,
      cancelled: cancelled.count || 0,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { getStats };

