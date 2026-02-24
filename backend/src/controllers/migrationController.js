const multer = require('multer');
const XLSX = require('xlsx');
const { supabase } = require('../db/supabase');
const { HttpError } = require('../utils/httpError');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
});

function normKey(k) {
  return String(k || '')
    .trim()
    .toLowerCase()
    .replace(/[\s_-]+/g, '');
}

function pick(row, keys) {
  const normalized = {};
  for (const [k, v] of Object.entries(row || {})) normalized[normKey(k)] = v;
  for (const k of keys) {
    const v = normalized[normKey(k)];
    if (v !== undefined && v !== null && String(v).trim() !== '') return v;
  }
  return null;
}

function chunk(arr, size) {
  const out = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

async function migratePartsFromExcel(req, res, next) {
  try {
    if (!req.file) throw new HttpError(400, 'Select an Excel file');

    const workbook = XLSX.read(req.file.buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames?.[0];
    if (!sheetName) throw new HttpError(400, 'No sheets found in Excel');

    const sheet = workbook.Sheets[sheetName];
    const rows = XLSX.utils.sheet_to_json(sheet, { defval: '' });
    if (!rows.length) throw new HttpError(400, 'Excel sheet is empty');

    const fileSeen = new Set();
    const toInsert = [];
    const errors = [];

    rows.forEach((r, idx) => {
      const line = idx + 2; // header row is 1
      const partNumber = pick(r, ['Part Number', 'Part No', 'PartNumber', 'part_number']);
      const description = pick(r, ['Part Name', 'Part Description', 'Description', 'part_name', 'part_description']);
      const uom = pick(r, ['UOM', 'Unit', 'uom']);
      const location = pick(r, ['Location', 'Bin', 'Rack', 'location']);

      const pn = String(partNumber || '').trim();
      if (!pn) {
        errors.push(`Row ${line}: Part Number is required`);
        return;
      }

      const key = pn.toUpperCase();
      if (fileSeen.has(key)) return; // duplicate inside file -> skip
      fileSeen.add(key);

      toInsert.push({
        part_number: pn,
        description: description != null ? String(description).trim() : null,
        uom: uom != null ? String(uom).trim() : null,
        location: location != null ? String(location).trim() : null,
      });
    });

    if (errors.length) {
      throw new HttpError(400, `Migration validation failed: ${errors.slice(0, 15).join(' | ')}${errors.length > 15 ? ' | ...' : ''}`);
    }

    if (!toInsert.length) {
      return res.json({
        totalProcessed: rows.length,
        inserted: 0,
        skippedDuplicate: rows.length,
        errors: [],
      });
    }

    // Check existing part_numbers in DB and skip duplicates
    const partNumbers = toInsert.map((p) => p.part_number);
    const existingSet = new Set();
    for (const c of chunk(partNumbers, 500)) {
      const { data, error } = await supabase.from('parts').select('part_number').in('part_number', c);
      if (error) throw new HttpError(500, error.message);
      for (const p of data || []) existingSet.add(String(p.part_number).toUpperCase());
    }

    const finalInsert = toInsert.filter((p) => !existingSet.has(String(p.part_number).toUpperCase()));
    const skippedDuplicate = toInsert.length - finalInsert.length;

    if (finalInsert.length) {
      const { error: insErr } = await supabase.from('parts').insert(finalInsert);
      if (insErr) throw new HttpError(400, insErr.message);
    }

    res.json({
      totalProcessed: rows.length,
      inserted: finalInsert.length,
      skippedDuplicate,
      errors: [],
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { upload, migratePartsFromExcel };

