import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { cancelInterview, listInterviews, recordOutcome } from './interviewsApi';
import { useAuth } from '../auth/AuthContext';
import Pager from '../coordinator/Pager';
import { cardStyle, chipStyle } from '../jobs/jobHelpers';
import { formatDateTime } from '../common/format';

const STATUS_COLORS = { scheduled: '#1d4ed8', completed: '#15803d', cancelled: '#6b7280' };

function OutcomeForm({ interview, onDone }) {
  const [result, setResult] = useState('selected');
  const [feedback, setFeedback] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await recordOutcome(interview.id, result, feedback);
      onDone();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} style={{ marginTop: 10, borderTop: '1px solid #bfdbfe', paddingTop: 10 }}>
      <div style={{ fontWeight: 600, marginBottom: 6 }}>Record the result</div>
      <select value={result} onChange={(e) => setResult(e.target.value)} style={{ marginBottom: 8 }}>
        <option value="selected">Selected</option>
        <option value="rejected">Rejected</option>
      </select>
      <textarea
        rows={2} maxLength={2000} placeholder="Feedback (only staff can see this)"
        value={feedback} onChange={(e) => setFeedback(e.target.value)}
        style={{ width: '100%', display: 'block', marginBottom: 8 }}
      />
      {error && <p role="alert" style={{ color: '#c0392b' }}>{error}</p>}
      <button type="submit" disabled={busy}>{busy ? 'Saving...' : 'Save result'}</button>
    </form>
  );
}

export default function InterviewsPage() {
  const { user } = useAuth();
  const canManage = user.role === 'recruiter' || user.role === 'coordinator';

  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [state, setState] = useState({ loading: true, error: '', items: [], meta: null });
  const [openOutcome, setOpenOutcome] = useState(null);
  const [actionError, setActionError] = useState('');

  const load = useCallback(() => {
    setState((s) => ({ ...s, loading: true, error: '' }));
    return listInterviews({ page, limit: 10, status })
      .then((res) => setState({ loading: false, error: '', items: res.data, meta: res.meta }))
      .catch((err) => setState({ loading: false, error: err.message, items: [], meta: null }));
  }, [page, status]);

  useEffect(() => {
    load();
  }, [load]);

  const onCancel = async (i) => {
    if (!window.confirm('Cancel this interview? The student will be notified.')) return;
    setActionError('');
    try {
      await cancelInterview(i.id);
      await load();
    } catch (err) {
      setActionError(err.message);
    }
  };

  const { loading, error, items, meta } = state;

  return (
    <div style={{ maxWidth: 800 }}>
      <h2>Interviews</h2>
      <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} style={{ marginBottom: 16 }}>
        <option value="">All</option>
        <option value="scheduled">Scheduled</option>
        <option value="completed">Completed</option>
        <option value="cancelled">Cancelled</option>
      </select>

      {error && <p role="alert" style={{ color: '#c0392b' }}>{error}</p>}
      {actionError && <p role="alert" style={{ color: '#c0392b' }}>{actionError}</p>}
      {loading && <p>Loading...</p>}
      {!loading && !error && items.length === 0 && (
        <p>No interviews yet.{canManage ? ' Shortlist a candidate on the Applicants page, then schedule one.' : ''}</p>
      )}

      {items.map((i) => (
        <div key={i.id} style={cardStyle}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
            <h4 style={{ margin: 0 }}>{i.jobId?.title || 'Interview'}</h4>
            <strong style={{ color: STATUS_COLORS[i.status] }}>{i.status}</strong>
          </div>
          {user.role !== 'student' && <div style={{ opacity: 0.85 }}>{i.studentId?.name} ({i.studentId?.email})</div>}
          <div style={{ margin: '6px 0' }}>
            <span style={chipStyle}>Round {i.round}</span>
            <span style={chipStyle}>{i.mode}</span>
            <span style={chipStyle}>{i.durationMin} min</span>
            {i.status === 'completed' && <span style={chipStyle}>Result: {i.result}</span>}
          </div>
          <div style={{ fontWeight: 600 }}>{formatDateTime(i.scheduledAt)}</div>
          {i.meetingLink && <div>Link: <a href={i.meetingLink} target="_blank" rel="noreferrer">{i.meetingLink}</a></div>}
          {i.location && <div>Venue: {i.location}</div>}
          {canManage && i.feedback && <p style={{ marginBottom: 0 }}>Feedback: {i.feedback}</p>}

          {canManage && i.status === 'scheduled' && (
            <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
              <Link to={`/interviews/${i.id}/edit`} role="button" className="btn-solid">Reschedule</Link>
              <button type="button" onClick={() => setOpenOutcome(openOutcome === i.id ? null : i.id)}>Record result</button>
              <button type="button" onClick={() => onCancel(i)}>Cancel</button>
            </div>
          )}
          {openOutcome === i.id && <OutcomeForm interview={i} onDone={() => { setOpenOutcome(null); load(); }} />}
        </div>
      ))}
      <Pager meta={meta} page={page} setPage={setPage} />
    </div>
  );
}