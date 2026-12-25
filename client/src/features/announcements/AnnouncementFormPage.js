import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { createAnnouncement, getAnnouncement, updateAnnouncement } from './announcementsApi';
import { CATEGORIES } from './AnnouncementsPage';
import { DEPARTMENTS, PROGRAMS } from '../students/studentConstants';
import { errorStyle, readFormError } from '../auth/fromHelpers';
import { toLocalInput } from '../common/format';

const EMPTY = { title: '', body: '', category: 'general', audience: 'all', departments: [], programs: [], batches: '', expiresAt: '' };

export default function AnnouncementFormPage() {
  const { id } = useParams();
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
    getAnnouncement(id)
      .then((a) => {
        if (cancelled) return;
        setForm({
          title: a.title, body: a.body, category: a.category, audience: a.audience,
          departments: a.departments || [], programs: a.programs || [],
          batches: (a.batches || []).join(', '), expiresAt: toLocalInput(a.expiresAt),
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
    if (!form.body.trim()) problems.body = 'Write the announcement text';
    const batches = form.batches.split(',').map((b) => b.trim()).filter(Boolean).map(Number);
    if (batches.some((b) => !Number.isInteger(b) || b < 2000 || b > 2100)) problems.batches = 'Use years like 2026, 2027';
    if (form.expiresAt && new Date(form.expiresAt) <= new Date()) problems.expiresAt = 'The expiry must be in the future';
    setFieldErrors(problems);
    if (Object.keys(problems).length) return;

    const body = {
      title: form.title.trim(),
      body: form.body.trim(),
      category: form.category,
      audience: form.audience,
      departments: form.departments,
      programs: form.programs,
      batches,
    };
    if (form.expiresAt) body.expiresAt = new Date(form.expiresAt).toISOString();

    setSubmitting(true);
    try {
      if (editing) await updateAnnouncement(id, body);
      else await createAnnouncement(body);
      navigate('/announcements', { replace: true });
    } catch (err) {
      const { message, fieldErrors: fe } = readFormError(err);
      setError(message);
      setFieldErrors(fe);
      setSubmitting(false);
    }
  };

  if (loadError) return <p role="alert" style={{ color: '#c0392b' }}>{loadError}</p>;
  if (loading) return <p>Loading...</p>;

  const checks = (name, label, options) => (
    <div className="mb-3">
      <div className="form-label">{label} <small>(leave empty for all)</small></div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
        {options.map((o) => (
          <label key={o}><input type="checkbox" checked={form[name].includes(o)} onChange={() => toggle(name, o)} /> {o}</label>
        ))}
      </div>
    </div>
  );

  return (
    <div style={{ maxWidth: 680 }}>
      <Link to="/announcements">&larr; Back to announcements</Link>
      <h2 style={{ marginTop: 12 }}>{editing ? 'Edit announcement' : 'New announcement'}</h2>
      <form onSubmit={onSubmit} noValidate>
        {error && <p role="alert" style={{ color: '#c0392b' }}>{error}</p>}

        <div className="mb-3">
          <label htmlFor="title" className="form-label">Title *</label>
          <input className="form-control" id="title" name="title" value={form.title} onChange={onChange} style={{ width: '100%' }} />
          {fieldErrors.title && <div style={errorStyle}>{fieldErrors.title}</div>}
        </div>

        <div className="mb-3">
          <label htmlFor="body" className="form-label">Message *</label>
          <textarea className="form-control" id="body" name="body" rows={6} maxLength={5000} value={form.body} onChange={onChange} style={{ width: '100%' }} />
          {fieldErrors.body && <div style={errorStyle}>{fieldErrors.body}</div>}
        </div>

        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
          <div className="mb-3">
            <label htmlFor="category" className="form-label">Category</label>
            <select className="form-control" id="category" name="category" value={form.category} onChange={onChange}>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="mb-3">
            <label htmlFor="audience" className="form-label">Who is it for</label>
            <select className="form-control" id="audience" name="audience" value={form.audience} onChange={onChange}>
              <option value="all">Everyone</option>
              <option value="student">Students</option>
              <option value="recruiter">Recruiters</option>
            </select>
          </div>
        </div>

        {checks('departments', 'Departments', DEPARTMENTS)}
        {checks('programs', 'Programs', PROGRAMS)}

        <div className="mb-3">
          <label htmlFor="batches" className="form-label">Batches (comma separated, empty for all)</label>
          <input className="form-control" id="batches" name="batches" value={form.batches} onChange={onChange} style={{ width: '100%' }} />
          {fieldErrors.batches && <div style={errorStyle}>{fieldErrors.batches}</div>}
        </div>

        <div className="mb-3">
          <label htmlFor="expiresAt" className="form-label">Expires on (optional)</label>
          <input className="form-control" id="expiresAt" name="expiresAt" type="datetime-local" value={form.expiresAt} onChange={onChange} />
          {fieldErrors.expiresAt && <div style={errorStyle}>{fieldErrors.expiresAt}</div>}
        </div>

        <button type="submit" disabled={submitting}>{submitting ? 'Saving...' : editing ? 'Save changes' : 'Publish'}</button>
      </form>
    </div>
  );
}