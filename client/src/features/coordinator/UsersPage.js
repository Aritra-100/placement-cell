import { useCallback, useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { useAuth } from '../auth/AuthContext';
import { errorStyle, readFormError } from '../auth/formHelpers';
import Pager from './Pager';
import { cardStyle } from '../jobs/jobHelpers';
import { formatDateTime } from '../common/format';

const EMPTY = { name: '', email: '', password: '' };

export default function UsersPage() {
  const { user: me } = useAuth();

  // create coordinator 
  const [form, setForm] = useState(EMPTY);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [created, setCreated] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // list
  const [filters, setFilters] = useState({ role: '', status: '', search: '' });
  const [page, setPage] = useState(1);
  const [state, setState] = useState({ loading: true, error: '', items: [], meta: null });
  const [actionError, setActionError] = useState('');

  const load = useCallback(() => {
    setState((s) => ({ ...s, loading: true, error: '' }));
    return api.get('/admin/users', { page, limit: 15, ...filters })
      .then((res) => setState({ loading: false, error: '', items: res.data, meta: res.meta }))
      .catch((err) => setState({ loading: false, error: err.message, items: [], meta: null }));
  }, [page, filters]);

  useEffect(() => {
    load();
  }, [load]);

  const onChange = (e) => {
    setCreated('');
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const onCreate = async (e) => {
    e.preventDefault();
    setError('');
    const problems = {};
    if (form.name.trim().length < 2) problems.name = 'Enter the full name';
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) problems.email = 'Enter a valid email';
    if (form.password.length < 8 || !/[A-Za-z]/.test(form.password) || !/\d/.test(form.password)) {
      problems.password = 'At least 8 characters with a letter and a number';
    }
    setFieldErrors(problems);
    if (Object.keys(problems).length) return;

    setSubmitting(true);
    try {
      await api.post('/admin/users', { name: form.name.trim(), email: form.email.trim(), password: form.password, role: 'coordinator' });
      setCreated(`Coordinator account created for ${form.email.trim()}. Share the password with them privately.`);
      setForm(EMPTY);
      setPage(1);
      await load();
    } catch (err) {
      const { message, fieldErrors: fe } = readFormError(err);
      setError(err.status === 409 ? 'An account with this email already exists.' : message);
      setFieldErrors(fe);
    } finally {
      setSubmitting(false);
    }
  };

  const toggleStatus = async (u) => {
    const next = u.status === 'active' ? 'disabled' : 'active';
    if (!window.confirm(`${next === 'disabled' ? 'Disable' : 'Enable'} the account of ${u.name}?`)) return;
    setActionError('');
    try {
      await api.patch(`/admin/users/${u.id}/status`, { status: next });
      await load();
    } catch (err) {
      setActionError(err.message);
    }
  };

  const setFilter = (name, value) => {
    setFilters({ ...filters, [name]: value });
    setPage(1);
  };

  const { loading, error: listError, items, meta } = state;

  return (
    <div style={{ maxWidth: 900 }}>
      <h2>Accounts</h2>

      <div style={cardStyle}>
        <h5 style={{ marginTop: 0 }}>Add a placement coordinator</h5>
        <form onSubmit={onCreate} noValidate>
          {error && <p role="alert" style={{ color: '#c0392b' }}>{error}</p>}
          {created && <p style={{ color: '#15803d', fontWeight: 600 }}>{created}</p>}
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            {[['name', 'Full name', 'text'], ['email', 'Email', 'email'], ['password', 'Temporary password', 'text']].map(([n, l, t]) => (
              <div key={n} style={{ flex: 1, minWidth: 200 }}>
                <label htmlFor={n} className="form-label">{l}</label>
                <input className="form-control" id={n} name={n} type={t} value={form[n]} onChange={onChange} style={{ width: '100%' }} autoComplete="off" />
                {fieldErrors[n] && <div style={errorStyle}>{fieldErrors[n]}</div>}
              </div>
            ))}
          </div>
          <button type="submit" disabled={submitting} style={{ marginTop: 12 }}>{submitting ? 'Creating...' : 'Create coordinator'}</button>
        </form>
      </div>

      <h4>All accounts</h4>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
        <input type="search" placeholder="Search name or email" value={filters.search} onChange={(e) => setFilter('search', e.target.value)} style={{ flex: 1, minWidth: 200 }} />
        <select value={filters.role} onChange={(e) => setFilter('role', e.target.value)}>
          <option value="">Any role</option>
          {['student', 'recruiter', 'coordinator', 'dev'].map((r) => <option key={r} value={r}>{r}</option>)}
        </select>
        <select value={filters.status} onChange={(e) => setFilter('status', e.target.value)}>
          <option value="">Any status</option>
          <option value="active">Active</option>
          <option value="disabled">Disabled</option>
        </select>
      </div>

      {listError && <p role="alert" style={{ color: '#c0392b' }}>{listError}</p>}
      {actionError && <p role="alert" style={{ color: '#c0392b' }}>{actionError}</p>}
      {loading && <p>Loading...</p>}

      {items.length > 0 && (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', background: '#fff' }}>
            <thead>
              <tr style={{ background: '#dbeafe', textAlign: 'left' }}>
                {['Name', 'Email', 'Role', 'Status', 'Last login', ''].map((h) => <th key={h} style={{ padding: 8 }}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {items.map((u) => (
                <tr key={u.id} style={{ borderTop: '1px solid #bfdbfe' }}>
                  <td style={{ padding: 8 }}>{u.name}</td>
                  <td style={{ padding: 8 }}>{u.email}</td>
                  <td style={{ padding: 8 }}>{u.role}</td>
                  <td style={{ padding: 8, color: u.status === 'active' ? '#15803d' : '#c0392b', fontWeight: 600 }}>{u.status}</td>
                  <td style={{ padding: 8, whiteSpace: 'nowrap' }}>{u.lastLoginAt ? formatDateTime(u.lastLoginAt) : 'Never'}</td>
                  <td style={{ padding: 8 }}>
                    {u.id !== me.id && u.role !== 'dev' && (
                      <button type="button" onClick={() => toggleStatus(u)}>{u.status === 'active' ? 'Disable' : 'Enable'}</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pager meta={meta} page={page} setPage={setPage} />
    </div>
  );
}