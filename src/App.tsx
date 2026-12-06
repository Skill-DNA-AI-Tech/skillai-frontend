// Trigger redeployment for Cloudflare configuration updates
import React, { lazy, Suspense } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Route, Routes, Navigate, useLocation } from 'react-router-dom';
import AppShell from './components/AppShell';
import { AuthProvider, useAuth } from './context/AuthContext';
import { PageSettingsProvider } from './context/PageSettingsContext';
import PageAccessWrapper from './components/PageAccessWrapper';

const Auth = lazy(() => import('./pages/Auth'));
const CareerTwin = lazy(() => import('./pages/CareerTwin'));
const CareerGapAnalysis = lazy(() => import('./pages/CareerGapAnalysis'));
const Register = lazy(() => import('./pages/Register'));
const Community = lazy(() => import('./pages/Community'));
const DynamicInterviewPage = lazy(() => import('./pages/DynamicInterviewPage'));
const Home = lazy(() => import('./pages/Home'));
const Jobs = lazy(() => import('./pages/Jobs'));
const LearningHub = lazy(() => import('./pages/LearningHub'));
const Academy = lazy(() => import('./pages/Academy'));
const AcademyManagement = lazy(() => import('./pages/AcademyManagement'));
const QuestionBankDashboard = lazy(() => import('./pages/QuestionBankDashboard'));
const ReportCard = lazy(() => import('./pages/ReportCard'));
const StudentDashboard = lazy(() => import('./pages/StudentDashboard'));
const StudentScorecardPage = lazy(() => import('./pages/StudentScorecardPage'));
const StudentProfilePage = lazy(() => import('./pages/StudentProfilePage'));
const CertificateVerifyPage = lazy(() => import('./pages/CertificateVerifyPage'));
const CertificateManagementPage = lazy(() => import('./pages/CertificateManagementPage'));
const Feedback = lazy(() => import('./pages/Feedback'));
const AdminLayout = lazy(() => import('./layouts/AdminLayout'));
const StudentAccountManagement = lazy(() => import('./components/admin/StudentAccountManagement').then(m => ({ default: m.StudentAccountManagement })));
const CareerChangeManagement = lazy(() => import('./components/admin/CareerChangeManagement').then(m => ({ default: m.CareerChangeManagement })));
const TopicNotesManagement = lazy(() => import('./components/admin/TopicNotesManagement').then(m => ({ default: m.TopicNotesManagement })));
const AdminHelpdeskPanel = lazy(() => import('./components/admin/AdminHelpdeskPanel').then(m => ({ default: m.AdminHelpdeskPanel })));
const LearningHubAdmin = lazy(() => import('./pages/LearningHubAdmin'));

const RouteFallback = () => (
  <motion.div 
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    className="grid min-h-[60vh] place-items-center px-4 text-center"
  >
    <div>
      <div className="mx-auto h-12 w-12 animate-pulse rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 shadow-[0_0_20px_rgba(34,211,238,0.4)]" />
      <p className="mt-4 text-sm font-medium text-slate-300">Loading SkillDNA AI...</p>
    </div>
  </motion.div>
);

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(_: Error): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('SkillDNA UI ErrorBoundary caught an unhandled error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950 p-6 text-center text-white">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 shadow-[0_0_20px_rgba(34,211,238,0.2)]">
            <span className="text-xl font-bold tracking-wider">SkillDNA</span>
          </div>
          <h2 className="text-xl font-bold">Session Restored</h2>
          <p className="mt-2 text-sm text-slate-400">Taking you back to the home portal...</p>
          <a
            href="/"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 px-6 py-2.5 text-sm font-semibold text-slate-950 shadow-lg shadow-cyan-500/20 hover:opacity-90 transition-all"
          >
            Return Home
          </a>
        </div>
      );
    }
    return this.props.children;
  }
}

const ProtectedRoute = ({ children, allowedRoles }: { children: React.ReactNode, allowedRoles?: string[] }) => {
  const { role, isLoading } = useAuth();
  
  if (isLoading) {
    return <RouteFallback />;
  }

  if (!role) {
    // If not authenticated or on refresh without session, cleanly return home
    return <Navigate to="/" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    if (role === 'MAIN_ADMIN' || role === 'ADMIN' || role === 'SUPPORT_TEAM') {
      return <Navigate to="/admin" replace />;
    }
    if (role === 'HR') {
      return <Navigate to="/hr" replace />;
    }
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};

const MainAdminDashboard = lazy(() => import('./pages/MainAdminDashboard'));
const HrDashboard = lazy(() => import('./pages/HrDashboard'));

const AnimatedRoutes = () => {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route element={<AppShell />}>
          <Route path="/" element={<Home />} />
          <Route path="/hr" element={<ProtectedRoute allowedRoles={['HR']}><HrDashboard /></ProtectedRoute>} />
          <Route path="/recruiter" element={<Navigate to="/hr" replace />} />
          <Route path="/dashboard" element={<ProtectedRoute allowedRoles={['STUDENT']}><StudentDashboard /></ProtectedRoute>} />
          <Route path="/scorecards" element={<ProtectedRoute allowedRoles={['STUDENT']}><StudentScorecardPage /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute allowedRoles={['STUDENT']}><StudentProfilePage /></ProtectedRoute>} />
          <Route path="/profile/:id" element={<ProtectedRoute allowedRoles={['STUDENT', 'HR', 'ADMIN', 'MAIN_ADMIN', 'SUPPORT_TEAM']}><StudentProfilePage /></ProtectedRoute>} />
          <Route path="/career-twin" element={<ProtectedRoute allowedRoles={['STUDENT']}><PageAccessWrapper pageId="career-twin"><CareerTwin /></PageAccessWrapper></ProtectedRoute>} />
          <Route path="/career-gap" element={<ProtectedRoute allowedRoles={['STUDENT']}><CareerGapAnalysis /></ProtectedRoute>} />
          <Route path="/learning" element={<ProtectedRoute allowedRoles={['STUDENT']}><PageAccessWrapper pageId="learning"><LearningHub /></PageAccessWrapper></ProtectedRoute>} />
          <Route path="/learning/academy" element={<ProtectedRoute allowedRoles={['STUDENT']}><Academy /></ProtectedRoute>} />
          <Route path="/learning/academy/courses/:courseId" element={<ProtectedRoute allowedRoles={['STUDENT']}><Academy /></ProtectedRoute>} />
          <Route path="/learning/academy/courses/:courseId/roadmap" element={<ProtectedRoute allowedRoles={['STUDENT']}><Academy /></ProtectedRoute>} />
          <Route path="/learning/academy/lessons/:lessonId" element={<ProtectedRoute allowedRoles={['STUDENT']}><Academy /></ProtectedRoute>} />
          <Route path="/learning/academy/assignments" element={<ProtectedRoute allowedRoles={['STUDENT']}><Academy /></ProtectedRoute>} />
          <Route path="/learning/academy/submissions" element={<ProtectedRoute allowedRoles={['STUDENT']}><Academy /></ProtectedRoute>} />
          <Route path="/learning/academy/progress" element={<ProtectedRoute allowedRoles={['STUDENT']}><Academy /></ProtectedRoute>} />
          <Route path="/interview" element={<ProtectedRoute allowedRoles={['STUDENT']}><PageAccessWrapper pageId="interview"><DynamicInterviewPage /></PageAccessWrapper></ProtectedRoute>} />
          <Route path="/interview/dynamic" element={<ProtectedRoute allowedRoles={['STUDENT']}><PageAccessWrapper pageId="interview"><DynamicInterviewPage /></PageAccessWrapper></ProtectedRoute>} />
          <Route path="/report/:id" element={<ReportCard />} />
          <Route path="/jobs" element={<ProtectedRoute allowedRoles={['STUDENT', 'HR', 'ADMIN', 'MAIN_ADMIN', 'SUPPORT_TEAM']}><PageAccessWrapper pageId="jobs"><Jobs /></PageAccessWrapper></ProtectedRoute>} />
          <Route path="/recruiter/report/:token" element={<ProtectedRoute allowedRoles={['HR', 'ADMIN', 'MAIN_ADMIN', 'SUPPORT_TEAM']}><ReportCard /></ProtectedRoute>} />
          <Route path="/community" element={<ProtectedRoute><PageAccessWrapper pageId="community"><Community /></PageAccessWrapper></ProtectedRoute>} />
          <Route path="/certificates" element={<ProtectedRoute allowedRoles={['STUDENT']}><CertificateManagementPage /></ProtectedRoute>} />
          <Route path="/feedback" element={<Feedback />} />
          <Route path="/support" element={<Feedback />} />
          <Route path="/certificate/verify/:certificateId" element={<CertificateVerifyPage />} />
          <Route path="/verify" element={<CertificateVerifyPage />} />
          <Route path="/verify/:certificateId" element={<CertificateVerifyPage />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/register" element={<Register />} />
        </Route>

        {/* Unified Admin Portal (One AdminLayout, One Sidebar, One Content Area) */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={['ADMIN', 'MAIN_ADMIN', 'SUPPORT_TEAM']}>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<MainAdminDashboard defaultTab="overview" />} />
          <Route path="overview" element={<MainAdminDashboard defaultTab="overview" />} />
          <Route path="users" element={<StudentAccountManagement />} />
          <Route path="questions" element={<QuestionBankDashboard />} />
          <Route path="career-changes" element={<CareerChangeManagement />} />
          <Route path="topic-notes" element={<TopicNotesManagement />} />
          <Route path="learning-hub" element={<LearningHubAdmin />} />
          <Route path="academy" element={<AcademyManagement />} />
          <Route path="helpdesk" element={<AdminHelpdeskPanel defaultTab="tickets" />} />
          <Route path="footer" element={<MainAdminDashboard defaultTab="footer" />} />
          <Route path="certificates" element={<MainAdminDashboard defaultTab="certificates" />} />
          <Route path="page-settings" element={<MainAdminDashboard defaultTab="page-settings" />} />

          {/* Merged Route Redirects & Aliases */}
          <Route path="students" element={<Navigate to="/admin/users" replace />} />
          <Route path="admins" element={<Navigate to="/admin/users" replace />} />
          <Route path="feedback" element={<AdminHelpdeskPanel defaultTab="feedback" />} />
          <Route path="*" element={<Navigate to="/admin/overview" replace />} />
        </Route>

        <Route path="/main-admin" element={<Navigate to="/admin" replace />} />
        <Route path="/main-admin/*" element={<Navigate to="/admin" replace />} />

        {/* Global Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
  );
};

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <PageSettingsProvider>
          <Suspense fallback={<RouteFallback />}>
            <AnimatedRoutes />
          </Suspense>
        </PageSettingsProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
