// The sidebar links for each role. Add a line here when you build a new page.
const common = [
  { to: '/announcements', label: 'Announcements' },
  { to: '/notifications', label: 'Notifications' },
  { to: '/bugs', label: 'Report a bug' },
];

export const NAV_ITEMS = {
  student: [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/student/profile', label: 'My profile' },
    { to: '/student/jobs', label: 'Open jobs' },
    { to: '/student/applications', label: 'My applications' },
    { to: '/interviews', label: 'Interviews' },
    ...common,
  ],
  recruiter: [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/recruiter/profile', label: 'Company profile' },
    { to: '/recruiter/jobs', label: 'My jobs' },
    { to: '/interviews', label: 'Interviews' },
    ...common,
  ],
  coordinator: [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/coordinator/students', label: 'Students' },
    { to: '/coordinator/companies', label: 'Companies' },
    { to: '/coordinator/jobs', label: 'Jobs' },
    { to: '/coordinator/applications', label: 'Applications' },
    { to: '/interviews', label: 'Interviews' },
    { to: '/analytics', label: 'Analytics' },
    { to: '/audit', label: 'Audit log' },
    { to: '/coordinator/users', label: 'Accounts' },
    ...common,
  ],
  dev: [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/analytics', label: 'Analytics' },
    { to: '/dev/bugs', label: 'Bug reports' },
    { to: '/audit', label: 'Audit log' },
    ...common,
  ],
};