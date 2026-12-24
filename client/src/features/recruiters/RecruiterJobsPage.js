import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { closeJob, getMyRecruiterProfile, listMyJobs } from './recruitersApi';
import { CompanyStatusNote } from './RecruiterProfilePage';
import { JOB_TYPE_LABELS, cardStyle, formatDate } from '../jobs/jobHelpers';

const JOB_STATUS_LABELS = { pending: 'Waiting for approval', approved: 'Live', rejected: 'Rejected', closed: 'Closed' };
const JOB_STATUS_COLORS = { pending: '#b45309', approved: '#15803d', rejected: '#c0392b', closed: '#6b7280' };

export default function RecruiterJobsPage() {
  const [profile, setProfile] = useState(undefined);
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [state, setState] = useState({ loading: false, error: '', jobs: [], meta: null });
  const [actionError, setActionError] = useState('');
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    getMyRecruiterProfile().then(setProfile).catch(() => setProfile(null));
  }, []);

  const approved = profile?.company?.status === 'approved';

  const load = useCallback(() => {
    setState((s) => ({ ...s, loading: true, error: '' }));
    return listMyJobs({ page, limit: 10, status })
      .then((res) => setState({ loading: false, error: '', jobs: res.data, meta: res.meta }))
      .catch((err) => setState({ loading: false, error: err.message, jobs: [], meta: null }));
  }, [page, status]);

  useEffect(() => {
    if (approved) load();
  }, [approved, load]);

  const onClose = async (job) => {
    if (!window.confirm('Close this job? Students will no longer be able to apply.')) return;
    setActionError('');
    setBusyId(job.id);
    try {
      await closeJob(job.id);
      await load();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  if (profile === undefined) return <p>Loading...</p>;
  if (!profile) {
    return <p>Set up your company first. <Link to="/recruiter/profile">Go to company profile</Link></p>;
  }
  if (!approved) {
    return (
      <div>
        <h2>My jobs</h2>
        <CompanyStatusNote company={profile.company} />
      </div>
    );
  }

  const { loading, error, jobs, meta } = state;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
        <h2 style={{ margin: 0 }}>My jobs</h2>
        <Link to="/recruiter/jobs/new" role="button" className="btn-solid">Post a job</Link>
      </div>

      <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} style={{ margin: '16px 0' }}>
        <option value="">All</option>
        {Object.entries(JOB_STATUS_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>

      {error && <p role="alert" style={{ color: '#c0392b' }}>{error}</p>}
      {actionError && <p role="alert" style={{ color: '#c0392b' }}>{actionError}</p>}
      {loading && <p>Loading...</p>}
      {!loading && !error && jobs.length === 0 && <p>No jobs yet.</p>}

      {jobs.map((job) => (
        <div key={job.id} style={cardStyle}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
            <h4 style={{ margin: 0 }}>{job.title}</h4>
            <strong style={{ color: JOB_STATUS_COLORS[job.status] }}>{JOB_STATUS_LABELS[job.status]}</strong>
          </div>
          <div style={{ opacity: 0.8 }}>{JOB_TYPE_LABELS[job.jobType]} | Deadline {formatDate(job.deadline)} | {job.applicantsCount ?? 0} applicant{job.applicantsCount === 1 ? '' : 's'}</div>
          {job.status === 'rejected' && job.reviewNote && (
            <p style={{ color: '#c0392b', marginBottom: 0 }}>Reason: {job.reviewNote}. Edit the job to submit it again.</p>
          )}
          <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
            {['pending', 'rejected'].includes(job.status) && (
              <Link to={`/recruiter/jobs/${job.id}/edit`} role="button" className="btn-solid">Edit</Link>
            )}
            {['approved', 'closed'].includes(job.status) && (
              <Link to={`/recruiter/jobs/${job.id}/applicants`} role="button" className="btn-solid">Applicants</Link>
            )}
            {job.status === 'approved' && (
              <button type="button" disabled={busyId === job.id} onClick={() => onClose(job)}>
                {busyId === job.id ? 'Closing...' : 'Close job'}
              </button>
            )}
          </div>
        </div>
      ))}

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