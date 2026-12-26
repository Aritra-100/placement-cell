import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { downloadStudentResume, getStudent, setPlacementStatus, verifyStudent } from './coordinatorApi';
import ReviewBox from './ReviewBox';
import { PLACEMENT_LABELS, VERIFY_COLORS, VERIFY_LABELS } from './StudentsListPage';
import { cardStyle, formatDate } from '../jobs/jobHelpers';

export default function StudentDetailPage() {
  const { id } = useParams();
  const [profile, setProfile] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [actionError, setActionError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getStudent(id)
      .then((p) => !cancelled && setProfile(p))
      .catch((err) => !cancelled && setLoadError(err.message));
    return () => { cancelled = true; };
  }, [id]);

  const onVerify = async (status, note) => {
    setProfile(await verifyStudent(id, status, note));
  };

  const onPlacement = async (value) => {
    setActionError('');
    setBusy(true);
    try {
      const updated = await setPlacementStatus(id, value);
      setProfile((p) => ({ ...p, placementStatus: updated.placementStatus }));
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const onResume = async () => {
    setActionError('');
    try {
      await downloadStudentResume(id, profile.resume?.originalName);
    } catch (err) {
      setActionError(err.status === 404 ? 'This student has not uploaded a resume.' : err.message);
    }
  };

  if (loadError) return <p role="alert" style={{ color: '#c0392b' }}>{loadError}</p>;
  if (!profile) return <p>Loading...</p>;

  const v = profile.verification || {};
  const row = (label, value) => (
    <div style={{ display: 'flex', gap: 8, padding: '3px 0' }}>
      <div style={{ width: 150, fontWeight: 600 }}>{label}</div>
      <div>{value || value === 0 ? value : '-'}</div>
    </div>
  );
  const list = (arr) => (arr?.length ? arr.join(', ') : '-');

  return (
    <div style={{ maxWidth: 720 }}>
      <Link to="/coordinator/students">&larr; Back to students</Link>
      <h2 style={{ marginTop: 12 }}>{profile.userId?.name || 'Student'}</h2>
      <div style={{ opacity: 0.8 }}>{profile.userId?.email}</div>

      {actionError && <p role="alert" style={{ color: '#c0392b' }}>{actionError}</p>}

      <div style={{ ...cardStyle, marginTop: 16 }}>
        <h5 style={{ marginTop: 0 }}>Details</h5>
        {row('Roll no.', profile.studentId)}
        {row('Institution', profile.institution)}
        {row('Department', profile.department)}
        {row('Program', profile.program)}
        {row('Batch / Year', `${profile.batch} / year ${profile.year}`)}
        {row('CGPA', profile.cgpa)}
        {row('Active backlogs', profile.backlogs)}
        {row('Phone', profile.phone)}
        {row('Address', profile.address)}
        {row('Date of birth', profile.dateOfBirth && formatDate(profile.dateOfBirth))}
        {row('Skills', list(profile.skills))}
        {row('Courses', list(profile.courses))}
        {row('Certifications', list(profile.certifications))}
        <div style={{ marginTop: 10 }}>
          {profile.resume?.originalName ? (
            <button type="button" onClick={onResume}>Download resume ({profile.resume.originalName})</button>
          ) : (
            <span>No resume uploaded</span>
          )}
        </div>
      </div>

      <div style={cardStyle}>
        <h5 style={{ marginTop: 0 }}>Verification</h5>
        <p style={{ margin: 0 }}>
          Status: <strong style={{ color: VERIFY_COLORS[v.status] }}>{VERIFY_LABELS[v.status]}</strong>
          {v.verifiedAt ? ` on ${formatDate(v.verifiedAt)}` : ''}
        </p>
        {v.remarks && <p style={{ margin: '4px 0 0' }}>Remarks: {v.remarks}</p>}
        {v.status !== 'verified' && (
          <>
            <p style={{ fontSize: '0.85rem', opacity: 0.8 }}>Check the details and the resume, then verify or reject.</p>
            <ReviewBox
              onDecide={onVerify}
              approveStatus="verified"
              approveLabel="Verify profile"
              rejectLabel="Reject profile"
              noteLabel="Remarks (required when rejecting)"
            />
          </>
        )}
      </div>

      <div style={cardStyle}>
        <h5 style={{ marginTop: 0 }}>Placement status</h5>
        {(() => {
          const cgpa = profile.cgpa;
          const noCgpa = cgpa === undefined || cgpa === null || Number.isNaN(Number(cgpa));
          const lowCgpa = noCgpa || Number(cgpa) < 5.0;
          const placed = profile.placementStatus === 'placed';
          if (placed) {
            return <p style={{ margin: 0 }}><strong>Placed.</strong> The status of a placed student cannot be changed.</p>;
          }
          if (lowCgpa || profile.placementStatus === 'ineligible') {
            return <p style={{ margin: 0 }}><strong>Ineligible.</strong> CGPA is missing or below 5.0.</p>;
          }
          return (
            <select value={profile.placementStatus} disabled={busy} onChange={(e) => onPlacement(e.target.value)}>
              <option value="not_placed">Not placed</option>
              <option value="placed">Placed</option>
            </select>
          );
        })()}
      </div>
    </div>
  );
}