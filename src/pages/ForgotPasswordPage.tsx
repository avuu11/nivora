import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { AuthLayout } from '../components/AuthLayout.tsx';
import {
  formatFirebaseAuthError,
  isFirebaseConfigured,
  sendResetEmail,
} from '../lib/firebase.ts';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!isFirebaseConfigured) {
      setError('Password reset is awaiting Firebase configuration.');
      return;
    }
    if (!email.trim() || !EMAIL_RE.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      await sendResetEmail(email);
      setSent(true);
    } catch (err) {
      const parsed = formatFirebaseAuthError(err);
      if (parsed.message) setError(parsed.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout>
      <div>
        <h1 className="font-display text-4xl font-semibold tracking-[-0.025em] text-[#30213D]">
          Reset your password.
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-[#30213D]/68">
          Enter the email connected to your NIVORA account and we&apos;ll send a secure reset link.
        </p>

        {!isFirebaseConfigured && (
          <div className="mt-6 rounded-xl border border-[#B99ACB]/60 bg-[#E9DDF3]/55 px-4 py-3 text-xs leading-relaxed text-[#30213D]">
            Authentication credentials are not yet configured for this environment. Connect your
            Firebase project to activate password reset emails.
          </div>
        )}

        {sent ? (
          <div className="mt-8 rounded-2xl border border-[#B99ACB]/70 bg-[#E9DDF3]/45 p-6">
            <CheckCircle2 className="h-6 w-6 text-[#30213D]" />
            <h2 className="font-display mt-3 text-lg font-semibold text-[#30213D]">
              Check your inbox
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#30213D]/75">
              If an account exists for <span className="font-semibold">{email}</span>, a password
              reset link has been sent. If you originally signed in with Google, return to login
              and choose Continue with Google.
            </p>
            <Link
              to="/login"
              className="mt-5 inline-flex rounded-xl bg-[#30213D] px-5 py-2.5 font-display text-xs font-semibold text-[#FFF9FC] transition-colors hover:bg-[#4B375D]"
            >
              Return to Log In
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
            {error && (
              <div
                role="alert"
                className="rounded-xl border border-[#A66F91]/50 bg-[#F8E6EF] px-4 py-3 text-xs text-[#30213D]"
              >
                {error}
              </div>
            )}

            <div>
              <label htmlFor="reset-email" className="block text-xs font-medium text-[#30213D]/80">
                Email address
              </label>
              <input
                id="reset-email"
                type="email"
                autoComplete="email"
                value={email}
                disabled={submitting}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1.5 w-full rounded-xl border border-[#C9B8D8] bg-[#FFF9FC] px-4 py-3 text-sm text-[#30213D] placeholder:text-[#30213D]/40 transition-all hover:border-[#B99ACB] focus:border-[#A66F91] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#E9DDF3] disabled:opacity-60"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#30213D] px-6 py-3.5 font-display text-sm font-semibold text-[#FFF9FC] shadow-sm shadow-[#30213D]/15 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#4B375D] hover:shadow-md hover:shadow-[#30213D]/20 active:translate-y-0 disabled:translate-y-0 disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {submitting ? 'Sending link…' : 'Send Reset Link'}
            </button>
          </form>
        )}

        <p className="mt-8 text-center text-xs text-[#30213D]/68">
          Remembered your password?{' '}
          <Link
            to="/login"
            className="font-semibold text-[#30213D] underline decoration-[#B99ACB] underline-offset-4 hover:text-[#A66F91]"
          >
            Back to Log In
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
