import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { listApplicants, setApplicationStatus } from './recruitersApi';
import { STATUS_LABELS, statusBadgeStyle } from '../applications/applicationHelpers';
import { cardStyle, formatDate } from '../jobs/jobHelpers';
import { useAuth } from '../auth/AuthContext';

// what a recruiter may do next
const NEXT = {
  applied: ['under_review', 'shortlisted', 'rejected'],
  under_review: ['shortlisted', 'rejected'],
  shortlisted: ['selected', 'rejected'],
  rejected: [],
  selected: [],
  withdrawn: [],
};
const ACTION_LABELS = {
  under_review: 'Mark under review',
  shortlisted: 'Shortlist',
  selected: 'Select',
  rejected: 'Reject',
};

export default function ApplicantsPage() {
  const { id: jobId } = useParams();
  const { user } = useAuth();
  const backTo = user.role === 'coordinator' ? '/coordinator/jobs' : '/recruiter/jobs';
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [state, setState] = useState({ loading: true, error: '', items: [], meta: null });
  const [busyId, setBusyId] = useState(null);
  const [actionError, setActionError] = useState('');

  const load = useCallback(() => {
    setState((s) => ({ ...s, loading: true, error: '' }));
    return listApplicants(jobId, { page, limit: 10, status })
      .then((res) => setState({ loading: false, error: '', items: res.data, meta: res.meta }))
      .catch((err) => setState({ loading: false, error: err.message, items: [], meta: null }));
  }, [jobId, page, status]);

  useEffect(() => {
    load();
  }, [load]);

  const change = async (app, next) => {
    if (next === 'rejected' && !window.confirm(`Reject ${app.student?.name}?`)) return;
    setActionError('');
    setBusyId(app.id);
    try {
      await setApplicationStatus(app.id, next);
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
      <Link to={backTo}>&larr; Back to jobs</Link>
      <h2 style={{ marginTop: 12 }}>Applicants</h2>

      <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} style={{ marginBottom: 16 }}>
        <option value="">All statuses</option>
        {Object.entries(STATUS_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>

      {error && <p role="alert" style={{ color: '#c0392b' }}>{error}</p>}
      {actionError && <p role="alert" style={{ color: '#c0392b' }}>{actionError}</p>}
      {loading && <p>Loading...</p>}
      {!loading && !error && items.length === 0 && <p>No applicants yet.</p>}

      {items.map((app) => {
        const s = app.student || {};
        return (
          <div key={app.id} style={cardStyle}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
              <h4 style={{ margin: 0 }}>{s.name}</h4>
              <span style={statusBadgeStyle(app.status)}>{STATUS_LABELS[app.status]}</span>
            </div>
            <div style={{ opacity: 0.8 }}>{s.email}</div>
            <div style={{ marginTop: 6 }}>
              {[s.rollNo, s.department, s.program, s.batch].filter(Boolean).join(' | ')}
              {s.cgpa != null ? ` | CGPA ${s.cgpa}` : ''}
              {s.backlogs != null ? ` | Backlogs ${s.backlogs}` : ''}
            </div>
            {s.skills?.length > 0 && <div style={{ marginTop: 4 }}>Skills: {s.skills.join(', ')}</div>}
            {app.coverLetter && <p style={{ whiteSpace: 'pre-wrap', marginTop: 8 }}>{app.coverLetter}</p>}
            <div style={{ fontSize: '0.85rem', opacity: 0.75 }}>Applied on {formatDate(app.appliedAt || app.createdAt)}</div>

            {NEXT[app.status]?.length > 0 && (
              <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
                {app.status === 'shortlisted' && (
                  <Link to={`/interviews/new?applicationId=${app.id}`} role="button" className="btn-solid">Schedule interview</Link>
                )}
                {NEXT[app.status].map((next) => (
                  <button key={next} type="button" disabled={busyId === app.id} onClick={() => change(app, next)}>
                    {ACTION_LABELS[next]}
                  </button>
                ))}
              </div>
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