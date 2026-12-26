import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listAllJobs, reviewJob } from './coordinatorApi';
import ReviewBox from './ReviewBox';
import Pager from './Pager';
import { JOB_TYPE_LABELS, cardStyle, companyName, formatDate, formatPay } from '../jobs/jobHelpers';

const COLORS = { pending: '#b45309', approved: '#15803d', rejected: '#c0392b', closed: '#6b7280' };

export default function JobsReviewPage() {
  const [status, setStatus] = useState('pending');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [state, setState] = useState({ loading: true, error: '', items: [], meta: null });

  const load = useCallback(() => {
    setState((s) => ({ ...s, loading: true, error: '' }));
    return listAllJobs({ page, limit: 10, status, search })
      .then((res) => setState({ loading: false, error: '', items: res.data, meta: res.meta }))
      .catch((err) => setState({ loading: false, error: err.message, items: [], meta: null }));
  }, [page, status, search]);

  useEffect(() => {
    load();
  }, [load]);

  const decide = async (job, newStatus, note) => {
    await reviewJob(job.id, newStatus, note);
    await load();
  };

  const { loading, error, items, meta } = state;

  return (
    <div style={{ maxWidth: 800 }}>
      <h2>Jobs</h2>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
          <option value="pending">Waiting for approval</option>
          <option value="approved">Live</option>
          <option value="rejected">Rejected</option>
          <option value="closed">Closed</option>
          <option value="">All</option>
        </select>
        <input type="search" placeholder="Search by title" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} style={{ flex: 1, minWidth: 200 }} />
      </div>

      {error && <p role="alert" style={{ color: '#c0392b' }}>{error}</p>}
      {loading && <p>Loading...</p>}
      {!loading && !error && items.length === 0 && <p>No jobs here.</p>}

      {items.map((job) => {
        const e = job.eligibility || {};
        return (
          <div key={job.id} style={cardStyle}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
              <h4 style={{ margin: 0 }}>{job.title}</h4>
              <strong style={{ color: COLORS[job.status] }}>{job.status}</strong>
            </div>
            <div style={{ opacity: 0.85 }}>{companyName(job)}{job.location ? ` - ${job.location}` : ''}</div>
            <div>{JOB_TYPE_LABELS[job.jobType]} | {formatPay(job)} | {job.openings} opening{job.openings === 1 ? '' : 's'} | Deadline {formatDate(job.deadline)}</div>
            <p style={{ whiteSpace: 'pre-wrap', margin: '8px 0' }}>{job.description}</p>
            {job.skills?.length > 0 && <div>Skills: {job.skills.join(', ')}</div>}
            {job.perks?.length > 0 && <div>Perks: {job.perks.join(', ')}</div>}
            {job.rounds?.length > 0 && <div>Selection process: {job.rounds.join(' > ')}</div>}
            <div>Work mode: {job.workMode || 'onsite'}{job.durationMonths ? ` | Duration: ${job.durationMonths} months` : ''}</div>
            <div style={{ fontSize: '0.9rem' }}>
              Departments: {e.departments?.length ? e.departments.join(', ') : 'All'} |
              Programs: {e.programs?.length ? e.programs.join(', ') : 'All'} |
              Batches: {e.batches?.length ? e.batches.join(', ') : 'All'} |
              Min CGPA: {e.minCgpa || 'None'} |
              Max backlogs: {e.maxActiveBacklogs ?? 'No limit'}
            </div>
            {job.status === 'rejected' && job.reviewNote && <p style={{ color: '#c0392b', marginBottom: 0 }}>Reason: {job.reviewNote}</p>}
            {job.status === 'pending' && <ReviewBox onDecide={(s, n) => decide(job, s, n)} />}
            {['approved', 'closed'].includes(job.status) && (
              <div style={{ marginTop: 10 }}>
                <Link to={`/coordinator/jobs/${job.id}/applicants`} role="button" className="btn-solid">View applicants</Link>
              </div>
            )}
          </div>
        );
      })}
      <Pager meta={meta} page={page} setPage={setPage} />
    </div>
  );
}