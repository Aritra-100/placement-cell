import { useCallback, useEffect, useState } from 'react';
import { listMyBugs, reportBug } from './bugsApi';
import { BUG_CATEGORIES, BUG_SEVERITY, SEVERITY_COLORS, pretty } from './bugConstants';
import { errorStyle, readFormError } from '../auth/formHelpers';
import Pager from '../coordinator/Pager';
import { cardStyle } from '../jobs/jobHelpers';
import { formatDateTime } from '../common/format';

const EMPTY = { title: '', description: '', category: 'other', severity: 'medium' };

export default function ReportBugPage() {
  const [form, setForm] = useState(EMPTY);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [page, setPage] = useState(1);
  const [state, setState] = useState({ loading: true, error: '', items: [], meta: null });

  const load = useCallback(() => {
    return listMyBugs({ page, limit: 5 })
      .then((res) => setState({ loading: false, error: '', items: res.data, meta: res.meta }))
      .catch((err) => setState({ loading: false, error: err.message, items: [], meta: null }));
  }, [page]);

  useEffect(() => {
    load();
  }, [load]);

  const onChange = (e) => {
    setSent(false);
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const problems = {};
    if (form.title.trim().length < 5) problems.title = 'Title must be at least 5 characters';
    if (form.description.trim().length < 10) problems.description = 'Describe the problem in at least 10 characters';
    setFieldErrors(problems);
    if (Object.keys(problems).length) return;

    setSubmitting(true);
    try {
      await reportBug({ ...form, title: form.title.trim(), description: form.description.trim() });
      setForm(EMPTY);
      setSent(true);
      setPage(1);
      await load();
    } catch (err) {
      const { message, fieldErrors: fe } = readFormError(err);
      setError(message);
      setFieldErrors(fe);
    } finally {
      setSubmitting(false);
    }
  };

  const { loading, items, meta } = state;

  return (
    <div style={{ maxWidth: 680 }}>
      <h2>Report a bug</h2>
      <form onSubmit={onSubmit} noValidate>
        {error && <p role="alert" style={{ color: '#c0392b' }}>{error}</p>}
        {sent && <p style={{ color: '#15803d', fontWeight: 600 }}>Thank you. Your report was sent to the developers.</p>}

        <div className="mb-3">
          <label htmlFor="title" className="form-label">Short title *</label>
          <input className="form-control" id="title" name="title" maxLength={150} value={form.title} onChange={onChange} style={{ width: '100%' }} />
          {fieldErrors.title && <div style={errorStyle}>{fieldErrors.title}</div>}
        </div>

        <div className="mb-3">
          <label htmlFor="description" className="form-label">What went wrong? *</label>
          <textarea className="form-control" id="description" name="description" rows={5} maxLength={3000} value={form.description} onChange={onChange} style={{ width: '100%' }} />
          {fieldErrors.description && <div style={errorStyle}>{fieldErrors.description}</div>}
        </div>

        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
          <div className="mb-3">
            <label htmlFor="category" className="form-label">Where</label>
            <select className="form-control" id="category" name="category" value={form.category} onChange={onChange}>
              {BUG_CATEGORIES.map((c) => <option key={c} value={c}>{pretty(c)}</option>)}
            </select>
          </div>
          <div className="mb-3">
            <label htmlFor="severity" className="form-label">How serious</label>
            <select className="form-control" id="severity" name="severity" value={form.severity} onChange={onChange}>
              {BUG_SEVERITY.map((c) => <option key={c} value={c}>{pretty(c)}</option>)}
            </select>
          </div>
        </div>

        <button type="submit" disabled={submitting}>{submitting ? 'Sending...' : 'Send report'}</button>
      </form>

      <h4 style={{ marginTop: 32 }}>My reports</h4>
      {loading && <p>Loading...</p>}
      {!loading && items.length === 0 && <p>You have not reported anything yet.</p>}
      {items.map((b) => (
        <div key={b.id} style={cardStyle}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
            <strong>{b.title}</strong>
            <span style={{ color: SEVERITY_COLORS[b.severity], fontWeight: 600 }}>{pretty(b.severity)}</span>
          </div>
          <div style={{ fontSize: '0.85rem', opacity: 0.75 }}>{pretty(b.status)} | {formatDateTime(b.createdAt)}</div>
          {b.resolution && <p style={{ marginBottom: 0 }}>Developer note: {b.resolution}</p>}
        </div>
      ))}
      <Pager meta={meta} page={page} setPage={setPage} />
    </div>
  );
}