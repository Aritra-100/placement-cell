import { useCallback, useEffect, useState } from 'react';
import { listAllBugs, updateBug } from './bugsApi';
import { BUG_CATEGORIES, BUG_NEXT, BUG_SEVERITY, BUG_STATUS, SEVERITY_COLORS, pretty } from './bugConstants';
import Pager from '../coordinator/Pager';
import { cardStyle, chipStyle } from '../jobs/jobHelpers';
import { formatDateTime } from '../common/format';

function BugCard({ bug, onSaved }) {
  const [status, setStatus] = useState(bug.status);
  const [severity, setSeverity] = useState(bug.severity);
  const [resolution, setResolution] = useState(bug.resolution || '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const save = async () => {
    setBusy(true);
    setError('');
    const body = {};
    if (status !== bug.status) body.status = status;
    if (severity !== bug.severity) body.severity = severity;
    if (resolution.trim() !== (bug.resolution || '')) body.resolution = resolution.trim();
    if (Object.keys(body).length === 0) {
      setBusy(false);
      return;
    }
    try {
      await updateBug(bug.id, body);
      onSaved();
    } catch (err) {
      setError(err.code === 'INVALID_TRANSITION' ? 'That status change is not allowed from the current status.' : err.message);
    } finally {
      setBusy(false);
    }
  };

  const options = [bug.status, ...BUG_NEXT[bug.status]];

  return (
    <div style={cardStyle}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
        <h4 style={{ margin: 0 }}>{bug.title}</h4>
        <strong style={{ color: SEVERITY_COLORS[bug.severity] }}>{pretty(bug.severity)}</strong>
      </div>
      <div style={{ fontSize: '0.85rem', opacity: 0.75, margin: '4px 0' }}>
        Reported by a {bug.reportedRole} on {formatDateTime(bug.createdAt)}
      </div>
      <span style={chipStyle}>{pretty(bug.category)}</span>
      <p style={{ whiteSpace: 'pre-wrap' }}>{bug.description}</p>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status">
          {options.map((s) => <option key={s} value={s}>{pretty(s)}</option>)}
        </select>
        <select value={severity} onChange={(e) => setSeverity(e.target.value)} aria-label="Severity">
          {BUG_SEVERITY.map((s) => <option key={s} value={s}>{pretty(s)}</option>)}
        </select>
      </div>
      <textarea
        rows={2} maxLength={2000} placeholder="Resolution note (shown to the reporter)"
        value={resolution} onChange={(e) => setResolution(e.target.value)}
        style={{ width: '100%', display: 'block', marginBottom: 8 }}
      />
      {error && <p role="alert" style={{ color: '#c0392b' }}>{error}</p>}
      <button type="button" disabled={busy} onClick={save}>{busy ? 'Saving...' : 'Save'}</button>
    </div>
  );
}

export default function BugsAdminPage() {
  const [filters, setFilters] = useState({ status: 'reported', severity: '', category: '' });
  const [page, setPage] = useState(1);
  const [state, setState] = useState({ loading: true, error: '', items: [], meta: null });

  const load = useCallback(() => {
    setState((s) => ({ ...s, loading: true, error: '' }));
    return listAllBugs({ page, limit: 10, ...filters })
      .then((res) => setState({ loading: false, error: '', items: res.data, meta: res.meta }))
      .catch((err) => setState({ loading: false, error: err.message, items: [], meta: null }));
  }, [page, filters]);

  useEffect(() => {
    load();
  }, [load]);

  const setFilter = (name, value) => {
    setFilters({ ...filters, [name]: value });
    setPage(1);
  };

  const select = (name, label, options) => (
    <select value={filters[name]} onChange={(e) => setFilter(name, e.target.value)} aria-label={label}>
      <option value="">{label}</option>
      {options.map((o) => <option key={o} value={o}>{pretty(o)}</option>)}
    </select>
  );

  const { loading, error, items, meta } = state;

  return (
    <div style={{ maxWidth: 800 }}>
      <h2>Bug reports</h2>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
        {select('status', 'Any status', BUG_STATUS)}
        {select('severity', 'Any severity', BUG_SEVERITY)}
        {select('category', 'Any category', BUG_CATEGORIES)}
      </div>

      {error && <p role="alert" style={{ color: '#c0392b' }}>{error}</p>}
      {loading && <p>Loading...</p>}
      {!loading && !error && items.length === 0 && <p>No bug reports here.</p>}
      {items.map((b) => <BugCard key={`${b.id}-${b.updatedAt}`} bug={b} onSaved={load} />)}
      <Pager meta={meta} page={page} setPage={setPage} />
    </div>
  );
}