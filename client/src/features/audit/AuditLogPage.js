import { useEffect, useState } from 'react';
import { listAudit, verifyAudit } from './auditApi';
import Pager from '../coordinator/Pager';
import { formatDateTime } from '../common/format';

export default function AuditLogPage() {
  const [filters, setFilters] = useState({ action: '', entityType: '', from: '', to: '' });
  const [page, setPage] = useState(1);
  const [state, setState] = useState({ loading: true, error: '', items: [], meta: null });
  const [check, setCheck] = useState(null);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setState((s) => ({ ...s, loading: true, error: '' }));
    listAudit({ page, limit: 20, ...filters })
      .then((res) => !cancelled && setState({ loading: false, error: '', items: res.data, meta: res.meta }))
      .catch((err) => !cancelled && setState({ loading: false, error: err.message, items: [], meta: null }));
    return () => { cancelled = true; };
  }, [page, filters]);

  const setFilter = (name, value) => {
    setFilters({ ...filters, [name]: value });
    setPage(1);
  };

  const onVerify = async () => {
    setChecking(true);
    setCheck(null);
    try {
      setCheck(await verifyAudit());
    } catch (err) {
      setCheck({ error: err.message });
    } finally {
      setChecking(false);
    }
  };

  const { loading, error, items, meta } = state;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
        <h2 style={{ margin: 0 }}>Audit log</h2>
        <button type="button" onClick={onVerify} disabled={checking}>{checking ? 'Checking...' : 'Verify log integrity'}</button>
      </div>

      {check && (
        <p role="status" style={{ fontWeight: 600, color: check.error || check.valid === false ? '#c0392b' : '#15803d' }}>
          {check.error
            ? check.error
            : check.valid
              ? `The log is intact (${check.checked} entries checked).`
              : `The log was changed: entry ${check.brokenAtSeq} fails the check${check.reason ? ` (${check.reason})` : ''}.`}
        </p>
      )}

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', margin: '16px 0' }}>
        <input placeholder="Action (e.g. job.approved)" value={filters.action} onChange={(e) => setFilter('action', e.target.value)} />
        <select value={filters.entityType} onChange={(e) => setFilter('entityType', e.target.value)}>
          <option value="">Any record type</option>
          {['Company', 'Job', 'Application', 'Interview', 'StudentProfile', 'User'].map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        <label>From <input type="date" value={filters.from} onChange={(e) => setFilter('from', e.target.value)} /></label>
        <label>To <input type="date" value={filters.to} onChange={(e) => setFilter('to', e.target.value)} /></label>
      </div>

      {error && <p role="alert" style={{ color: '#c0392b' }}>{error}</p>}
      {loading && <p>Loading...</p>}
      {!loading && !error && items.length === 0 && <p>No log entries match.</p>}

      {items.length > 0 && (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', background: '#fff' }}>
            <thead>
              <tr style={{ background: '#dbeafe', textAlign: 'left' }}>
                {['#', 'When', 'Who', 'Action', 'Details'].map((h) => <th key={h} style={{ padding: 8 }}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {items.map((e) => (
                <tr key={e.id || e.seq} style={{ borderTop: '1px solid #bfdbfe' }}>
                  <td style={{ padding: 8 }}>{e.seq}</td>
                  <td style={{ padding: 8, whiteSpace: 'nowrap' }}>{formatDateTime(e.createdAt)}</td>
                  <td style={{ padding: 8 }}>{e.actorRole || '-'}</td>
                  <td style={{ padding: 8 }}><code>{e.action}</code></td>
                  <td style={{ padding: 8 }}>{e.summary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pager meta={meta} page={page} setPage={setPage} />
    </div>
  );
}