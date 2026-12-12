import { useEffect, useState } from 'react';
import { createRecruiterProfile, getMyRecruiterProfile } from './recruitersApi';
import { errorStyle, readFormError } from '../auth/formHelpers';
import { cardStyle } from '../jobs/jobHelpers';

const EMPTY = { companyName: '', phone: '', designation: '', website: '', industry: '', location: '' };

const COMPANY_MESSAGES = {
  pending: 'Your company is waiting for approval by the placement cell. You can post jobs once it is approved.',
  approved: 'Your company is approved. You can post jobs.',
  rejected: 'Your company was not approved.',
};

export function CompanyStatusNote({ company }) {
  const color = { pending: '#b45309', approved: '#15803d', rejected: '#c0392b' }[company.status];
  return (
    <p style={{ color, fontWeight: 600 }}>
      {COMPANY_MESSAGES[company.status]}
      {company.status === 'rejected' && company.reviewNote ? ` Reason: ${company.reviewNote}` : ''}
    </p>
  );
}

export default function RecruiterProfilePage() {
  const [profile, setProfile] = useState(undefined); // undefined = loading, null = none yet
  const [loadError, setLoadError] = useState('');
  const [form, setForm] = useState(EMPTY);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getMyRecruiterProfile()
      .then((p) => !cancelled && setProfile(p))
      .catch((err) => !cancelled && setLoadError(err.message));
    return () => { cancelled = true; };
  }, []);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});
    const problems = {};
    if (form.companyName.trim().length < 2) problems.companyName = 'Enter the company name';
    if (!/^[0-9+\-\s]{7,20}$/.test(form.phone.trim())) problems.phone = 'Enter a valid phone number';
    if (form.website.trim() && !/^https?:\/\/\S+$/i.test(form.website.trim())) problems.website = 'Must start with http:// or https://';
    if (Object.keys(problems).length) return setFieldErrors(problems);

    // only send the fields that have a value
    const body = {};
    for (const [key, value] of Object.entries(form)) if (value.trim()) body[key] = value.trim();

    setSubmitting(true);
    try {
      setProfile(await createRecruiterProfile(body));
    } catch (err) {
      const { message, fieldErrors: fe } = readFormError(err);
      setError(err.code === 'COMPANY_EXISTS' ? 'A company with this name is already registered.' : message);
      setFieldErrors(fe);
    } finally {
      setSubmitting(false);
    }
  };

  if (loadError) return <p role="alert" style={{ color: '#c0392b' }}>{loadError}</p>;
  if (profile === undefined) return <p>Loading...</p>;

  if (profile) {
    const { company, recruiter } = profile;
    return (
      <div style={{ maxWidth: 640 }}>
        <h2>Company profile</h2>
        <CompanyStatusNote company={company} />
        <div style={cardStyle}>
          <h4 style={{ marginTop: 0 }}>{company.name}</h4>
          <div>Industry: {company.industry || '-'}</div>
          <div>Location: {company.location || '-'}</div>
          <div>Website: {company.website ? <a href={company.website} target="_blank" rel="noreferrer">{company.website}</a> : '-'}</div>
          <hr />
          <div>Your phone: {recruiter.phone}</div>
          <div>Your designation: {recruiter.designation || '-'}</div>
        </div>
      </div>
    );
  }

  const field = (name, label, type = 'text', required = false) => (
    <div className="mb-3">
      <label htmlFor={name} className="form-label">{label}{required ? ' *' : ''}</label>
      <input className="form-control" id={name} name={name} type={type} value={form[name]} onChange={onChange} style={{ width: '100%' }} />
      {fieldErrors[name] && <div style={errorStyle}>{fieldErrors[name]}</div>}
    </div>
  );

  return (
    <div style={{ maxWidth: 560 }}>
      <h2>Set up your company</h2>
      <p>Tell us about your company. The placement cell will review it before you can post jobs.</p>
      <form onSubmit={onSubmit} noValidate>
        {error && <p role="alert" style={{ color: '#c0392b' }}>{error}</p>}
        {field('companyName', 'Company name', 'text', true)}
        {field('industry', 'Industry')}
        {field('location', 'Location')}
        {field('website', 'Website (https://...)', 'url')}
        {field('phone', 'Your phone number', 'tel', true)}
        {field('designation', 'Your designation')}
        <button type="submit" disabled={submitting}>{submitting ? 'Saving...' : 'Submit for approval'}</button>
      </form>
    </div>
  );
}