import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listMyApplications, withdrawApplication } from './applicationsApi';
import { STATUS_LABELS, WITHDRAWABLE, statusBadgeStyle } from './applicationHelpers';
import { JOB_TYPE_LABELS, cardStyle, companyName, formatDate } from '../jobs/jobHelpers';

export default function MyApplicationsPage() {
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [state, setState] = useState({ loading: true, error: '', items: [], meta: null });
  const [busyId, setBusyId] = useState(null);
  const [actionError, setActionError] = useState('');

  const load = useCallback(() => {
    setState((s) => ({ ...s, loading: true, error: '' }));
    return listMyApplications({ page, limit: 10, status })
      .then((res) => setState({ loading: false, error: '', items: res.data, meta: res.meta }))
      .catch((err) => setState({ loading: false, error: err.message, items: [], meta: null }));
  }, [page, status]);

  useEffect(() => {
    load();
  }, [load]);

  const onWithdraw = async (app) => {
    if (!window.confirm('Withdraw this application? This cannot be undone.')) return;
    setActionError('');
    setBusyId(app.id);
    try {
      await withdrawApplication(app.id);
      await load();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const { loading, error, items, meta } = state;

  return (
    <div>
      <h2>My applications</h2>

      <select
        value={status}
        onChange={(e) => { setStatus(e.target.value); setPage(1); }}
        style={{ marginBottom: 16 }}
      >
        <option value="">All statuses</option>
        {Object.entries(STATUS_LABELS).map(([value, label]) => (
          <option key={value} value={value}>{label}</option>
        ))}
      </select>

      {error && <p role="alert" style={{ color: '#c0392b' }}>{error}</p>}
      {actionError && <p role="alert" style={{ color: '#c0392b' }}>{actionError}</p>}
      {loading && <p>Loading...</p>}
      {!loading && !error && items.length === 0 && (
        <p>No applications yet. <Link to="/student/jobs">Browse open jobs</Link></p>
      )}

      {items.map((app) => {
        const job = app.jobId; // populated by the server
        return (
          <div key={app.id} style={cardStyle}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
              <h4 style={{ margin: 0 }}>
                {job ? <Link to={`/student/jobs/${job.id || job._id}`}>{job.title}</Link> : 'Job no longer available'}
              </h4>
              <span style={statusBadgeStyle(app.status)}>{STATUS_LABELS[app.status] || app.status}</span>
            </div>
            {job && (
              <div style={{ opacity: 0.8 }}>
                {companyName(job)} | {JOB_TYPE_LABELS[job.jobType]}
              </div>
            )}
            <div style={{ fontSize: '0.9rem', marginTop: 6, opacity: 0.8 }}>Applied on {formatDate(app.appliedAt || app.createdAt)}</div>
            {WITHDRAWABLE.includes(app.status) && (
              <button type="button" style={{ marginTop: 8 }} disabled={busyId === app.id} onClick={() => onWithdraw(app)}>
                {busyId === app.id ? 'Withdrawing...' : 'Withdraw'}
              </button>
            )}
          </div>
        );
      })}

      {meta && meta.totalPages > 1 && (
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
          <span>Page {meta.page} of {meta.totalPages}</span>
          <button type="button" disabled={!meta.hasNext} onClick={() => setPage(page + 1)}>Next</button>
        </div>
      )}
    </div>
  );
}