import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../features/auth/AuthContext';
import { getMyProfile } from '../features/students/studentsApi';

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

export default function DashboardHome() {
  const { user } = useAuth();
  return (
    <div>
      <h2>Welcome, {user.name}</h2>
      <p>You are logged in as <strong>{user.role}</strong> ({user.email}).</p>
      {user.role === 'student' ? <StudentChecklist /> : <p>Your tools will appear in the sidebar as we build them.</p>}
    </div>
  );
}