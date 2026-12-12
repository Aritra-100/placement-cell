import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { createJob, updateJob } from './recruitersApi';
import { getJob } from '../jobs/jobsApi';
import { JOB_TYPE_LABELS } from '../jobs/jobHelpers';
import { DEPARTMENTS, PROGRAMS } from '../students/studentConstants';
import { errorStyle, readFormError } from '../auth/formHelpers';

const EMPTY = {
  title: '', description: '', location: '', jobType: 'full_time',
  ctcLpa: '', stipendMonthly: '', openings: '1', deadline: '',
  departments: [], programs: [], batches: '', minCgpa: '', maxBacklogs: '',
};

// <input type="datetime-local"> wants "YYYY-MM-DDTHH:mm" in local time
function toLocalInput(value) {
  const d = new Date(value);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function JobFormPage() {
  const { id } = useParams(); // present when editing
  const editing = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(editing);
  const [loadError, setLoadError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!editing) return undefined;
    let cancelled = false;
    getJob(id)
      .then((job) => {
        if (cancelled) return;
        const e = job.eligibility || {};
        setForm({
          title: job.title, description: job.description, location: job.location || '', jobType: job.jobType,
          ctcLpa: job.ctcLpa ?? '', stipendMonthly: job.stipendMonthly ?? '', openings: String(job.openings ?? 1),
          deadline: toLocalInput(job.deadline),
          departments: e.departments || [], programs: e.programs || [],
          batches: (e.batches || []).join(', '),
          minCgpa: e.minCgpa || '', maxBacklogs: e.maxActiveBacklogs ?? '',
        });
        setLoading(false);
      })
      .catch((err) => !cancelled && setLoadError(err.message));
    return () => { cancelled = true; };
  }, [editing, id]);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const toggle = (name, value) => {
    const list = form[name];
    setForm({ ...form, [name]: list.includes(value) ? list.filter((x) => x !== value) : [...list, value] });
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const problems = {};
    if (form.title.trim().length < 3) problems.title = 'Title must be at least 3 characters';
    if (form.description.trim().length < 20) problems.description = 'Description must be at least 20 characters';
    if (!form.deadline) problems.deadline = 'Choose the last date to apply';
    else if (new Date(form.deadline) <= new Date()) problems.deadline = 'The deadline must be in the future';

    const batches = form.batches.split(',').map((b) => b.trim()).filter(Boolean).map(Number);
    if (batches.some((b) => !Number.isInteger(b) || b < 2000 || b > 2100)) problems.batches = 'Use years like 2026, 2027';
    setFieldErrors(problems);
    if (Object.keys(problems).length) return;

    const num = (v) => (v === '' || v === null ? undefined : Number(v));
    const body = {
      title: form.title.trim(),
      description: form.description.trim(),
      jobType: form.jobType,
      deadline: new Date(form.deadline).toISOString(),
      departments: form.departments,
      programs: form.programs,
      batches,
      openings: num(form.openings),
      ctcLpa: num(form.ctcLpa),
      stipendMonthly: num(form.stipendMonthly),
      minCgpa: num(form.minCgpa),
      maxBacklogs: num(form.maxBacklogs),
    };
    if (form.location.trim()) body.location = form.location.trim();
    Object.keys(body).forEach((k) => body[k] === undefined && delete body[k]);

    setSubmitting(true);
    try {
      if (editing) await updateJob(id, body);
      else await createJob(body);
      navigate('/recruiter/jobs', { replace: true });
    } catch (err) {
      const { message, fieldErrors: fe } = readFormError(err);
      setError(message);
      setFieldErrors(fe);
      setSubmitting(false);
    }
  };

  if (loadError) return <p role="alert" style={{ color: '#c0392b' }}>{loadError}</p>;
  if (loading) return <p>Loading...</p>;

  const text = (name, label, type = 'text', extra = {}) => (
    <div className="mb-3">
      <label htmlFor={name} className="form-label">{label}</label>
      <input className="form-control" id={name} name={name} type={type} value={form[name]} onChange={onChange} style={{ width: '100%' }} {...extra} />
      {fieldErrors[name] && <div style={errorStyle}>{fieldErrors[name]}</div>}
    </div>
  );

  const checks = (name, label, options) => (
    <div className="mb-3">
      <div className="form-label">{label} <small>(leave empty for all)</small></div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
        {options.map((o) => (
          <label key={o}>
            <input type="checkbox" checked={form[name].includes(o)} onChange={() => toggle(name, o)} /> {o}
          </label>
        ))}
      </div>
    </div>
  );

  return (
    <div style={{ maxWidth: 680 }}>
      <Link to="/recruiter/jobs">&larr; Back to my jobs</Link>
      <h2 style={{ marginTop: 12 }}>{editing ? 'Edit job' : 'Post a job'}</h2>
      <p>The placement cell reviews every job before students can see it.</p>

      <form onSubmit={onSubmit} noValidate>
        {error && <p role="alert" style={{ color: '#c0392b' }}>{error}</p>}
        {text('title', 'Job title *')}

        <div className="mb-3">
          <label htmlFor="description" className="form-label">Description *</label>
          <textarea className="form-control" id="description" name="description" rows={6} value={form.description} onChange={onChange} style={{ width: '100%' }} />
          {fieldErrors.description && <div style={errorStyle}>{fieldErrors.description}</div>}
        </div>

        <div className="mb-3">
          <label htmlFor="jobType" className="form-label">Type *</label>
          <select className="form-control" id="jobType" name="jobType" value={form.jobType} onChange={onChange}>
            {Object.entries(JOB_TYPE_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </div>

        {text('location', 'Location')}
        {text('ctcLpa', 'CTC (lakhs per year)', 'number', { min: 0, step: '0.1' })}
        {text('stipendMonthly', 'Stipend (Rs per month)', 'number', { min: 0 })}
        {text('openings', 'Number of openings', 'number', { min: 1 })}
        {text('deadline', 'Last date to apply *', 'datetime-local')}

        <h5 style={{ marginTop: 24 }}>Who can apply</h5>
        {checks('departments', 'Departments', DEPARTMENTS)}
        {checks('programs', 'Programs', PROGRAMS)}
        {text('batches', 'Batches (passing-out years, comma separated)')}
        {text('minCgpa', 'Minimum CGPA', 'number', { min: 0, max: 10, step: '0.1' })}
        {text('maxBacklogs', 'Maximum active backlogs', 'number', { min: 0 })}

        <button type="submit" disabled={submitting}>
          {submitting ? 'Saving...' : editing ? 'Save changes' : 'Submit for approval'}
        </button>
      </form>
    </div>
  );
}