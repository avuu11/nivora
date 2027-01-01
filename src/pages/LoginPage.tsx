import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Check, CheckCircle2, Eye, EyeOff, Loader2 } from 'lucide-react';
import { AuthLayout } from '../components/AuthLayout.tsx';
import { FloatingInput } from '../components/FloatingInput.tsx';
import { GoogleIcon } from '../components/GoogleIcon.tsx';
import {
  formatFirebaseAuthError,
  isFirebaseConfigured,
  signInWithEmail,
  signInWithGoogle,
} from '../lib/firebase.ts';
import { useNivora } from '../context/NivoraContext.tsx';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LoginPage() {
  const { firebaseUser, authLoading, refreshProfile } = useNivora();
  const navigate = useNavigate();
  const location = useLocation();
  const fromPath = (location.state as { from?: string } | null)?.from;
  const redirectTo =
    fromPath && fromPath !== '/' && fromPath !== '/login' ? fromPath : '/home';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const isManualAuthRef = useState(() => ({ current: false }))[0];

  useEffect(() => {
    if (!authLoading && firebaseUser && !isManualAuthRef.current && !success) {
      navigate(redirectTo, { replace: true });
    }
  }, [authLoading, firebaseUser, navigate, redirectTo, success, isManualAuthRef]);

  const validate = () => {
    const next: { email?: string; password?: string } = {};
    if (!email.trim()) {
      next.email = 'Please enter your email address.';
    } else if (!EMAIL_RE.test(email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (!password) {
      next.password = 'Please enter your password.';
    }
    setFieldErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    if (!isFirebaseConfigured) {
      setError('Authentication is awaiting Firebase configuration. Please configure your credentials to enable sign-in.');
      return;
    }
    if (!validate()) return;

    isManualAuthRef.current = true;
    setSubmitting(true);
    try {
      await signInWithEmail(email, password, rememberMe);
      await refreshProfile();
      setSuccess('Welcome to NIVORA! Opening your world of possibilities…');
      setTimeout(() => navigate(redirectTo, { replace: true }), 450);
    } catch (err) {
      isManualAuthRef.current = false;
      const parsed = formatFirebaseAuthError(err);
      if (!parsed.cancelled && parsed.message) setError(parsed.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError(null);
    setSuccess(null);
    if (!isFirebaseConfigured) {
      setError('Google Sign-In is awaiting Firebase configuration. Add valid project credentials in Firebase settings.');
      return;
    }
    isManualAuthRef.current = true;
    setGoogleSubmitting(true);
    try {
      await signInWithGoogle(rememberMe);
      await refreshProfile();
      setSuccess('Signed in with Google. Opening NIVORA…');
      setTimeout(() => navigate(redirectTo, { replace: true }), 450);
    } catch (err) {
      isManualAuthRef.current = false;
      const parsed = formatFirebaseAuthError(err);
      if (!parsed.cancelled && parsed.message) setError(parsed.message);
    } finally {
      setGoogleSubmitting(false);
    }
  };

  const busy = submitting || googleSubmitting || Boolean(success);

  return (
    <AuthLayout>
      <div>
        <h1 className="font-display text-[40px] font-semibold leading-[1.06] tracking-[-0.03em] text-[#30213D] sm:text-[46px]">
          Your next chapter
          <span className="mt-1 block bg-gradient-to-r from-[#A66F91] via-[#8E65A3] to-[#B99ACB] bg-clip-text text-transparent">
            begins here.
          </span>
        </h1>
        <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#30213D]/68">
          Discover opportunities. Unlock possibilities. Find your way forward with NIVORA.
        </p>

        {!isFirebaseConfigured && (
          <div className="mt-6 rounded-2xl border border-[#B99ACB]/60 bg-[#E9DDF3]/55 px-4 py-3 text-xs leading-relaxed text-[#30213D]">
            Authentication credentials are not yet configured for this environment. Connect your
            Firebase project to activate live sign-in.
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mt-6 rounded-2xl border border-[#A66F91]/50 bg-[#F8E6EF] px-4 py-3 text-xs leading-relaxed text-[#30213D]"
          >
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mt-6 flex items-center gap-2.5 rounded-2xl border border-[#B99ACB] bg-[#E9DDF3]/75 px-4 py-3 text-xs font-medium text-[#30213D]"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#A66F91]" />
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleEmailLogin} noValidate className="mt-8 space-y-4">
          <FloatingInput
            id="login-email"
            label="Email address"
            type="email"
            autoComplete="email"
            value={email}
            disabled={busy}
            error={fieldErrors.email}
            onChange={(val) => {
              setEmail(val);
              if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: undefined }));
            }}
          />

          <FloatingInput
            id="login-password"
            label="Password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            value={password}
            disabled={busy}
            error={fieldErrors.password}
            onChange={(val) => {
              setPassword(val);
              if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: undefined }));
            }}
            rightAdornment={
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="flex h-8 w-8 items-center justify-center rounded-xl text-[#30213D]/55 transition-colors hover:bg-[#E9DDF3]/60 hover:text-[#30213D]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            }
          />

          <div className="flex items-center justify-between gap-4 px-0.5 pt-1 text-xs">
            <label className="group inline-flex cursor-pointer select-none items-center gap-2.5 text-[#30213D]/78">
              <span className="relative flex h-4.5 w-4.5 items-center justify-center">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  disabled={busy}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="peer sr-only"
                />
                <span
                  className={`flex h-4.5 w-4.5 items-center justify-center rounded-md border transition-all duration-200 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#A66F91] ${
                    rememberMe
                      ? 'border-[#30213D] bg-gradient-to-br from-[#30213D] to-[#523966] text-[#FFF9FC]'
                      : 'border-[#C9B8D8] bg-[#FFF9FC] group-hover:border-[#B99ACB]'
                  }`}
                >
                  {rememberMe && <Check className="h-3 w-3" strokeWidth={2.5} />}
                </span>
              </span>
              <span>Remember Me</span>
            </label>
            <Link
              to="/forgot-password"
              className="font-medium text-[#A66F91] transition-colors hover:text-[#30213D]"
            >
              Forgot Password?
            </Link>
          </div>

          <button
            type="submit"
            disabled={busy}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#30213D] via-[#48305A] to-[#30213D] bg-[length:200%_100%] bg-left px-6 py-3.5 font-display text-sm font-semibold tracking-wide text-[#FFF9FC] shadow-[0_14px_30px_-12px_rgba(48,33,61,0.45)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-right hover:shadow-[0_18px_36px_-12px_rgba(48,33,61,0.55)] active:translate-y-0 disabled:translate-y-0 disabled:opacity-60"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {submitting ? 'Signing in…' : 'Log In'}
          </button>
        </form>

        {/* Refined OR Divider */}
        <div className="my-6 flex items-center gap-3.5">
          <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[#E5C9D9] to-[#E5C9D9]" />
          <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#30213D]/45">
            OR
          </span>
          <div className="h-px flex-1 bg-gradient-to-l from-transparent via-[#E5C9D9] to-[#E5C9D9]" />
        </div>

        {/* Pearl-White Google Sign-In */}
        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={busy}
          className="flex w-full items-center justify-center gap-3 rounded-2xl border border-[#C9B8D8]/90 bg-[#FFF9FC] px-6 py-3.5 text-sm font-medium text-[#30213D] shadow-[0_8px_20px_-14px_rgba(48,33,61,0.18)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#B99ACB] hover:bg-white hover:shadow-[0_12px_26px_-14px_rgba(166,111,145,0.28)] active:translate-y-0 disabled:translate-y-0 disabled:opacity-60"
        >
          {googleSubmitting ? (
            <Loader2 className="h-4 w-4 animate-spin text-[#A66F91]" />
          ) : (
            <GoogleIcon className="h-4.5 w-4.5" />
          )}
          <span>{googleSubmitting ? 'Connecting to Google…' : 'Continue with Google'}</span>
        </button>

        <p className="mt-8 text-center text-xs leading-relaxed text-[#30213D]/68">
          New to NIVORA?{' '}
          <Link
            to="/register"
            state={{ from: redirectTo }}
            className="font-semibold text-[#30213D] underline decoration-[#B99ACB] underline-offset-4 transition-colors hover:text-[#A66F91]"
          >
            Create your account
          </Link>{' '}
          and explore a world of possibilities.
        </p>
      </div>
    </AuthLayout>
  );
}
