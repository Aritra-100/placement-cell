import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listStudents } from './coordinatorApi';
import Pager from './Pager';
import { DEPARTMENTS, PROGRAMS } from '../students/studentConstants';

export const PLACEMENT_LABELS = { not_placed: 'Not placed', placed: 'Placed', ineligible: 'Ineligible' };
export const VERIFY_LABELS = { pending: 'Pending', verified: 'Verified', rejected: 'Rejected' };
export const VERIFY_COLORS = { pending: '#b45309', verified: '#15803d', rejected: '#c0392b' };

export default function StudentsListPage() {
  const [filters, setFilters] = useState({ verification: '', department: '', program: '', batch: '', placementStatus: '' });
  const [page, setPage] = useState(1);
  const [state, setState] = useState({ loading: true, error: '', items: [], meta: null });

  const setFilter = (name, value) => {
    setFilters({ ...filters, [name]: value });
    setPage(1);
  };

  useEffect(() => {
    let cancelled = false;
    setState((s) => ({ ...s, loading: true, error: '' }));
    listStudents({ page, limit: 15, ...filters })
      .then((res) => !cancelled && setState({ loading: false, error: '', items: res.data, meta: res.meta }))
      .catch((err) => !cancelled && setState({ loading: false, error: err.message, items: [], meta: null }));
    return () => { cancelled = true; };
  }, [page, filters]);

  const { loading, error, items, meta } = state;
  const select = (name, label, options) => (
    <select value={filters[name]} onChange={(e) => setFilter(name, e.target.value)} aria-label={label}>
      <option value="">{label}</option>
      {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
    </select>
  );

  return (
    <div>
      <h2>Students</h2>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
        {select('verification', 'Any verification', Object.entries(VERIFY_LABELS))}
        {select('department', 'Any department', DEPARTMENTS.map((d) => [d, d]))}
        {select('program', 'Any program', PROGRAMS.map((p) => [p, p]))}
        {select('placementStatus', 'Any placement status', Object.entries(PLACEMENT_LABELS))}
        <input
          type="number" placeholder="Batch (e.g. 2026)" value={filters.batch} min="2000" max="2100"
          onChange={(e) => setFilter('batch', e.target.value)} style={{ width: 150 }}
        />
      </div>

      {error && <p role="alert" style={{ color: '#c0392b' }}>{error}</p>}
      {loading && <p>Loading...</p>}
      {!loading && !error && items.length === 0 && <p>No students match these filters.</p>}

      {items.length > 0 && (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', background: '#fff' }}>
            <thead>
              <tr style={{ background: '#dbeafe', textAlign: 'left' }}>
                {['Name', 'Roll no.', 'Dept', 'Program', 'Batch', 'CGPA', 'Verification', 'Placement'].map((h) => (
                  <th key={h} style={{ padding: 8 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {items.map((p) => (
                <tr key={p.id} style={{ borderTop: '1px solid #bfdbfe' }}>
                  <td style={{ padding: 8 }}><Link to={`/coordinator/students/${p.id}`}>{p.userId?.name || 'Student'}</Link></td>
                  <td style={{ padding: 8 }}>{p.studentId}</td>
                  <td style={{ padding: 8 }}>{p.department}</td>
                  <td style={{ padding: 8 }}>{p.program}</td>
                  <td style={{ padding: 8 }}>{p.batch}</td>
                  <td style={{ padding: 8 }}>{p.cgpa}</td>
                  <td style={{ padding: 8, color: VERIFY_COLORS[p.verification?.status], fontWeight: 600 }}>{VERIFY_LABELS[p.verification?.status]}</td>
                  <td style={{ padding: 8 }}>{PLACEMENT_LABELS[p.placementStatus]}</td>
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