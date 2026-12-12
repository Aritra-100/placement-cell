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
    if (job.stipend != null) parts.push(`Rs. ${job.stipend.toLocaleDateString('en-IN')}/month`);
    return parts.join(' + ') || 'Undisclosed';
}

export function companyName(job) {
    return job.companyId?.name || 'Company';
}

export function daysLeft(deadline) {
    const ms = new Date(deadline).getTime() - Date.now();
    return Math.max(0, Math.ceil(ms / 86400000));
}

export const cardStyle = {
    border: '1px solid rgba(127,127,127,0.3)',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
};