import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { checkEligibility, getJob } from './jobsApi';
import { applyToJob } from '../applications/applicationsApi';
import {
  JOB_TYPE_LABELS, WORK_MODE_LABELS, avatarStyle, cardStyle, chipStyle, companyName, deadlineLabel,
  formatDate, formatDuration, formatPay, initials, softChipStyle,
} from './jobHelpers';

function Eligibility({ info }) {
  if (!info) return null;
  if (info.error) {
    return (
      <p role="alert" style={{ color: '#b45309' }}>
        {info.error} {info.needsProfile && <Link to="/student/profile">Go to my profile</Link>}
      </p>
    );
  }
  if (info.eligible) return <p style={{ color: '#15803d', fontWeight: 600 }}>You meet the eligibility rules for this job.</p>;
  return (
    <div role="alert" style={{ color: '#c0392b' }}>
      <p style={{ marginBottom: 4, fontWeight: 600 }}>You are not eligible for this job:</p>
      <ul>{info.reasons.map((r) => <li key={r} style={{ color: '#c0392b' }}>{r}</li>)}</ul>
    </div>
  );
}

const Section = ({ title, children }) => (
  <div style={cardStyle}>
    <h5 style={{ marginTop: 0 }}>{title}</h5>
    {children}
  </div>
);

const Fact = ({ label, value }) => (
  <div style={{ minWidth: 120 }}>
    <div style={{ fontSize: '0.8rem', opacity: 0.7 }}>{label}</div>
    <div style={{ fontWeight: 700 }}>{value}</div>
  </div>
);

export default function JobDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const applyRef = useRef(null);

  const [job, setJob] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [eligibility, setEligibility] = useState(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [applyError, setApplyError] = useState('');

  useEffect(() => {
    let cancelled = false;
    getJob(id)
      .then((j) => !cancelled && setJob(j))
      .catch((err) => !cancelled && setLoadError(err.status === 404 ? 'This job is closed or no longer available.' : err.message));

    checkEligibility(id)
      .then((e) => !cancelled && setEligibility(e))
      .catch((err) => {
        if (cancelled) return;
        setEligibility({ error: err.message, needsProfile: err.code === 'PROFILE_REQUIRED' });
      });
    return () => { cancelled = true; };
  }, [id]);

  const onApply = async (e) => {
    e.preventDefault();
    setApplyError('');
    setSubmitting(true);
    try {
      await applyToJob(id, coverLetter);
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

  const company = companyName(job);
  const rules = job.eligibility || {};
  const canTryApply = !eligibility || eligibility.eligible; // the server checks again anyway

  return (
    <div style={{ maxWidth: 820 }}>
      <Link to="/student/jobs">&larr; Back to jobs</Link>

      {/* header */}
      <div style={{ ...cardStyle, marginTop: 12 }}>
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
          <div style={avatarStyle(64)}>{initials(company)}</div>
          <div style={{ flex: 1, minWidth: 220 }}>
            <h2 style={{ margin: 0 }}>{job.title}</h2>
            <div style={{ opacity: 0.85, marginBottom: 8 }}>{company}{job.companyId?.industry ? ` | ${job.companyId.industry}` : ''}</div>
            <div>
              <span style={chipStyle}>{JOB_TYPE_LABELS[job.jobType]}</span>
              {job.workMode && <span style={chipStyle}>{WORK_MODE_LABELS[job.workMode]}</span>}
              {job.location && <span style={chipStyle}>{job.location}</span>}
              {job.durationMonths && <span style={chipStyle}>{formatDuration(job.durationMonths)}</span>}
            </div>
          </div>
          <div style={{ alignSelf: 'center' }}>
            {job.appliedByMe ? (
              <Link to="/student/applications" role="button" className="btn-solid">Applied - view status</Link>
            ) : (
              <button type="button" onClick={() => applyRef.current?.scrollIntoView({ behavior: 'smooth' })}>Apply now</button>
            )}
          </div>
        </div>

        <hr />
        <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
          <Fact label="Pay" value={formatPay(job)} />
          <Fact label="Openings" value={job.openings} />
          <Fact label="Applied" value={job.applicantsCount ?? 0} />
          <Fact label="Apply by" value={formatDate(job.deadline)} />
          <Fact label="Time left" value={deadlineLabel(job.deadline)} />
        </div>
      </div>

      <Section title="About the role">
        <p style={{ whiteSpace: 'pre-wrap', margin: 0 }}>{job.description}</p>
      </Section>

      {job.skills?.length > 0 && (
        <Section title="Skills required">
          {job.skills.map((s) => <span key={s} style={softChipStyle}>{s}</span>)}
        </Section>
      )}

      {job.perks?.length > 0 && (
        <Section title="Perks and benefits">
          {job.perks.map((p) => <span key={p} style={chipStyle}>{p}</span>)}
        </Section>
      )}

      <Section title="Who can apply">
        <ul style={{ marginBottom: 0 }}>
          <li>Departments: {rules.departments?.length ? rules.departments.join(', ') : 'All'}</li>
          <li>Programs: {rules.programs?.length ? rules.programs.join(', ') : 'All'}</li>
          <li>Batches: {rules.batches?.length ? rules.batches.join(', ') : 'All'}</li>
          <li>Minimum CGPA: {rules.minCgpa || 'None'}</li>
          <li>Max active backlogs: {rules.maxActiveBacklogs ?? 'No limit'}</li>
        </ul>
      </Section>

      {job.rounds?.length > 0 && (
        <Section title="Selection process">
          {job.rounds.map((r, i) => (
            <div key={`${i}-${r}`} style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '6px 0' }}>
              <div style={{ ...avatarStyle(30), borderRadius: '50%' }}>{i + 1}</div>
              <div>{r}</div>
            </div>
          ))}
        </Section>
      )}

      <Section title="Important dates">
        <div style={{ display: 'flex', gap: 32, flexWrap: 'wrap' }}>
          <Fact label="Posted on" value={formatDate(job.createdAt)} />
          <Fact label="Last date to apply" value={formatDate(job.deadline)} />
        </div>
      </Section>

      {/* apply */}
      <div ref={applyRef} style={cardStyle}>
        <h5 style={{ marginTop: 0 }}>Apply</h5>
        <Eligibility info={eligibility} />
        {job.appliedByMe ? (
          <p>You have already applied for this job. <Link to="/student/applications">View my applications</Link></p>
        ) : (
          <form onSubmit={onApply}>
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
    </div>
  );
}