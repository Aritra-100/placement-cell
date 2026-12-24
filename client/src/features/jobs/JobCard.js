import { Link } from 'react-router-dom';
import {
  JOB_TYPE_LABELS, WORK_MODE_LABELS, avatarStyle, cardStyle, chipStyle, companyName,
  deadlineLabel, formatDuration, formatPay, initials, softChipStyle,
} from './jobHelpers';

export default function JobCard({ job }) {
  const company = companyName(job);
  const skills = job.skills || [];
  const closingSoon = new Date(job.deadline).getTime() - Date.now() < 3 * 86400000;

  return (
    <Link to={`/student/jobs/${job.id}`} style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}>
      <div className="job-card" style={{ ...cardStyle, display: 'flex', gap: 14 }}>
        <div style={avatarStyle(54)}>{initials(company)}</div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
            <h4 style={{ margin: 0 }}>{job.title}</h4>
            {job.appliedByMe && <span style={{ ...softChipStyle, background: '#bbf7d0' }}>Applied</span>}
          </div>
          <div style={{ opacity: 0.85, marginBottom: 8 }}>{company}</div>

          <div>
            <span style={chipStyle}>{JOB_TYPE_LABELS[job.jobType]}</span>
            {job.workMode && <span style={chipStyle}>{WORK_MODE_LABELS[job.workMode]}</span>}
            {job.location && <span style={chipStyle}>{job.location}</span>}
            {job.durationMonths && <span style={chipStyle}>{formatDuration(job.durationMonths)}</span>}
            <span style={chipStyle}>{job.openings} opening{job.openings === 1 ? '' : 's'}</span>
          </div>

          <div style={{ fontWeight: 600, margin: '4px 0 8px' }}>{formatPay(job)}</div>

          {skills.length > 0 && (
            <div>
              {skills.slice(0, 4).map((s) => <span key={s} style={softChipStyle}>{s}</span>)}
              {skills.length > 4 && <span style={softChipStyle}>+{skills.length - 4} more</span>}
            </div>
          )}

          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', fontSize: '0.85rem', marginTop: 4 }}>
            <span>{job.applicantsCount ?? 0} applied</span>
            <span style={{ color: closingSoon ? '#c0392b' : 'inherit', fontWeight: closingSoon ? 600 : 400 }}>
              {deadlineLabel(job.deadline)}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}