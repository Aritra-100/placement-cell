import { use, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { listOpenJobs } from "./jobsApi";
import { JOB_TYPE_LABELS, cardStyle, companyName, daysLeft, formatDate, formatPay } from "./jobHelpers";

export default function JobsListPage() {
    const [search, setSearch] = useState('');
    const [jobType, setJobType] = useState('');
    const [page, setPage] = useState(1);
    const [state, setState] = useState({ loading: true, error: '', jobs: [], meta: null });

    const [debounced, setDebounced] = useState('');
    useEffect(() => {
        const t = setTimeout(() => setDebounced(search.trim()), 400);
        return () => clearTimeout(t);
    }, [search]);

    useEffect(() => {
        setPage(1);
    }, [debounced, jobType]);

    useEffect(() => {
        let cancelled = false;
        setState((s) => ({ ...s, loading: true, error: '' }));
        listOpenJobs({ page, limit: 10, search: debounced, jobType }).then((res) => !cancelled && setState({ loading: false, error: '', jobs: res.data, meta: res.meta }))
            .catch((err) =>
                !cancelled && setState({ loading: false, error: err.message, jobs: [], meta: null }));
        return () => { cancelled = true; };
    }, [page, debounced, jobType]);

    const { loading, error, jobs, meta } = state;

    return (
    <div>
      <h2>Open jobs</h2>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
        <input
          type="search"
          placeholder="Search by job title"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ flex: 1, minWidth: 200 }}
        />
        <select value={jobType} onChange={(e) => setJobType(e.target.value)}>
          <option value="">All types</option>
          {Object.entries(JOB_TYPE_LABELS).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </div>

      {error && <p role="alert" style={{ color: '#c0392b' }}>{error}</p>}
      {loading && <p>Loading...</p>}
      {!loading && !error && jobs.length === 0 && <p>No open jobs match your search right now.</p>}

      {jobs.map((job) => (
        <div key={job.id} style={cardStyle}>
          <h4 style={{ margin: 0 }}>
            <Link to={`/student/jobs/${job.id}`}>{job.title}</Link>
          </h4>
          <div style={{ opacity: 0.8 }}>{companyName(job)}{job.location ? ` - ${job.location}` : ''}</div>
          <div style={{ marginTop: 8 }}>
            {JOB_TYPE_LABELS[job.jobType]} | {formatPay(job)} | {job.openings} opening{job.openings === 1 ? '' : 's'}
          </div>
          <div style={{ marginTop: 4, fontSize: '0.9rem', opacity: 0.8 }}>
            Apply by {formatDate(job.deadline)} ({daysLeft(job.deadline)} day{daysLeft(job.deadline) === 1 ? '' : 's'} left)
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