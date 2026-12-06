export const APPLICATION_STATUS = ['applied', 'under_review', 'shortlisted', 'rejected', 'selected', 'withdrawn'];

export const STATUS_TRANSITIONS = {
  applied: ['under_review', 'shortlisted', 'rejected'],
  under_review: ['shortlisted', 'rejected'],
  shortlisted: ['selected', 'rejected'],
  rejected: [],
  selected: [],
  withdrawn: [],
};

export const WITHDRAWABLE = ['applied', 'under_review', 'shortlisted'];