import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { archiveAnnouncement, listAnnouncements } from './announcementsApi';
import { useAuth } from '../auth/AuthContext';
import Pager from '../coordinator/Pager';
import { cardStyle, chipStyle, softChipStyle } from '../jobs/jobHelpers';
import { formatDateTime } from '../common/format';

export const CATEGORIES = ['placement', 'job', 'event', 'general', 'important'];
const label = (s) => s.charAt(0).toUpperCase() + s.slice(1);

export default function AnnouncementsPage() {
  const { user } = useAuth();
  const isCoordinator = user.role === 'coordinator';
  const isStaff = isCoordinator || user.role === 'dev';

  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('active');
  const [page, setPage] = useState(1);
  const [state, setState] = useState({ loading: true, error: '', items: [], meta: null });
  const [actionError, setActionError] = useState('');

  const load = useCallback(() => {
    setState((s) => ({ ...s, loading: true, error: '' }));
    return listAnnouncements({ page, limit: 10, category, status: isStaff ? status : undefined })
      .then((res) => setState({ loading: false, error: '', items: res.data, meta: res.meta }))
      .catch((err) => setState({ loading: false, error: err.message, items: [], meta: null }));
  }, [page, category, status, isStaff]);

  useEffect(() => {
    load();
  }, [load]);

  const onArchive = async (a) => {
    if (!window.confirm('Archive this announcement? It will disappear for students and recruiters.')) return;
    setActionError('');
    try {
      await archiveAnnouncement(a.id);
      await load();
    } catch (err) {
      setActionError(err.message);
    }
  };

  const { loading, error, items, meta } = state;

  return (
    <div style={{ maxWidth: 800 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
        <h2 style={{ margin: 0 }}>Announcements</h2>
        {isCoordinator && <Link to="/coordinator/announcements/new" role="button" className="btn-solid">New announcement</Link>}
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', margin: '16px 0' }}>
        <select value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }}>
          <option value="">All categories</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{label(c)}</option>)}
        </select>
        {isStaff && (
          <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
            <option value="active">Active</option>
            <option value="expired">Expired</option>
            <option value="archived">Archived</option>
          </select>
        )}
      </div>

      {error && <p role="alert" style={{ color: '#c0392b' }}>{error}</p>}
      {actionError && <p role="alert" style={{ color: '#c0392b' }}>{actionError}</p>}
      {loading && <p>Loading...</p>}
      {!loading && !error && items.length === 0 && <p>No announcements.</p>}

      {items.map((a) => (
        <div key={a.id} style={{ ...cardStyle, borderLeft: a.category === 'important' ? '5px solid #dc2626' : '1px solid #bfdbfe' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
            <h4 style={{ margin: 0 }}>{a.title}</h4>
            <span style={chipStyle}>{label(a.category)}</span>
          </div>
          <div style={{ fontSize: '0.85rem', opacity: 0.75, marginBottom: 8 }}>
            {formatDateTime(a.publishedAt)}{a.publishedBy?.name ? ` by ${a.publishedBy.name}` : ''}
            {a.expiresAt ? ` | Expires ${formatDateTime(a.expiresAt)}` : ''}
          </div>
          <p style={{ whiteSpace: 'pre-wrap', margin: '0 0 8px' }}>{a.body}</p>
          {isStaff && (
            <div>
              <span style={softChipStyle}>For: {a.audience}</span>
              {a.departments?.length > 0 && <span style={softChipStyle}>{a.departments.join(', ')}</span>}
              {a.programs?.length > 0 && <span style={softChipStyle}>{a.programs.join(', ')}</span>}
              {a.batches?.length > 0 && <span style={softChipStyle}>Batch {a.batches.join(', ')}</span>}
            </div>
          )}
          {isCoordinator && !a.isArchived && (
            <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
              <Link to={`/coordinator/announcements/${a.id}/edit`} role="button" className="btn-solid">Edit</Link>
              <button type="button" onClick={() => onArchive(a)}>Archive</button>
            </div>
          )}
        </div>
      ))}
      <Pager meta={meta} page={page} setPage={setPage} />
    </div>
  );
}