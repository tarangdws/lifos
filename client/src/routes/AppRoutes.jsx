import { useSelector } from 'react-redux';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { FoundationPage } from '@/features/health/FoundationPage';
import { LoginPage } from '@/features/auth/pages/LoginPage';
import { RegisterPage } from '@/features/auth/pages/RegisterPage';
import { ForgotPasswordPage } from '@/features/auth/pages/ForgotPasswordPage';
import { ResetPasswordPage } from '@/features/auth/pages/ResetPasswordPage';
import { VerifyEmailPage } from '@/features/auth/pages/VerifyEmailPage';
import { DashboardPage } from '@/features/dashboard/pages/DashboardPage';
import { TasksPage } from '@/features/tasks/pages/TasksPage';
import { NotesPage } from '@/features/notes/pages/NotesPage';
import { HabitsGoalsPage } from '@/features/habits/pages/HabitsGoalsPage';
import { CalendarPage } from '@/features/calendar/pages/CalendarPage';
import { FinancePage } from '@/features/finance/pages/FinancePage';
import { ToolsPage } from '@/features/tools/pages/ToolsPage';
import { ToolsRouteWrapper } from '@/features/tools/pages/ToolsRouteWrapper';
import { AiAssistantPage } from '@/features/ai/pages/AiAssistantPage';
import { FilesPage } from '@/features/files/pages/FilesPage';
import { InfoCenterPage } from '@/features/info/pages/InfoCenterPage';
import { ProfileSettingsPage } from '@/features/settings/pages/ProfileSettingsPage';
import { GuestRoute } from './GuestRoute';
import { ProtectedRoute } from './ProtectedRoute';

export function AppRoutes() {
  const { isAuthenticated } = useSelector((state) => state.auth);

  return (
    <Routes>
      <Route path="/" element={<FoundationPage />} />
      <Route path="/verify-email" element={<VerifyEmailPage />} />

      {!isAuthenticated && <Route path="/tools" element={<ToolsRouteWrapper />} />}

      <Route element={<GuestRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<AppShell />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/settings" element={<ProfileSettingsPage />} />
          <Route path="/tasks" element={<TasksPage />} />
          <Route path="/notes" element={<NotesPage />} />
          <Route path="/habits" element={<HabitsGoalsPage />} />
          <Route path="/calendar" element={<CalendarPage />} />
          <Route path="/finance" element={<FinancePage />} />
          <Route path="/tools" element={<ToolsPage />} />
          <Route path="/ai" element={<AiAssistantPage />} />
          <Route path="/files" element={<FilesPage />} />
          <Route path="/info" element={<InfoCenterPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
