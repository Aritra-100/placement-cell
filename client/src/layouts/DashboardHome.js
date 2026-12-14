import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../features/auth/AuthContext';
import { getMyProfile } from '../features/students/studentsApi';
import { getDashboard } from '../features/coordinator/coordinatorApi';
import { getMyRecruiterProfile } from '../features/recruiters/recruitersApi';
import { CompanyStatusNote } from '../features/recruiters/RecruiterProfilePage';

function StudentChecklist() {
  const [profile, setProfile] = useState(undefined); // undefined = still loading

  useEffect(() => {
    let cancelled = false;
    getMyProfile()
      .then((p) => !cancelled && setProfile(p))
      .catch(() => !cancelled && setProfile(null));
    return () => { cancelled = true; };
  }, []);

  if (profile === undefined) return <p>Loading...</p>;

  const steps = [
    { done: Boolean(profile), text: 'Fill in your profile' },
    { done: Boolean(profile?.resume?.originalName), text: 'Upload your resume' },
    { done: profile?.verification?.status === 'verified', text: `Profile verified by the placement cell (${profile?.verification?.status || 'not started'})` },
  ];

  return (
    <div>
      <h4>Get ready to apply</h4>
      <ul style={{ listStyle: 'none', padding: 0 }}>
        {steps.map((s) => (
          <li key={s.text}>{s.done ? '[x]' : '[ ]'} {s.text}</li>
        ))}
      </ul>
      <Link to="/student/profile">Go to my profile</Link>
    </div>
  );
}

function RecruiterSummary() {
  const [profile, setProfile] = useState(undefined);
  useEffect(() => {
    getMyRecruiterProfile().then(setProfile).catch(() => setProfile(null));
  }, []);
  if (profile === undefined) return <p>Loading...</p>;
  if (!profile) return <p>Set up your company to start posting jobs. <Link to="/recruiter/profile">Company profile</Link></p>;
  return (
    <div>
      <h4>{profile.company.name}</h4>
      <CompanyStatusNote company={profile.company} />
      <Link to="/recruiter/jobs">Go to my jobs</Link>
    </div>
  );
}

function Stat({ label, value, to }) {
  const box = (
    <div style={{ background: '#fff', border: '1px solid #bfdbfe', borderRadius: 10, padding: 14, minWidth: 150 }}>
      <div style={{ fontSize: '1.6rem', fontWeight: 700, color: '#1d4ed8' }}>{value}</div>
      <div>{label}</div>
    </div>
  );
  return to ? <Link to={to} style={{ textDecoration: 'none', color: 'inherit' }}>{box}</Link> : box;
}

function CoordinatorSummary({ role }) {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    getDashboard().then(setStats).catch((err) => setError(err.message));
  }, []);
  if (error) return <p role="alert" style={{ color: '#c0392b' }}>{error}</p>;
  if (!stats) return <p>Loading...</p>;
  const c = role === 'coordinator';
  return (
    <div>
      <h4>Placement overview</h4>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <Stat label="Students" value={stats.students.total} to={c ? '/coordinator/students' : undefined} />
        <Stat label="Profiles to verify" value={stats.students.verification.pending} to={c ? '/coordinator/students' : undefined} />
        <Stat label="Placed" value={stats.students.placement.placed} />
        <Stat label="Placement rate" value={`${stats.students.placementRate}%`} />
        <Stat label="Companies to approve" value={stats.recruiters.companies.pending} to={c ? '/coordinator/companies' : undefined} />
        <Stat label="Jobs to approve" value={stats.jobs.byStatus.pending} to={c ? '/coordinator/jobs' : undefined} />
        <Stat label="Open jobs" value={stats.jobs.openNow} />
        <Stat label="Applications" value={stats.applications.total} />
      </div>
    </div>
  );
}

export default function DashboardHome() {
  const { user } = useAuth();
  return (
    <div>
      <h2>Welcome, {user.name}</h2>
      <p>You are logged in as <strong>{user.role}</strong> ({user.email}).</p>
      {user.role === 'student' && <StudentChecklist />}
      {user.role === 'recruiter' && <RecruiterSummary />}
      {(user.role === 'coordinator' || user.role === 'dev') && <CoordinatorSummary role={user.role} />}
    </div>
  );
}