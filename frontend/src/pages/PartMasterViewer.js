import React, { useState, useEffect } from 'react';
import { partApi, migrationApi } from '../api/services';

function PartMasterViewer() {
  const [parts, setParts] = useState([]);
  const [search, setSearch] = useState('');
  const [file, setFile] = useState(null);
  const [migrating, setMigrating] = useState(false);
  const [migrationResult, setMigrationResult] = useState(null);
  const [error, setError] = useState('');

  const loadParts = async () => {
    try {
      const res = await partApi.list(search || undefined);
      setParts(res.data);
    } catch (e) {
      setError(e.message);
    }
  };

  useEffect(() => {
    loadParts();
  }, [search]);

  const handleMigrate = async (e) => {
    e.preventDefault();
    if (!file) { setError('Select an Excel file'); return; }
    setError('');
    setMigrationResult(null);
    setMigrating(true);
    try {
      const res = await migrationApi.migrateParts(file);
      setMigrationResult(res.data);
      loadParts();
    } catch (e) {
      setError(e.message);
    } finally {
      setMigrating(false);
    }
  };

  return (
    <div>
      <h1>Part Manager</h1>
      {error && <div className="alert alert-error">{error}</div>}

      <div className="card">
        <h2>Migrate from Excel</h2>
        <p>Upload Inventory Master Excel (.xlsx) to migrate part data. Expected columns: Part Number, Description/Part Name, UOM, Location.</p>
        <form onSubmit={handleMigrate} style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <input type="file" accept=".xlsx,.xls" onChange={(e) => setFile(e.target.files?.[0] || null)} />
          <button type="submit" className="btn btn-primary" disabled={migrating || !file}>
            {migrating ? 'Migrating...' : 'Migrate'}
          </button>
        </form>
        {migrationResult && (
          <div className="alert alert-success" style={{ marginTop: '1rem' }}>
            Processed: {migrationResult.totalProcessed} | Inserted: {migrationResult.inserted} | Skipped (duplicate): {migrationResult.skippedDuplicate}
            {migrationResult.errors?.length > 0 && (
              <div style={{ marginTop: '0.5rem', fontSize: '0.9rem' }}>Errors: {migrationResult.errors.join(', ')}</div>
            )}
          </div>
        )}
      </div>

      <div className="card">
        <h2>Part Master Data</h2>
        <div className="form-group">
          <input placeholder="Search by part number or name..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ maxWidth: 300 }} />
        </div>
        <table>
          <thead>
            <tr>
              <th>Part Number</th>
              <th>Description</th>
              <th>UOM</th>
              <th>Location</th>
            </tr>
          </thead>
          <tbody>
            {parts.map(p => (
              <tr key={p.id}>
                <td>{p.part_number}</td>
                <td>{p.description || '-'}</td>
                <td>{p.uom || 'PCS'}</td>
                <td>{p.location || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default PartMasterViewer;
