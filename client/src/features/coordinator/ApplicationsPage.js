import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { STATUS_LABELS, statusBadgeStyle } from '../applications/applicationHelpers';
import { formatDateTime } from '../common/format';

export default function CoordinatorApplicationsPage() {
  const [limit, setLimit] = useState(25);
  const [state, setState] = useState({ loading: true, error: '', items: [] });

  useEffect(() => {
    let cancelled = false;
    setState((s) => ({ ...s, loading: true, error: '' }));
    api.get('/admin/recent-applications', { limit })
      .then((res) => !cancelled && setState({ loading: false, error: '', items: res.data }))
      .catch((err) => !cancelled && setState({ loading: false, error: err.message, items: [] }));
    return () => { cancelled = true; };
  }, [limit]);

  const { loading, error, items } = state;

  return (
    <div>
      <h2>Recent applications</h2>
      <label>
        Show{' '}
        <select value={limit} onChange={(e) => setLimit(Number(e.target.value))}>
          {[10, 25, 50].map((n) => <option key={n} value={n}>{n}</option>)}
        </select>{' '}
        latest
      </label>

      {error && <p role="alert" style={{ color: '#c0392b' }}>{error}</p>}
      {loading && <p>Loading...</p>}
      {!loading && !error && items.length === 0 && <p>No applications yet.</p>}

      {items.length > 0 && (
        <div style={{ overflowX: 'auto', marginTop: 12 }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', background: '#fff' }}>
            <thead>
              <tr style={{ background: '#dbeafe', textAlign: 'left' }}>
                {['Student', 'Job', 'Company', 'Status', 'Applied'].map((h) => <th key={h} style={{ padding: 8 }}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {items.map((a) => (
                <tr key={a.id} style={{ borderTop: '1px solid #bfdbfe' }}>
                  <td style={{ padding: 8 }}>{a.studentId?.name}<div style={{ fontSize: '0.8rem', opacity: 0.7 }}>{a.studentId?.email}</div></td>
                  <td style={{ padding: 8 }}>{a.jobId?.title || '-'}</td>
                  <td style={{ padding: 8 }}>{a.jobId?.companyId?.name || '-'}</td>
                  <td style={{ padding: 8 }}><span style={statusBadgeStyle(a.status)}>{STATUS_LABELS[a.status] || a.status}</span></td>
                  <td style={{ padding: 8, whiteSpace: 'nowrap' }}>{formatDateTime(a.appliedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}