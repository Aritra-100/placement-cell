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