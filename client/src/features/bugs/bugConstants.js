export const BUG_CATEGORIES = ['ui', 'authentication', 'application', 'job', 'technical', 'other'];
export const BUG_SEVERITY = ['low', 'medium', 'high', 'critical'];
export const BUG_STATUS = ['reported', 'under_review', 'in_progress', 'resolved', 'closed'];

export const BUG_NEXT = {
  reported: ['under_review', 'closed'],
  under_review: ['in_progress', 'closed'],
  in_progress: ['resolved', 'closed'],
  resolved: ['in_progress', 'closed'],
  closed: [],
};

export const SEVERITY_COLORS = { low: '#6b7280', medium: '#b45309', high: '#c2410c', critical: '#b91c1c' };
export const pretty = (s) => s.replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase());