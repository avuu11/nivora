import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Globe, Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { NivoraLogo } from './NivoraLogo.tsx';
import { useNivora } from '../context/NivoraContext.tsx';
import { SUPPORTED_LANGUAGES, type LanguageCode } from '../shared/constants.ts';

export function Navbar() {
  const {
    profile,
    firebaseUser,
    language,
    setLanguage,
    strings,
  } = useNivora();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setLangOpen(false);
  }, [location.pathname]);

  const navLinks = [
    { to: '/discover', label: strings.nav.discover },
    { to: '/documents', label: 'Documents' },
    { to: '/match', label: strings.nav.eligibility },
    { to: '/nova', label: strings.nav.nova },
    { to: '/about', label: strings.nav.about },
  ];

  const activeLang = SUPPORTED_LANGUAGES.find((l) => l.code === language) ?? SUPPORTED_LANGUAGES[0];

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'bg-[#FFF9FC]/88 backdrop-blur-md border-b border-[#E5C9D9]/80'
          : 'bg-[#FFF9FC]/70 backdrop-blur-sm border-b border-transparent'
      }`}
    >
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-8 px-5 sm:px-8">
        {/* Zone 1: Brand Wordmark */}
        <Link to="/home" className="whitespace-nowrap shrink-0 focus-visible:rounded-md">
          <NivoraLogo size="md" />
        </Link>

        {/* Zone 2: Clean single-line typography navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#30213D]/80"
        >
          {navLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `relative py-1 whitespace-nowrap shrink-0 transition-colors hover:text-[#30213D] ${
                  isActive ? 'text-[#30213D] font-semibold' : ''
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {item.label}
                  {isActive && (
                    <span className="absolute inset-x-0 -bottom-0.5 h-[1.5px] bg-[#A66F91]" />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Zone 3: Language, Sign In / Space, Primary Action */}
        <div className="hidden lg:flex items-center gap-4 shrink-0">
          <div className="relative">
            <button
              type="button"
              onClick={() => setLangOpen((v) => !v)}
              aria-label="Choose language"
              className="inline-flex items-center gap-1.5 px-2.5 py-2 text-xs font-medium text-[#30213D]/80 hover:text-[#30213D] whitespace-nowrap shrink-0 rounded-lg transition-colors hover:bg-[#E9DDF3]/55"
            >
              <Globe className="h-3.5 w-3.5 text-[#A66F91]" />
              <span>{activeLang.native}</span>
            </button>
            <AnimatePresence>
              {langOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 4 }}
                  transition={{ duration: 0.16 }}
                  className="absolute right-0 mt-2 w-44 rounded-xl bg-[#FFF9FC] border border-[#E5C9D9] shadow-lg shadow-[#30213D]/8 p-1.5 z-50"
                >
                  {SUPPORTED_LANGUAGES.map((lang) => (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => {
                        setLanguage(lang.code as LanguageCode);
                        setLangOpen(false);
                      }}
                      className={`w-full flex items-center justify-between rounded-lg px-3 py-2 text-left text-xs transition-colors ${
                        language === lang.code
                          ? 'bg-[#E9DDF3] text-[#30213D] font-semibold'
                          : 'text-[#30213D]/80 hover:bg-[#F8E6EF]'
                      }`}
                    >
                      <span>{lang.native}</span>
                      <span className="text-[11px] text-[#30213D]/55">{lang.label}</span>
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {firebaseUser ? (
            <div className="flex items-center gap-4">
              {profile?.role === 'admin' && (
                <Link
                  to="/studio"
                  className="text-xs font-medium text-[#A66F91] hover:text-[#30213D] whitespace-nowrap shrink-0 transition-colors"
                >
                  {strings.nav.admin}
                </Link>
              )}
              <button
                type="button"
                onClick={() => navigate('/space')}
                className="px-4 py-2 text-xs font-semibold text-[#FFF9FC] bg-[#30213D] rounded-lg hover:bg-[#4B375D] transition-colors whitespace-nowrap shrink-0"
              >
                {strings.nav.dashboard}
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <Link
                to="/login"
                className="text-xs font-medium text-[#30213D]/85 hover:text-[#30213D] whitespace-nowrap shrink-0 transition-colors"
              >
                {strings.nav.signIn}
              </Link>
              <button
                type="button"
                onClick={() => navigate('/match')}
                className="px-4 py-2 text-xs font-semibold text-[#FFF9FC] bg-[#30213D] rounded-lg hover:bg-[#4B375D] transition-colors whitespace-nowrap shrink-0"
              >
                {strings.nav.getStarted}
              </button>
            </div>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          aria-label="Toggle navigation menu"
          className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#30213D] hover:bg-[#E9DDF3]/60"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="lg:hidden overflow-hidden border-t border-[#E5C9D9] bg-[#FFF9FC]/98 backdrop-blur-md"
          >
            <div className="space-y-4 px-5 py-5">
              <div className="flex flex-col gap-1">
                {navLinks.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#30213D] hover:bg-[#E9DDF3]/60"
                  >
                    {item.label}
                  </Link>
                ))}
                {firebaseUser && (
                  <Link
                    to="/space"
                    className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#30213D] hover:bg-[#E9DDF3]/60"
                  >
                    {strings.nav.dashboard}
                  </Link>
                )}
                {profile?.role === 'admin' && (
                  <Link
                    to="/studio"
                    className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#A66F91] hover:bg-[#E9DDF3]/60"
                  >
                    {strings.nav.admin}
                  </Link>
                )}
              </div>

              <div className="border-t border-[#E5C9D9] pt-4">
                <p className="mb-2 text-xs font-medium text-[#30213D]/60">Language</p>
                <div className="grid grid-cols-2 gap-1.5">
                  {SUPPORTED_LANGUAGES.map((lang) => (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => setLanguage(lang.code as LanguageCode)}
                      className={`rounded-lg px-3 py-2 text-left text-xs ${
                        language === lang.code
                          ? 'bg-[#E9DDF3] font-semibold text-[#30213D]'
                          : 'bg-[#F8E6EF]/60 text-[#30213D]/80'
                      }`}
                    >
                      {lang.native}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                {firebaseUser ? (
                  <button
                    type="button"
                    onClick={() => navigate('/space')}
                    className="flex-1 rounded-lg bg-[#30213D] px-4 py-3 text-sm font-semibold text-[#FFF9FC]"
                  >
                    {strings.nav.dashboard}
                  </button>
                ) : (
                  <>
                    <Link
                      to="/login"
                      className="flex-1 rounded-lg border border-[#C9B8D8] px-4 py-3 text-center text-sm font-medium text-[#30213D]"
                    >
                      {strings.nav.signIn}
                    </Link>
                    <button
                      type="button"
                      onClick={() => navigate('/match')}
                      className="flex-1 rounded-lg bg-[#30213D] px-4 py-3 text-sm font-semibold text-[#FFF9FC]"
                    >
                      {strings.nav.getStarted}
                    </button>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
