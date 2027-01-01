import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { AuthLayout } from '../components/AuthLayout.tsx';
import { GoogleIcon } from '../components/GoogleIcon.tsx';
import {
  formatFirebaseAuthError,
  isFirebaseConfigured,
  registerWithEmail,
  signInWithGoogle,
} from '../lib/firebase.ts';
import { useNivora } from '../context/NivoraContext.tsx';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function RegisterPage() {
  const { firebaseUser, authLoading, refreshProfile } = useNivora();
  const navigate = useNavigate();
  const location = useLocation();
  const fromPath = (location.state as { from?: string } | null)?.from;
  const redirectTo =
    fromPath && fromPath !== '/' && fromPath !== '/login' ? fromPath : '/home';

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{
    fullName?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
  }>({});
  const isManualAuthRef = useState(() => ({ current: false }))[0];

  useEffect(() => {
    if (!authLoading && firebaseUser && !isManualAuthRef.current && !success) {
      navigate(redirectTo, { replace: true });
    }
  }, [authLoading, firebaseUser, navigate, redirectTo, success, isManualAuthRef]);

  const validate = () => {
    const next: typeof fieldErrors = {};
    if (!fullName.trim()) {
      next.fullName = 'Please enter your name.';
    }
    if (!email.trim()) {
      next.email = 'Please enter your email address.';
    } else if (!EMAIL_RE.test(email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (password.length < 6) {
      next.password = 'Use at least 6 characters for your password.';
    }
    if (confirmPassword !== password) {
      next.confirmPassword = 'Passwords do not match.';
    }
    setFieldErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    if (!isFirebaseConfigured) {
      setError('Registration is awaiting Firebase configuration. Connect your Firebase project to continue.');
      return;
    }
    if (!validate()) return;

    isManualAuthRef.current = true;
    setSubmitting(true);
    try {
      await registerWithEmail(email, password, fullName);
      await refreshProfile();
      setSuccess('Account created! Opening NIVORA…');
      setTimeout(() => navigate(redirectTo, { replace: true }), 450);
    } catch (err) {
      isManualAuthRef.current = false;
      const parsed = formatFirebaseAuthError(err);
      if (!parsed.cancelled && parsed.message) setError(parsed.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignUp = async () => {
    setError(null);
    setSuccess(null);
    if (!isFirebaseConfigured) {
      setError('Google Sign-In is awaiting Firebase configuration.');
      return;
    }
    isManualAuthRef.current = true;
    setGoogleSubmitting(true);
    try {
      await signInWithGoogle(true);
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
        <h1 className="font-display text-4xl font-semibold tracking-[-0.025em] text-[#30213D]">
          Create your account.
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-[#30213D]/68">
          Begin saving opportunities and keeping your checklists in one calm place.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-6 rounded-xl border border-[#A66F91]/50 bg-[#F8E6EF] px-4 py-3 text-xs leading-relaxed text-[#30213D]"
          >
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mt-6 rounded-xl border border-[#B99ACB] bg-[#E9DDF3]/75 px-4 py-3 text-xs font-medium text-[#30213D]"
          >
            {success}
          </div>
        )}

        <form onSubmit={handleRegister} noValidate className="mt-7 space-y-4">
          <div>
            <label htmlFor="reg-name" className="block text-xs font-medium text-[#30213D]/80">
              Full name
            </label>
            <input
              id="reg-name"
              type="text"
              autoComplete="name"
              value={fullName}
              disabled={busy}
              onChange={(e) => {
                setFullName(e.target.value);
                if (fieldErrors.fullName) setFieldErrors((p) => ({ ...p, fullName: undefined }));
              }}
              placeholder="Your name"
              className={`mt-1.5 w-full rounded-xl border bg-[#FFF9FC] px-4 py-3 text-sm text-[#30213D] placeholder:text-[#30213D]/40 focus:border-[#A66F91] focus:outline-none disabled:opacity-60 ${
                fieldErrors.fullName ? 'border-[#A66F91]' : 'border-[#C9B8D8]'
              }`}
            />
            {fieldErrors.fullName && (
              <p className="mt-1 text-xs text-[#A66F91]">{fieldErrors.fullName}</p>
            )}
          </div>

          <div>
            <label htmlFor="reg-email" className="block text-xs font-medium text-[#30213D]/80">
              Email address
            </label>
            <input
              id="reg-email"
              type="email"
              autoComplete="email"
              value={email}
              disabled={busy}
              onChange={(e) => {
                setEmail(e.target.value);
                if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: undefined }));
              }}
              placeholder="you@example.com"
              className={`mt-1.5 w-full rounded-xl border bg-[#FFF9FC] px-4 py-3 text-sm text-[#30213D] placeholder:text-[#30213D]/40 focus:border-[#A66F91] focus:outline-none disabled:opacity-60 ${
                fieldErrors.email ? 'border-[#A66F91]' : 'border-[#C9B8D8]'
              }`}
            />
            {fieldErrors.email && (
              <p className="mt-1 text-xs text-[#A66F91]">{fieldErrors.email}</p>
            )}
          </div>

          <div>
            <label htmlFor="reg-password" className="block text-xs font-medium text-[#30213D]/80">
              Password
            </label>
            <div className="relative mt-1.5">
              <input
                id="reg-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={password}
                disabled={busy}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: undefined }));
                }}
                placeholder="At least 6 characters"
                className={`w-full rounded-xl border bg-[#FFF9FC] py-3 pl-4 pr-11 text-sm text-[#30213D] placeholder:text-[#30213D]/40 focus:border-[#A66F91] focus:outline-none disabled:opacity-60 ${
                  fieldErrors.password ? 'border-[#A66F91]' : 'border-[#C9B8D8]'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#30213D]/55 hover:text-[#30213D]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {fieldErrors.password && (
              <p className="mt-1 text-xs text-[#A66F91]">{fieldErrors.password}</p>
            )}
          </div>

          <div>
            <label htmlFor="reg-confirm" className="block text-xs font-medium text-[#30213D]/80">
              Confirm password
            </label>
            <input
              id="reg-confirm"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              value={confirmPassword}
              disabled={busy}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                if (fieldErrors.confirmPassword) {
                  setFieldErrors((p) => ({ ...p, confirmPassword: undefined }));
                }
              }}
              placeholder="Re-enter your password"
              className={`mt-1.5 w-full rounded-xl border bg-[#FFF9FC] px-4 py-3 text-sm text-[#30213D] placeholder:text-[#30213D]/40 focus:border-[#A66F91] focus:outline-none disabled:opacity-60 ${
                fieldErrors.confirmPassword ? 'border-[#A66F91]' : 'border-[#C9B8D8]'
              }`}
            />
            {fieldErrors.confirmPassword && (
              <p className="mt-1 text-xs text-[#A66F91]">{fieldErrors.confirmPassword}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={busy}
            className="mt-1 flex w-full items-center justify-center gap-2 rounded-xl bg-[#30213D] px-6 py-3.5 font-display text-sm font-semibold text-[#FFF9FC] transition-colors hover:bg-[#4B375D] disabled:opacity-60"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {submitting ? 'Creating account…' : 'Create Account'}
          </button>
        </form>

        <div className="my-6 flex items-center gap-3">
          <div className="h-px flex-1 bg-[#E5C9D9]" />
          <span className="text-[11px] font-medium tracking-[0.14em] text-[#30213D]/45">OR</span>
          <div className="h-px flex-1 bg-[#E5C9D9]" />
        </div>

        <button
          type="button"
          onClick={handleGoogleSignUp}
          disabled={busy}
          className="flex w-full items-center justify-center gap-3 rounded-xl border border-[#C9B8D8] bg-white px-6 py-3.5 text-sm font-medium text-[#30213D] transition-all hover:border-[#B99ACB] hover:bg-[#F8E6EF]/45 disabled:opacity-60"
        >
          {googleSubmitting ? (
            <Loader2 className="h-4 w-4 animate-spin text-[#A66F91]" />
          ) : (
            <GoogleIcon className="h-4.5 w-4.5" />
          )}
          <span>{googleSubmitting ? 'Connecting to Google…' : 'Continue with Google'}</span>
        </button>

        <p className="mt-7 text-center text-xs text-[#30213D]/68">
          Already have an account?{' '}
          <Link
            to="/login"
            state={{ from: redirectTo }}
            className="font-semibold text-[#30213D] underline decoration-[#B99ACB] underline-offset-4 hover:text-[#A66F91]"
          >
            Log in
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
