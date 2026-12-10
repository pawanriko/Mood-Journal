import { QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { queryClient } from './lib/queryClient';
import { AuthProvider, useAuth } from './lib/auth';
import { ThemeProvider } from './lib/theme';
import { CursorGlow } from './components/CursorGlow';
import { Layout } from './components/Layout';
import { Skeleton } from './components/ui';
import { LoginPage } from './pages/Auth';
import { NotFoundPage } from './pages/NotFound';
import { DashboardPage } from './pages/Dashboard';
import { HistoryPage } from './pages/History';
import { CalendarPage } from './pages/Calendar';
import { StatsPage } from './pages/Stats';

function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) {
    // Skeleton shaped like the app shell, never a circular spinner.
    return (
      <div className="mx-auto w-full max-w-5xl px-4 py-6" aria-label="Loading">
        <Skeleton className="mb-6 h-12 w-full" />
        <Skeleton className="mb-4 h-16 w-full" />
        <Skeleton className="mb-4 h-24 w-full" />
        <Skeleton className="h-10 w-32" />
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <ThemeProvider>
      <CursorGlow />
      <AuthProvider>
        <QueryClientProvider client={queryClient}>
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route
                element={
                  <RequireAuth>
                    <Layout />
                  </RequireAuth>
                }
              >
                <Route path="/" element={<DashboardPage />} />
                <Route path="/history" element={<HistoryPage />} />
                <Route path="/calendar" element={<CalendarPage />} />
                <Route path="/stats" element={<StatsPage />} />
              </Route>
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </BrowserRouter>
        </QueryClientProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
