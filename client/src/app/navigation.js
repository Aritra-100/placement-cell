// The sidebar links for each role. Add a line here when you build a new page.
export const NAV_ITEMS = {
  student: [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/student/profile', label: 'My profile' },
    { to: '/student/jobs', label: 'Open jobs' },
    { to: '/student/applications', label: 'My applications' },
  ],
  recruiter: [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/recruiter/profile', label: 'Company profile' },
    { to: '/recruiter/jobs', label: 'My jobs' },
  ],
  coordinator: [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/coordinator/students', label: 'Students' },
    { to: '/coordinator/companies', label: 'Companies' },
    { to: '/coordinator/jobs', label: 'Jobs' },
  ],
  dev: [{ to: '/dashboard', label: 'Dashboard' }],
};