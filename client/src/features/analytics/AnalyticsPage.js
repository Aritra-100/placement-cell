import { useEffect, useState } from 'react';
import { getApplicationStats, getDepartments, getPlacements, getTopCompanies } from './analyticsApi';
import { cardStyle } from '../jobs/jobHelpers';
import { STATUS_LABELS } from '../applications/applicationHelpers';

function Stat({ label, value }) {
  return (
    <div style={{ background: '#fff', border: '1px solid #bfdbfe', borderRadius: 10, padding: 14, minWidth: 140 }}>
      <div style={{ fontSize: '1.6rem', fontWeight: 700, color: '#1d4ed8' }}>{value}</div>
      <div>{label}</div>
    </div>
  );
}

function Bar({ label, value, max, suffix = '', color = '#1d4ed8' }) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <div style={{ marginBottom: 8 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <span>{label}</span>
        <strong>{value}{suffix}</strong>
      </div>
      <div style={{ background: '#dbeafe', borderRadius: 6, height: 10 }}>
        <div style={{ width: `${pct}%`, background: color, height: 10, borderRadius: 6 }} />
      </div>
    </div>
  );
}

export default function AnalyticsPage() {
  const [batch, setBatch] = useState('');
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    const b = batch && Number(batch) >= 2000 && Number(batch) <= 2100 ? Number(batch) : undefined;
    if (batch && !b) return undefined; // wait until a full year is typed
    setError('');
    Promise.all([getPlacements(b), getDepartments(b), getApplicationStats(), getTopCompanies(5)])
      .then(([placements, departments, applications, companies]) => !cancelled && setData({ placements, departments, applications, companies }))
      .catch((err) => !cancelled && setError(err.message));
    return () => { cancelled = true; };
  }, [batch]);

  if (error) return <p role="alert" style={{ color: '#c0392b' }}>{error}</p>;
  if (!data) return <p>Loading...</p>;

  const { placements: p, departments, applications, companies } = data;
  const maxDept = Math.max(0, ...departments.map((d) => d.totalStudents));
  const maxApp = Math.max(0, ...Object.values(applications.byStatus));
  const maxCompany = Math.max(0, ...companies.map((c) => c.totalApplications));

  return (
    <div style={{ maxWidth: 900 }}>
      <h2>Placement analytics</h2>
      <label>
        Batch (year){' '}
        <input type="number" placeholder="All batches" min="2000" max="2100" value={batch} onChange={(e) => setBatch(e.target.value)} style={{ width: 150 }} />
      </label>

      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', margin: '16px 0' }}>
        <Stat label="Students" value={p.students.total} />
        <Stat label="Placed" value={p.students.placed} />
        <Stat label="Not placed" value={p.students.unplaced} />
        <Stat label="Placement rate" value={`${p.students.placementRate}%`} />
        <Stat label="Open jobs" value={p.jobs.openNow} />
        <Stat label="Approved companies" value={p.companies.approved} />
        <Stat label="Applications" value={p.applications.total} />
      </div>

      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
        <div style={{ ...cardStyle, flex: 1, minWidth: 300 }}>
          <h5 style={{ marginTop: 0 }}>Placements by department</h5>
          {departments.length === 0 && <p>No data yet.</p>}
          {departments.map((d) => (
            <div key={d.department}>
              <Bar label={`${d.department} (${d.placedStudents} of ${d.totalStudents} placed)`} value={d.totalStudents} max={maxDept} color="#93c5fd" />
              <Bar label="Placement rate" value={d.placementRate} max={100} suffix="%" color="#dc2626" />
            </div>
          ))}
        </div>

        <div style={{ ...cardStyle, flex: 1, minWidth: 300 }}>
          <h5 style={{ marginTop: 0 }}>Applications by status</h5>
          {Object.entries(applications.byStatus).map(([s, n]) => (
            <Bar key={s} label={STATUS_LABELS[s] || s} value={n} max={maxApp} />
          ))}
        </div>
      </div>

      <div style={cardStyle}>
        <h5 style={{ marginTop: 0 }}>Top companies by applications</h5>
        {companies.length === 0 && <p>No applications yet.</p>}
        {companies.map((c) => (
          <Bar key={c.companyId} label={`${c.company} (${c.selected} selected)`} value={c.totalApplications} max={maxCompany} />
        ))}
      </div>
    </div>
  );
}