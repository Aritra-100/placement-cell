import { useEffect, useState } from 'react';
import { listOpenJobs } from './jobsApi';
import JobCard from './JobCard';
import { JOB_TYPE_LABELS, WORK_MODE_LABELS } from './jobHelpers';

function RadioGroup({ title, name, value, onChange, options }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ fontWeight: 700, marginBottom: 6 }}>{title}</div>
      {[['', 'All'], ...Object.entries(options)].map(([v, label]) => (
        <label key={v || 'all'} style={{ display: 'block', cursor: 'pointer' }}>
          <input type="radio" name={name} checked={value === v} onChange={() => onChange(v)} /> {label}
        </label>
      ))}
    </div>
  );
}

export default function JobsListPage() {
  const [search, setSearch] = useState('');
  const [jobType, setJobType] = useState('');
  const [workMode, setWorkMode] = useState('');
  const [page, setPage] = useState(1);
  const [state, setState] = useState({ loading: true, error: '', jobs: [], meta: null });

  const [debounced, setDebounced] = useState('');
  useEffect(() => {
    const t = setTimeout(() => setDebounced(search.trim()), 400);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    setPage(1);
  }, [debounced, jobType, workMode]);

  useEffect(() => {
    let cancelled = false;
    setState((s) => ({ ...s, loading: true, error: '' }));
    listOpenJobs({ page, limit: 10, search: debounced, jobType, workMode })
      .then((res) => !cancelled && setState({ loading: false, error: '', jobs: res.data, meta: res.meta }))
      .catch((err) => !cancelled && setState({ loading: false, error: err.message, jobs: [], meta: null }));
    return () => { cancelled = true; };
  }, [page, debounced, jobType, workMode]);

  const { loading, error, jobs, meta } = state;

  return (
    <div>
      <h2>Jobs and internships</h2>

      <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', alignItems: 'flex-start' }}>
        
        <aside style={{ width: 220, flexShrink: 0, background: '#fff', border: '1px solid #bfdbfe', borderRadius: 10, padding: 16 }}>
          <input
            type="search"
            placeholder="Search by title"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: '100%', marginBottom: 16 }}
          />
          <RadioGroup title="Opportunity type" name="jobType" value={jobType} onChange={setJobType} options={JOB_TYPE_LABELS} />
          <RadioGroup title="Work mode" name="workMode" value={workMode} onChange={setWorkMode} options={WORK_MODE_LABELS} />
        </aside>

        <section style={{ flex: 1, minWidth: 280 }}>
          {meta && <p style={{ marginTop: 0 }}>{meta.total} opportunit{meta.total === 1 ? 'y' : 'ies'} found</p>}
          {error && <p role="alert" style={{ color: '#c0392b' }}>{error}</p>}
          {loading && <p>Loading...</p>}
          {!loading && !error && jobs.length === 0 && <p>No open jobs match your filters right now.</p>}

          {jobs.map((job) => <JobCard key={job.id} job={job} />)}

          {meta && meta.totalPages > 1 && (
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
              <span>Page {meta.page} of {meta.totalPages}</span>
              <button type="button" disabled={!meta.hasNext} onClick={() => setPage(page + 1)}>Next</button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}