import { useCallback, useEffect, useState } from 'react';
import { listCompanies, reviewCompany } from './coordinatorApi';
import ReviewBox from './ReviewBox';
import Pager from './Pager';
import { cardStyle, formatDate } from '../jobs/jobHelpers';

const COLORS = { pending: '#b45309', approved: '#15803d', rejected: '#c0392b' };

export default function CompaniesReviewPage() {
  const [status, setStatus] = useState('pending');
  const [page, setPage] = useState(1);
  const [state, setState] = useState({ loading: true, error: '', items: [], meta: null });

  const load = useCallback(() => {
    setState((s) => ({ ...s, loading: true, error: '' }));
    return listCompanies({ page, limit: 10, status })
      .then((res) => setState({ loading: false, error: '', items: res.data, meta: res.meta }))
      .catch((err) => setState({ loading: false, error: err.message, items: [], meta: null }));
  }, [page, status]);

  useEffect(() => {
    load();
  }, [load]);

  const decide = async (company, newStatus, note) => {
    await reviewCompany(company.id, newStatus, note);
    await load();
  };

  const { loading, error, items, meta } = state;

  return (
    <div style={{ maxWidth: 760 }}>
      <h2>Companies</h2>
      <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} style={{ marginBottom: 16 }}>
        <option value="pending">Waiting for approval</option>
        <option value="approved">Approved</option>
        <option value="rejected">Rejected</option>
        <option value="">All</option>
      </select>

      {error && <p role="alert" style={{ color: '#c0392b' }}>{error}</p>}
      {loading && <p>Loading...</p>}
      {!loading && !error && items.length === 0 && <p>No companies here.</p>}

      {items.map((c) => (
        <div key={c.id} style={cardStyle}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
            <h4 style={{ margin: 0 }}>{c.name}</h4>
            <strong style={{ color: COLORS[c.status] }}>{c.status}</strong>
          </div>
          <div>Industry: {c.industry || '-'} | Location: {c.location || '-'}</div>
          <div>Website: {c.website ? <a href={c.website} target="_blank" rel="noreferrer">{c.website}</a> : '-'}</div>
          <div style={{ fontSize: '0.85rem', opacity: 0.75 }}>Registered on {formatDate(c.createdAt)}</div>
          {c.status === 'rejected' && c.reviewNote && <p style={{ color: '#c0392b', marginBottom: 0 }}>Reason: {c.reviewNote}</p>}
          {c.status === 'pending' && <ReviewBox onDecide={(s, n) => decide(c, s, n)} />}
        </div>
      ))}
      <Pager meta={meta} page={page} setPage={setPage} />
    </div>
  );
}