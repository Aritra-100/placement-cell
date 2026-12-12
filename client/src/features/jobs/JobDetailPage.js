import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { checkEligibility, getJob } from './jobsApi';
import { applyToJob } from '../applications/applicationsApi';
import { JOB_TYPE_LABELS, companyName, formatDate, formatPay } from './jobHelpers';

function Eligibility({ info }) {
  if (!info) return null;
  if (info.error) {
    // PROFILE_REQUIRED etc.
    return (
      <p role="alert" style={{ color: '#b45309' }}>
        {info.error} {info.needsProfile && <Link to="/student/profile">Go to my profile</Link>}
      </p>
    );
  }
  if (info.eligible) return <p style={{ color: '#15803d' }}>You meet the eligibility rules for this job.</p>;
  return (
    <div role="alert" style={{ color: '#c0392b' }}>
      <p style={{ marginBottom: 4 }}>You are not eligible for this job:</p>
      <ul>{info.reasons.map((r) => <li key={r}>{r}</li>)}</ul>
    </div>
  );
}

export default function JobDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [eligibility, setEligibility] = useState(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [applyError, setApplyError] = useState('');
  const [applied, setApplied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getJob(id)
      .then((j) => !cancelled && setJob(j))
      .catch((err) => !cancelled && setLoadError(err.status === 404 ? 'This job is closed or no longer available.' : err.message));

    checkEligibility(id)
      .then((e) => !cancelled && setEligibility(e))
      .catch((err) => {
        if (cancelled) return;
        setEligibility({
          error: err.message,
          needsProfile: err.code === 'PROFILE_REQUIRED',
        });
      });
    return () => { cancelled = true; };
  }, [id]);

  const onApply = async (e) => {
    e.preventDefault();
    setApplyError('');
    setSubmitting(true);
    try {
      await applyToJob(id, coverLetter);
      setApplied(true);
      navigate('/student/applications', { replace: true });
    } catch (err) {
      const messages = {
        ALREADY_APPLIED: 'You have already applied for this job.',
        PROFILE_REQUIRED: 'Complete your profile before applying.',
        RESUME_REQUIRED: 'Upload your resume on your profile page before applying.',
      };
      let msg = messages[err.code] || err.message;
      if (err.code === 'NOT_ELIGIBLE' && err.details?.reasons) msg = `Not eligible: ${err.details.reasons.join('; ')}`;
      setApplyError(msg);
      setSubmitting(false);
    }
  };

  if (loadError) {
    return (
      <div>
        <p role="alert" style={{ color: '#c0392b' }}>{loadError}</p>
        <Link to="/student/jobs">Back to jobs</Link>
      </div>
    );
  }
  if (!job) return <p>Loading...</p>;

  const rules = job.eligibility || {};
  const canTryApply = !eligibility || eligibility.eligible; // the server checks again anyway

  return (
    <div style={{ maxWidth: 760 }}>
      <Link to="/student/jobs">&larr; Back to jobs</Link>
      <h2 style={{ marginTop: 12 }}>{job.title}</h2>
      <div style={{ opacity: 0.8 }}>{companyName(job)}{job.location ? ` - ${job.location}` : ''}</div>

      <p style={{ marginTop: 12 }}>
        <strong>{JOB_TYPE_LABELS[job.jobType]}</strong> | {formatPay(job)} | {job.openings} opening{job.openings === 1 ? '' : 's'}
        <br />
        Apply by <strong>{formatDate(job.deadline)}</strong>
      </p>

      <h5>About the role</h5>
      <p style={{ whiteSpace: 'pre-wrap' }}>{job.description}</p>

      <h5>Who can apply</h5>
      <ul>
        <li>Departments: {rules.departments?.length ? rules.departments.join(', ') : 'All'}</li>
        <li>Programs: {rules.programs?.length ? rules.programs.join(', ') : 'All'}</li>
        <li>Batches: {rules.batches?.length ? rules.batches.join(', ') : 'All'}</li>
        <li>Minimum CGPA: {rules.minCgpa || 'None'}</li>
        <li>Max active backlogs: {rules.maxActiveBacklogs ?? 'No limit'}</li>
      </ul>

      <Eligibility info={eligibility} />

      {!applied && (
        <form onSubmit={onApply} style={{ marginTop: 16 }}>
          <label htmlFor="coverLetter">Cover letter (optional)</label>
          <textarea
            id="coverLetter"
            rows={4}
            maxLength={2000}
            value={coverLetter}
            onChange={(e) => setCoverLetter(e.target.value)}
            style={{ width: '100%', display: 'block', marginBottom: 8 }}
          />
          {applyError && <p role="alert" style={{ color: '#c0392b' }}>{applyError}</p>}
          <button type="submit" disabled={submitting || !canTryApply}>
            {submitting ? 'Applying...' : 'Apply now'}
          </button>
          <p style={{ fontSize: '0.85rem', opacity: 0.75, marginTop: 8 }}>
            The resume saved on your profile will be sent with your application.
          </p>
        </form>
      )}
    </div>
  );
}