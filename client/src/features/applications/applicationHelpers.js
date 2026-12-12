export const STATUS_LABELS = {
  applied: 'Applied',
  under_review: 'Under review',
  shortlisted: 'Shortlisted',
  rejected: 'Rejected',
  selected: 'Selected',
  withdrawn: 'Withdrawn',
};

const STATUS_COLORS = {
  applied: '#2563eb',
  under_review: '#b45309',
  shortlisted: '#7c3aed',
  rejected: '#c0392b',
  selected: '#15803d',
  withdrawn: '#6b7280',
};

export function statusBadgeStyle(status) {
  return {
    display: 'inline-block',
    padding: '2px 10px',
    borderRadius: 12,
    fontSize: '0.8rem',
    color: '#fff',
    background: STATUS_COLORS[status] || '#6b7280',
  };
}

export const WITHDRAWABLE = ['applied', 'under_review', 'shortlisted'];