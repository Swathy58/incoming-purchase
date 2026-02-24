const { supabase } = require('../db/supabase');
const { HttpError } = require('../utils/httpError');

async function listParts(req, res, next) {
  try {
    const search = (req.query.search || '').toString().trim();
    let q = supabase.from('parts').select('*').order('created_at', { ascending: false });
    if (search) {
      const s = search.replace(/%/g, '');
      q = q.or(`part_number.ilike.%${s}%,description.ilike.%${s}%`);
    }
    const { data, error } = await q;
    if (error) throw new HttpError(500, error.message);
    res.json(data || []);
  } catch (err) {
    next(err);
  }
}

async function getPart(req, res, next) {
  try {
    const id = req.params.id;
    const { data, error } = await supabase.from('parts').select('*').eq('id', id).maybeSingle();
    if (error) throw new HttpError(500, error.message);
    if (!data) throw new HttpError(404, 'Part not found');
    res.json(data);
  } catch (err) {
    next(err);
  }
}

module.exports = { listParts, getPart };

