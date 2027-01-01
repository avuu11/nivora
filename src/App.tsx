import { useEffect, type ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { X } from 'lucide-react';
import { NivoraProvider, useNivora } from './context/NivoraContext.tsx';
import { Navbar } from './components/Navbar.tsx';
import { Footer } from './components/Footer.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { DiscoverPage } from './pages/DiscoverPage.tsx';
import { SchemeDetailPage } from './pages/SchemeDetailPage.tsx';
import { MatchPage } from './pages/MatchPage.tsx';
import { NovaPage } from './pages/NovaPage.tsx';
import { DocumentsPage } from './pages/DocumentsPage.tsx';
import { SpacePage } from './pages/SpacePage.tsx';
import { AdminStudioPage } from './pages/AdminStudioPage.tsx';
import { AboutPage } from './pages/AboutPage.tsx';
import { LoginPage } from './pages/LoginPage.tsx';
import { RegisterPage } from './pages/RegisterPage.tsx';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage.tsx';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function ProtectedRoute({ children }: { children: ReactNode }) {
  const { firebaseUser, authLoading } = useNivora();
  const location = useLocation();

  if (authLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#FFF9FC] px-5 text-sm text-[#30213D]/60">
        Checking your session…
      </div>
    );
  }

  if (!firebaseUser) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  return <>{children}</>;
}

const AUTH_PATHS = new Set(['/', '/login', '/register', '/forgot-password']);

function AppShell() {
  const { authError, clearAuthError } = useNivora();
  const { pathname } = useLocation();
  const isAuthRoute = AUTH_PATHS.has(pathname);

  if (isAuthRoute) {
    return (
      <div className="min-h-screen bg-[#FFF9FC] text-[#30213D]">
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<LoginPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        </Routes>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#FFF9FC] text-[#30213D]">
      <ScrollToTop />
      <Navbar />
      {authError && (
        <div className="bg-[#F8E6EF] border-b border-[#E5C9D9]">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-2.5 text-xs text-[#30213D] sm:px-8">
            <span>{authError}</span>
            <button type="button" onClick={clearAuthError} aria-label="Dismiss alert">
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
      <main className="flex-1">
        <Routes>
          <Route
            path="/home"
            element={
              <ProtectedRoute>
                <HomePage />
              </ProtectedRoute>
            }
          />
          <Route path="/discover" element={<DiscoverPage />} />
          <Route path="/opportunities" element={<DiscoverPage />} />
          <Route path="/schemes/:slug" element={<SchemeDetailPage />} />
          <Route path="/match" element={<MatchPage />} />
          <Route path="/nova" element={<NovaPage />} />
          <Route path="/documents" element={<DocumentsPage />} />
          <Route
            path="/space"
            element={
              <ProtectedRoute>
                <SpacePage />
              </ProtectedRoute>
            }
          />
          <Route path="/studio" element={<AdminStudioPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <NivoraProvider>
          <AppShell />
        </NivoraProvider>
      </BrowserRouter>
    </MotionConfig>
  );
}
