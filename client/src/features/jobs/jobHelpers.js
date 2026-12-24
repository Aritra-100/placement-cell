// Small helpers shared by the jobs pages.
export const JOB_TYPE_LABELS = {
  full_time: 'Full time',
  internship: 'Internship',
  internship_ppo: 'Internship + PPO',
};

export function formatDate(value) {
  if (!value) return '-';
  return new Date(value).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
}

export function formatPay(job) {
  const parts = [];
  if (job.ctcLpa != null) parts.push(`${job.ctcLpa} LPA`);
  if (job.stipendMonthly != null) parts.push(`Rs ${job.stipendMonthly.toLocaleString('en-IN')} / month`);
  return parts.join(' + ') || 'Not disclosed';
}

// company is populated by the server as an object { name, ... }
export function companyName(job) {
  return job.companyId?.name || 'Company';
}

export function daysLeft(deadline) {
  const ms = new Date(deadline).getTime() - Date.now();
  return Math.max(0, Math.ceil(ms / 86400000));
}

export const cardStyle = {
  background: '#fff',
  border: '1px solid #bfdbfe',
  borderRadius: 10,
  boxShadow: '0 1px 3px rgba(29,78,216,0.08)',
  padding: 16,
  marginBottom: 12,
};

// ----- extra helpers for the Unstop-style job cards and detail page -----
export const WORK_MODE_LABELS = { onsite: 'On-site', remote: 'Remote', hybrid: 'Hybrid' };

export const PERK_SUGGESTIONS = [
  'Certificate',
  'Letter of recommendation',
  'Pre-placement offer (PPO)',
  'Flexible work hours',
  'Work from home',
  'Mentorship',
  'Health insurance',
  'Free meals',
];

export function formatDuration(months) {
  if (!months) return '';
  return `${months} month${months === 1 ? '' : 's'}`;
}

// "Acme Technologies" -> "AT" (shown in the round logo, since companies have no logo yet)
export function initials(name) {
  return (name || '?')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');
}

export function deadlineLabel(deadline) {
  const ms = new Date(deadline).getTime() - Date.now();
  if (ms <= 0) return 'Closed';
  const days = Math.ceil(ms / 86400000);
  if (days === 1) return 'Last day to apply';
  return `${days} days left`;
}

export const chipStyle = {
  display: 'inline-block',
  padding: '2px 10px',
  borderRadius: 14,
  fontSize: '0.8rem',
  background: '#dbeafe',
  color: '#0b2a6b',
  marginRight: 6,
  marginBottom: 6,
};

export const softChipStyle = { ...chipStyle, background: '#fff1a8' };

export const avatarStyle = (size = 52) => ({
  width: size,
  height: size,
  borderRadius: 12,
  background: '#1d4ed8',
  color: '#fff',
  fontWeight: 700,
  fontSize: size / 2.8,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
});