import { useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft, Award, Briefcase, GraduationCap, Landmark } from 'lucide-react';
import { motion } from 'framer-motion';
import { NivoraLogo } from './NivoraLogo.tsx';
import { AUTH_VISUAL_PATH } from '../shared/constants.ts';
import { useNivora } from '../context/NivoraContext.tsx';

interface AuthLayoutProps {
  children: ReactNode;
}

const OPPORTUNITY_CARDS = [
  {
    eyebrow: 'EDUCATION',
    copy: 'Discover learning opportunities.',
    icon: GraduationCap,
    position: 'top-7 left-6 xl:top-9 xl:left-9',
    drift: 'animate-gentle-drift',
    delay: 0.15,
  },
  {
    eyebrow: 'SCHOLARSHIPS',
    copy: 'Explore financial assistance.',
    icon: Award,
    position: 'top-14 right-6 xl:top-16 xl:right-9',
    drift: 'animate-gentle-drift-slow',
    delay: 0.25,
  },
  {
    eyebrow: 'CAREER',
    copy: 'Unlock your potential.',
    icon: Briefcase,
    position: 'bottom-44 left-6 xl:bottom-48 xl:left-9',
    drift: 'animate-gentle-drift-slow',
    delay: 0.35,
  },
  {
    eyebrow: 'FINANCIAL SUPPORT',
    copy: 'Find available benefits.',
    icon: Landmark,
    position: 'bottom-52 right-6 xl:bottom-56 xl:right-9',
    drift: 'animate-gentle-drift',
    delay: 0.45,
  },
];

const PARTICLES = [
  { className: 'top-[16%] left-[26%] h-2 w-2', delay: '0s', duration: '6.5s' },
  { className: 'top-[24%] right-[24%] h-2.5 w-2.5', delay: '1.1s', duration: '7.4s' },
  { className: 'top-[46%] left-[12%] h-2.5 w-2.5', delay: '0.5s', duration: '8.2s' },
  { className: 'top-[38%] right-[14%] h-2 w-2', delay: '2.0s', duration: '6.8s' },
  { className: 'bottom-[38%] left-[32%] h-1.5 w-1.5', delay: '1.5s', duration: '7.1s' },
  { className: 'bottom-[30%] right-[30%] h-2.5 w-2.5', delay: '0.3s', duration: '8.6s' },
  { className: 'top-[12%] left-[52%] h-1.5 w-1.5', delay: '1.8s', duration: '7.8s' },
];

export function AuthLayout({ children }: AuthLayoutProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const { pathname } = useLocation();
  const { firebaseUser } = useNivora();
  const isLoginView = pathname === '/' || pathname === '/login';

  return (
    <div className="relative grid min-h-screen overflow-hidden bg-gradient-to-br from-[#FFF9FC] via-[#FAF2F8] to-[#F3E9F8] lg:grid-cols-12">
      {/* Subtle Ambient Aura Behind Left Column */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 -top-24 h-[420px] w-[420px] rounded-full bg-gradient-to-br from-[#E9DDF3]/55 via-[#F8E6EF]/45 to-transparent blur-3xl animate-halo-breathe"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-[22%] h-[280px] w-[280px] rounded-full bg-[#F8E6EF]/45 blur-3xl"
      />

      {/* Left Column: Refined Editorial Login Canvas */}
      <div className="relative z-10 flex flex-col justify-between px-6 py-7 sm:px-10 lg:col-span-5 lg:px-12 xl:px-16">
        {/* Top Brand Bar */}
        <div className="flex items-center justify-between gap-4">
          <Link to={firebaseUser ? '/home' : '/'} className="group focus-visible:rounded-md">
            <div className="flex flex-col">
              <NivoraLogo size="sm" />
              <span className="mt-1 pl-[38px] text-[10px] font-medium tracking-[0.14em] text-[#A66F91]">
                The World of Possibilities.
              </span>
            </div>
          </Link>
          {firebaseUser ? (
            <Link
              to="/home"
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-xs font-medium text-[#30213D]/70 transition-colors hover:text-[#30213D]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Home
            </Link>
          ) : isLoginView ? (
            <Link
              to="/register"
              className="inline-flex shrink-0 items-center whitespace-nowrap text-xs font-medium tracking-wide text-[#A66F91] underline decoration-[#E5C9D9] underline-offset-4 transition-colors hover:text-[#30213D] hover:decoration-[#B99ACB]"
            >
              Create Account
            </Link>
          ) : (
            <Link
              to="/login"
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-xs font-medium text-[#30213D]/70 transition-colors hover:text-[#30213D]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Log In
            </Link>
          )}
        </div>

        {/* Centered Form Slot */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto w-full max-w-[408px] py-10 lg:py-12"
        >
          {children}
        </motion.div>

        {/* Quiet Editorial Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E5C9D9]/55 pt-4 text-[11px] text-[#30213D]/52">
          <span>© {new Date().getFullYear()} NIVORA</span>
          <span className="tracking-wide">Step into a world of possibilities.</span>
        </div>
      </div>

      {/* Right Column: Monumental Futuristic Glass Portal Centerpiece */}
      <div className="relative z-10 flex p-4 pt-0 sm:p-6 sm:pt-0 lg:col-span-7 lg:p-5">
        <div className="group relative flex min-h-[380px] w-full flex-col justify-between overflow-hidden rounded-[2.25rem] border border-[#FFF9FC]/85 bg-gradient-to-br from-[#E9DDF3] via-[#F8E6EF] to-[#C9B8D8] shadow-[0_30px_80px_-30px_rgba(48,33,61,0.28)] sm:min-h-[460px] lg:min-h-[calc(100vh-2.5rem)] animate-ambient-gradient">
          {/* Concentric Architectural 3D Portal Artwork */}
          {!imgFailed && (
            <img
              src={AUTH_VISUAL_PATH}
              alt="Monumental translucent frosted lilac and pearl glass portal receding into a luminous horizon"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-1000 ease-out group-hover:scale-[1.025]"
            />
          )}

          {/* Soft Pearlescent Lighting & Hover Portal Glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_46%,rgba(255,249,252,0.55)_0%,rgba(233,221,243,0.12)_38%,rgba(48,33,61,0.16)_100%)] opacity-70 transition-opacity duration-700 group-hover:opacity-95"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-[46%] h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#FFF9FC]/50 blur-3xl transition-all duration-700 group-hover:h-80 group-hover:w-80 group-hover:bg-[#FFF9FC]/70"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-20 h-72 w-72 rounded-full bg-[#F8E6EF]/55 blur-3xl animate-halo-breathe"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-[#30213D]/18 blur-3xl"
          />

          {/* Delicate Glowing Particles */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            {PARTICLES.map((particle, idx) => (
              <span
                key={idx}
                style={{ animationDelay: particle.delay, animationDuration: particle.duration }}
                className={`animate-particle-glow absolute rounded-full bg-[#FFF9FC] shadow-[0_0_18px_4px_rgba(255,249,252,0.85)] ${particle.className}`}
              />
            ))}
          </div>

          {/* Subtle Top Architectural Eyebrow */}
          <div className="relative z-10 flex items-center justify-between px-6 pt-6 sm:px-8 sm:pt-7 lg:hidden">
            <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#30213D]/70">
              The NIVORA Experience
            </span>
          </div>

          {/* Floating Holographic Glass Opportunity Cards (Desktop) */}
          <div className="pointer-events-none absolute inset-0 hidden lg:block">
            {OPPORTUNITY_CARDS.map(({ eyebrow, copy, icon: Icon, position, drift, delay }) => (
              <motion.div
                key={eyebrow}
                initial={{ opacity: 0, y: 14, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.65, delay, ease: [0.16, 1, 0.3, 1] }}
                className={`absolute ${position}`}
              >
                <div
                  className={`${drift} nivora-glass-card w-[212px] rounded-2xl p-3.5 xl:w-[228px] xl:p-4`}
                >
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#FFF9FC]/90 bg-gradient-to-br from-[#FFF9FC]/85 to-[#E9DDF3]/70 text-[#30213D] shadow-sm shadow-[#30213D]/10">
                      <Icon className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </span>
                    <div className="min-w-0">
                      <p className="font-display text-[10px] font-semibold uppercase tracking-[0.14em] text-[#30213D]">
                        {eyebrow}
                      </p>
                      <p className="mt-0.5 text-[11px] leading-snug text-[#30213D]/72">
                        {copy}
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Compact Holographic Cards Grid (Mobile & Tablet) */}
          <div className="relative z-10 grid grid-cols-1 gap-2.5 px-5 pt-4 sm:grid-cols-2 sm:px-7 lg:hidden">
            {OPPORTUNITY_CARDS.map(({ eyebrow, copy, icon: Icon }) => (
              <div key={eyebrow} className="nivora-glass-card rounded-2xl p-3">
                <div className="flex items-start gap-2.5">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#FFF9FC]/85 text-[#A66F91]">
                    <Icon className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </span>
                  <div className="min-w-0">
                    <p className="font-display text-[10px] font-semibold uppercase tracking-[0.12em] text-[#30213D]">
                      {eyebrow}
                    </p>
                    <p className="text-[11px] leading-snug text-[#30213D]/72">{copy}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Floating Translucent Editorial Panel (Bottom-Right on Desktop) */}
          <div className="relative z-10 mt-auto flex justify-end p-5 sm:p-7 lg:p-8">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="nivora-editorial-panel w-full max-w-[390px] rounded-[1.5rem] p-6 sm:p-7"
            >
              <p className="font-serif-accent text-[26px] italic leading-[1.2] tracking-[-0.01em] text-[#30213D] sm:text-[30px]">
                “Every opportunity begins with a possibility.”
              </p>
              <div className="my-4 h-px w-12 bg-gradient-to-r from-[#A66F91] to-transparent" />
              <p className="text-xs leading-relaxed tracking-[0.015em] text-[#30213D]/74">
                One platform. Countless possibilities. A future waiting to be explored.
              </p>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
