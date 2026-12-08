export const BUG_CATEGORIES = ['ui', 'authentication', 'application', 'job', 'technical', 'other'];
export const BUG_SEVERITY = ['low', 'medium', 'high', 'critical'];
export const BUG_STATUS = ['reported', 'under_review', 'in_progress', 'resolved', 'closed'];

export const BUG_TRANSITIONS = {
  reported: ['under_review', 'closed'],
  under_review: ['in_progress', 'closed'],
  in_progress: ['resolved', 'closed'],
  resolved: ['in_progress', 'closed'], 
  closed: [],
};