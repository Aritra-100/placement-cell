import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../features/auth/AuthContext';
import { getMyProfile } from '../features/students/studentsApi';
import { getMyRecruiterProfile } from '../features/recruiters/recruitersApi';
import { CompanyStatusNote } from '../features/recruiters/RecruiterProfilePage';

function StudentChecklist() {
  const [profile, setProfile] = useState(undefined);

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

export default function DashboardHome() {
  const { user } = useAuth();
  return (
    <div>
      <h2>Welcome, {user.name}</h2>
      <p>You are logged in as <strong>{user.role}</strong> ({user.email}).</p>
      {user.role === 'student' && <StudentChecklist />}
      {user.role === 'recruiter' && <RecruiterSummary />}
      {(user.role === 'coordinator' || user.role === 'dev') && <p>Your tools will appear in the sidebar as we build them.</p>}
    </div>
  );
}