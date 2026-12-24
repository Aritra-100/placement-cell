import { Route, Routes } from 'react-router-dom';
import Homepage from '../components/Homepage';
import About from '../components/About';
import LoginPage from '../features/auth/LoginPage';
import RegisterPage from '../features/auth/RegisterPage';
import ProtectedRoute from '../features/auth/ProtectedRoute';
import AppLayout from '../layouts/AppLayout';
import DashboardHome from '../layouts/DashboardHome';
import RootRedirect from './RootRedirect';
import StudentProfilePage from '../features/students/StudentProfilePage';
import JobsListPage from '../features/jobs/JobsListPage';
import JobDetailPage from '../features/jobs/JobDetailPage';
import MyApplicationsPage from '../features/applications/MyApplicationsPage';
import RecruiterProfilePage from '../features/recruiters/RecruiterProfilePage';
import RecruiterJobsPage from '../features/recruiters/RecruiterJobsPage';
import JobFormPage from '../features/recruiters/JobFormPage';
import ApplicantsPage from '../features/recruiters/ApplicantsPage';
import StudentsListPage from '../features/coordinator/StudentsListPage';
import StudentDetailPage from '../features/coordinator/StudentDetailPage';
import CompaniesReviewPage from '../features/coordinator/CompaniesReviewPage';
import JobsReviewPage from '../features/coordinator/JobsReviewPage';
import CoordinatorApplicationsPage from '../features/coordinator/ApplicationsPage';
import UsersPage from '../features/coordinator/UsersPage';
import AnnouncementsPage from '../features/announcements/AnnouncementsPage';
import AnnouncementFormPage from '../features/announcements/AnnouncementFormPage';
import NotificationsPage from '../features/notifications/NotificationsPage';
import InterviewsPage from '../features/interviews/InterviewsPage';
import ScheduleInterviewPage from '../features/interviews/ScheduleInterviewPage';
import AnalyticsPage from '../features/analytics/AnalyticsPage';
import AuditLogPage from '../features/audit/AuditLogPage';
import ReportBugPage from '../features/bugs/ReportBugPage';
import BugsAdminPage from '../features/bugs/BugsAdminPage';

export default function AppRoutes() {
  return (
    <Routes>
      {/* opening the site: logged in -> dashboard, otherwise -> login */}
      <Route path="/" element={<RootRedirect />} />
      <Route path="/home" element={<Homepage />} />
      <Route path="/about" element={<About />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* logged-in pages, all inside the sidebar layout */}
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<DashboardHome />} />

          {/* every logged-in role */}
          <Route path="/announcements" element={<AnnouncementsPage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/bugs" element={<ReportBugPage />} />

          {/* student, recruiter, coordinator */}
          <Route element={<ProtectedRoute roles={['student', 'recruiter', 'coordinator']} />}>
            <Route path="/interviews" element={<InterviewsPage />} />
          </Route>
          <Route element={<ProtectedRoute roles={['recruiter', 'coordinator']} />}>
            <Route path="/interviews/new" element={<ScheduleInterviewPage />} />
            <Route path="/interviews/:id/edit" element={<ScheduleInterviewPage />} />
          </Route>

          {/* coordinator and dev */}
          <Route element={<ProtectedRoute roles={['coordinator', 'dev']} />}>
            <Route path="/analytics" element={<AnalyticsPage />} />
            <Route path="/audit" element={<AuditLogPage />} />
          </Route>

          {/* dev only */}
          <Route element={<ProtectedRoute roles={['dev']} />}>
            <Route path="/dev/bugs" element={<BugsAdminPage />} />
          </Route>

          {/* student only */}
          <Route element={<ProtectedRoute roles={['student']} />}>
            <Route path="/student/profile" element={<StudentProfilePage />} />
            <Route path="/student/jobs" element={<JobsListPage />} />
            <Route path="/student/jobs/:id" element={<JobDetailPage />} />
            <Route path="/student/applications" element={<MyApplicationsPage />} />
          </Route>

          {/* recruiter only */}
          <Route element={<ProtectedRoute roles={['recruiter']} />}>
            <Route path="/recruiter/profile" element={<RecruiterProfilePage />} />
            <Route path="/recruiter/jobs" element={<RecruiterJobsPage />} />
            <Route path="/recruiter/jobs/new" element={<JobFormPage />} />
            <Route path="/recruiter/jobs/:id/edit" element={<JobFormPage />} />
            <Route path="/recruiter/jobs/:id/applicants" element={<ApplicantsPage />} />
          </Route>

          {/* coordinator only */}
          <Route element={<ProtectedRoute roles={['coordinator']} />}>
            <Route path="/coordinator/students" element={<StudentsListPage />} />
            <Route path="/coordinator/students/:id" element={<StudentDetailPage />} />
            <Route path="/coordinator/companies" element={<CompaniesReviewPage />} />
            <Route path="/coordinator/jobs" element={<JobsReviewPage />} />
            <Route path="/coordinator/jobs/:id/applicants" element={<ApplicantsPage />} />
            <Route path="/coordinator/applications" element={<CoordinatorApplicationsPage />} />
            <Route path="/coordinator/users" element={<UsersPage />} />
            <Route path="/coordinator/announcements/new" element={<AnnouncementFormPage />} />
            <Route path="/coordinator/announcements/:id/edit" element={<AnnouncementFormPage />} />
          </Route>
        </Route>
      </Route>
    </Routes>
  );
}