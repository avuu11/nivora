import { Link } from 'react-router-dom';
import { NivoraLogo } from './NivoraLogo.tsx';
import { useNivora } from '../context/NivoraContext.tsx';
import { SUPPORTED_LANGUAGES, type LanguageCode } from '../shared/constants.ts';

export function Footer() {
  const { language, setLanguage, strings } = useNivora();

  return (
    <footer className="border-t border-[#E5C9D9] bg-[#F8E6EF]/45">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-4">
            <NivoraLogo size="md" />
            <p className="font-serif-accent text-xl italic text-[#30213D]/85 max-w-sm">
              Every opportunity has a beginning. Let yours start here.
            </p>
            <p className="text-xs leading-relaxed text-[#30213D]/65 max-w-md">
              {strings.about.disclaimer} Always confirm final eligibility, benefit amounts, and
              application deadlines directly on the respective official government portal.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            <div className="space-y-3">
              <h3 className="font-display text-xs font-semibold text-[#30213D]">Explore</h3>
              <ul className="space-y-2.5 text-sm text-[#30213D]/70">
                <li>
                  <Link to="/discover" className="hover:text-[#30213D] transition-colors">
                    Discover Opportunities
                  </Link>
                </li>
                <li>
                  <Link to="/match" className="hover:text-[#30213D] transition-colors">
                    The NIVORA Match
                  </Link>
                </li>
                <li>
                  <Link to="/documents" className="hover:text-[#30213D] transition-colors">
                    Document Compass
                  </Link>
                </li>
                <li>
                  <Link to="/nova" className="hover:text-[#30213D] transition-colors">
                    NOVA AI Companion
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="font-display text-xs font-semibold text-[#30213D]">Platform</h3>
              <ul className="space-y-2.5 text-sm text-[#30213D]/70">
                <li>
                  <Link to="/about" className="hover:text-[#30213D] transition-colors">
                    Our Story
                  </Link>
                </li>
                <li>
                  <Link to="/space" className="hover:text-[#30213D] transition-colors">
                    Your NIVORA Space
                  </Link>
                </li>
                <li>
                  <Link to="/studio" className="hover:text-[#30213D] transition-colors">
                    NIVORA Studio
                  </Link>
                </li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1 space-y-3">
              <h3 className="font-display text-xs font-semibold text-[#30213D]">Language</h3>
              <div className="flex flex-wrap gap-x-3 gap-y-2 text-xs">
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => setLanguage(lang.code as LanguageCode)}
                    className={`transition-colors ${
                      language === lang.code
                        ? 'text-[#30213D] font-semibold underline underline-offset-4 decoration-[#A66F91]'
                        : 'text-[#30213D]/65 hover:text-[#30213D]'
                    }`}
                  >
                    {lang.native}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-[#E5C9D9] pt-6 text-xs text-[#30213D]/60 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} NIVORA — The World of Possibilities.</p>
          <p>Independent public-information platform · India</p>
        </div>
      </div>
    </footer>
  );
}
