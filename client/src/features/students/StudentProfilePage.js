import { useEffect, useState } from 'react';
import { errorStyle, readFormError } from '../auth/fromHelpers';
import ResumeUpload from './ResumeUpload';
import { DEPARTMENTS, PROGRAMS } from './studentConstants';
import { getMyProfile, saveMyProfile } from './studentsApi';

const EMPTY = {
  studentId: '', phone: '', address: '', dateOfBirth: '', institution: '',
  department: '', program: '', batch: '', year: '', cgpa: '', backlogs: '0',
  skills: '', courses: '', certifications: '',
};

const toList = (text) => text.split(',').map((s) => s.trim()).filter(Boolean);
const fromList = (list) => (list || []).join(', ');

// profile from the server -> values for the form (everything as text)
function toForm(p) {
  return {
    studentId: p.studentId || '', phone: p.phone || '', address: p.address || '',
    dateOfBirth: p.dateOfBirth ? p.dateOfBirth.slice(0, 10) : '',
    institution: p.institution || '', department: p.department || '', program: p.program || '',
    batch: p.batch ?? '', year: p.year ?? '', cgpa: p.cgpa ?? '', backlogs: p.backlogs ?? 0,
    skills: fromList(p.skills), courses: fromList(p.courses), certifications: fromList(p.certifications),
  };
}

// Same rules as the server, so mistakes show up before anything is sent
function checkForm(f) {
  const e = {};
  if (f.studentId.trim().length < 3) e.studentId = 'Student ID must be at least 3 characters';
  else if (!/^[A-Za-z0-9-]+$/.test(f.studentId.trim())) e.studentId = 'Only letters, numbers and dashes';
  if (f.phone && !/^[0-9+\-\s]{7,15}$/.test(f.phone)) e.phone = 'Phone must be 7 to 15 digits';
  if (!f.institution.trim()) e.institution = 'Institution is required';
  if (!f.department) e.department = 'Choose a department';
  if (!f.program) e.program = 'Choose a program';
  const batch = Number(f.batch);
  if (!Number.isInteger(batch) || batch < 2000 || batch > 2100) e.batch = 'Enter your graduation year, for example 2027';
  const year = Number(f.year);
  if (!Number.isInteger(year) || year < 1 || year > 6) e.year = 'Year must be between 1 and 6';
  const cgpa = Number(f.cgpa);
  if (f.cgpa === '' || Number.isNaN(cgpa) || cgpa < 0 || cgpa > 10) e.cgpa = 'CGPA must be between 0 and 10';
  const backlogs = Number(f.backlogs);
  if (!Number.isInteger(backlogs) || backlogs < 0) e.backlogs = 'Backlogs must be 0 or more';
  return e;
}

export default function StudentProfilePage() {
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    let cancelled = false;
    getMyProfile()
      .then((p) => {
        if (cancelled) return;
        setProfile(p);
        if (p) setForm(toForm(p));
      })
      .catch((err) => !cancelled && setError(readFormError(err).message))
      .finally(() => !cancelled && setLoading(false));
    return () => { cancelled = true; };
  }, []);

  const onChange = (e) => {
    setMessage('');
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    const problems = checkForm(form);
    setFieldErrors(problems);
    if (Object.keys(problems).length > 0) return;

    setSaving(true);
    try {
      const saved = await saveMyProfile({
        studentId: form.studentId.trim(),
        phone: form.phone.trim() || undefined,
        address: form.address.trim() || undefined,
        dateOfBirth: form.dateOfBirth || undefined,
        institution: form.institution.trim(),
        department: form.department,
        program: form.program,
        batch: Number(form.batch),
        year: Number(form.year),
        cgpa: Number(form.cgpa),
        backlogs: Number(form.backlogs),
        skills: toList(form.skills),
        courses: toList(form.courses),
        certifications: toList(form.certifications),
      });
      setProfile(saved);
      setForm(toForm(saved));
      setMessage('Profile saved.');
    } catch (err) {
      const { message: msg, fieldErrors: fe } = readFormError(err);
      setError(err.status === 409 ? 'This student ID is already registered.' : msg);
      setFieldErrors(fe);
    } finally {
      setSaving(false);
    }
  };

  const input = (name, label, props = {}) => (
    <div className="mb-3">
      <label htmlFor={name} className="form-label">{label}</label>
      <input className="form-control" id={name} name={name} value={form[name]} onChange={onChange} {...props} />
      {fieldErrors[name] && <div style={errorStyle}>{fieldErrors[name]}</div>}
    </div>
  );

  const select = (name, label, options) => (
    <div className="mb-3">
      <label htmlFor={name} className="form-label">{label}</label>
      <select className="form-control" id={name} name={name} value={form[name]} onChange={onChange}>
        <option value="">Select...</option>
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
      {fieldErrors[name] && <div style={errorStyle}>{fieldErrors[name]}</div>}
    </div>
  );

  if (loading) return <p>Loading your profile...</p>;

  const verification = profile?.verification;

  return (
    <div style={{ maxWidth: 640 }}>
      <h2>My profile</h2>

      {verification && (
        <p>
          Verification status: <strong>{verification.status}</strong>
          {verification.remarks ? ` (${verification.remarks})` : ''}
        </p>
      )}
      {message && <p style={{ color: '#1b6e3c' }}>{message}</p>}
      {error && <p role="alert" style={errorStyle}>{error}</p>}

      <form onSubmit={onSubmit} noValidate>
        {input('studentId', 'Student ID / roll number', { maxLength: 10 })}
        {input('institution', 'Institution', { maxLength: 100 })}
        {select('department', 'Department', DEPARTMENTS)}
        {select('program', 'Program', PROGRAMS)}
        {input('batch', 'Graduation year (batch)', { type: 'number', placeholder: '2027' })}
        {input('year', 'Current year of study', { type: 'number' })}
        {input('cgpa', 'CGPA', { type: 'number', step: '0.01' })}
        {input('backlogs', 'Active backlogs', { type: 'number' })}
        {input('phone', 'Phone', { type: 'tel', autoComplete: 'tel' })}
        {input('dateOfBirth', 'Date of birth', { type: 'date' })}
        {input('address', 'Address', { maxLength: 200 })}
        {input('skills', 'Skills (separate with commas)', { placeholder: 'JavaScript, React, SQL' })}
        {input('courses', 'Courses (separate with commas)')}
        {input('certifications', 'Certifications (separate with commas)')}

        <button type="submit" className="btn-solid theme-primary" disabled={saving}>
          {saving ? 'Saving...' : 'Save profile'}
        </button>
      </form>

      <ResumeUpload profile={profile} onUploaded={setProfile} />
    </div>
  );
}