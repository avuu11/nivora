import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Compass, FileCheck2, MessageSquareText, Search } from 'lucide-react';
import { motion } from 'framer-motion';
import { useNivora } from '../context/NivoraContext.tsx';
import { HERO_VISUAL_PATH, SUGGESTED_SEARCHES } from '../shared/constants.ts';
import { CategoryArt } from '../components/CategoryArt.tsx';

export function HomePage() {
  const { categories, stats, strings, language } = useNivora();
  const [query, setQuery] = useState('');
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const heroRef = useRef<HTMLElement>(null);
  const navigate = useNavigate();

  const handleSearch = (value?: string) => {
    const q = (value ?? query).trim();
    if (q) navigate(`/discover?q=${encodeURIComponent(q)}`);
    else navigate('/discover');
  };

  const handlePointerMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!heroRef.current) return;
    const rect = heroRef.current.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width - 0.5;
    const relY = (e.clientY - rect.top) / rect.height - 0.5;
    setParallax({ x: relX * 14, y: relY * 10 });
  };

  return (
    <div className="bg-[#FFF9FC]">
      {/* Asymmetrical Hero */}
      <section
        ref={heroRef}
        onMouseMove={handlePointerMove}
        onMouseLeave={() => setParallax({ x: 0, y: 0 })}
        className="bg-nivora-hero relative overflow-hidden border-b border-[#E5C9D9]/70"
      >
        <div className="mx-auto grid max-w-7xl items-stretch gap-10 px-5 pt-12 pb-20 sm:px-8 lg:grid-cols-12 lg:gap-12 lg:pt-16 lg:pb-24">
          <div className="flex flex-col justify-center lg:col-span-6">
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="font-serif-accent text-xl italic text-[#A66F91]"
            >
              The World of Possibilities
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.05 }}
              className="font-display mt-3 text-balance text-[clamp(2.35rem,4.4vw,3.9rem)] font-semibold leading-[1.06] tracking-[-0.025em] text-[#30213D]"
            >
              {strings.hero.heading}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.12 }}
              className="mt-6 max-w-xl text-base leading-relaxed text-[#30213D]/78 sm:text-[17px]"
            >
              {strings.hero.subheading}
            </motion.p>

            {language !== 'en' && (
              <p className="mt-3 text-xs text-[#A66F91]">{strings.translationNotice}</p>
            )}

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.18 }}
              className="mt-8 flex flex-wrap items-center gap-4"
            >
              <Link
                to="/discover"
                className="inline-flex items-center gap-2 rounded-xl bg-[#30213D] px-6 py-3.5 font-display text-sm font-semibold text-[#FFF9FC] transition-colors hover:bg-[#4B375D] whitespace-nowrap shrink-0"
              >
                {strings.hero.ctaDiscover}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/match"
                className="inline-flex items-center gap-2 rounded-xl border border-[#B99ACB] bg-[#FFF9FC]/80 px-6 py-3.5 font-display text-sm font-semibold text-[#30213D] transition-colors hover:bg-[#E9DDF3]/70 whitespace-nowrap shrink-0"
              >
                {strings.hero.ctaMatch}
              </Link>
            </motion.div>

            <p className="mt-7 text-xs text-[#30213D]/55">
              Independent public-information platform · Not an official government website
            </p>
          </div>

          <div className="relative flex items-center lg:col-span-6">
            <motion.div
              style={{
                transform: `translate3d(${parallax.x}px, ${parallax.y}px, 0)`,
              }}
              transition={{ type: 'spring', stiffness: 120, damping: 22 }}
              className="relative w-full overflow-hidden rounded-[2rem] border border-[#FFF9FC]/80 bg-[#E9DDF3] shadow-2xl shadow-[#30213D]/12 aspect-[4/3] lg:h-full"
            >
              {!heroImgFailed ? (
                <img
                  src={HERO_VISUAL_PATH}
                  alt="Translucent iridescent lilac and pink geometric portal representing pathways to opportunity"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#E9DDF3] via-[#F8E6EF] to-[#C9B8D8]">
                  <span className="font-serif-accent text-3xl italic text-[#30213D]/60">
                    NIVORA
                  </span>
                </div>
              )}

              {/* Subtle grounded glass caption cards */}
              <div className="animate-gentle-drift absolute left-5 bottom-5 right-5 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl bg-[#FFF9FC]/84 backdrop-blur-md border border-[#FFF9FC] p-3.5 shadow-sm">
                  <p className="text-[11px] font-medium text-[#A66F91]">The NIVORA Match</p>
                  <p className="mt-0.5 font-display text-sm font-semibold text-[#30213D]">
                    Transparent rule-based matching
                  </p>
                </div>
                <div className="rounded-xl bg-[#FFF9FC]/84 backdrop-blur-md border border-[#FFF9FC] p-3.5 shadow-sm">
                  <p className="text-[11px] font-medium text-[#A66F91]">8 Indian Languages</p>
                  <p className="mt-0.5 font-display text-sm font-semibold text-[#30213D]">
                    Guidance powered by NOVA AI
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Oversized Floating Smart Search Panel */}
      <section className="relative z-10 mx-auto -mt-10 max-w-5xl px-5 sm:px-8">
        <div className="rounded-[1.75rem] border border-[#E5C9D9] bg-[#FFF9FC]/95 p-6 shadow-xl shadow-[#30213D]/8 backdrop-blur-md sm:p-9">
          <h2 className="font-display text-xl font-semibold text-[#30213D] sm:text-2xl">
            {strings.hero.searchHeading}
          </h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSearch();
            }}
            className="mt-5 flex flex-col gap-3 sm:flex-row"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-[#A66F91]" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={strings.hero.searchPlaceholder}
                className="w-full rounded-xl border border-[#C9B8D8] bg-[#FFF9FC] py-3.5 pl-11 pr-4 text-sm text-[#30213D] placeholder:text-[#30213D]/45 focus:border-[#A66F91] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-[#30213D] px-7 py-3.5 font-display text-sm font-semibold text-[#FFF9FC] transition-colors hover:bg-[#4B375D] whitespace-nowrap shrink-0"
            >
              {strings.hero.searchButton}
            </button>
          </form>

          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#30213D]/70">
            <span className="font-medium text-[#30213D]/50">Suggested:</span>
            {SUGGESTED_SEARCHES.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => handleSearch(term)}
                className="underline decoration-[#C9B8D8] underline-offset-4 transition-colors hover:text-[#30213D] hover:decoration-[#A66F91]"
              >
                {term}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Trust & Coverage */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-[#E5C9D9] pb-8 md:flex-row md:items-end">
          <div>
            <h2 className="font-display text-balance text-3xl font-semibold tracking-tight text-[#30213D]">
              {strings.trust.heading}
            </h2>
            <p className="mt-2 max-w-xl text-sm text-[#30213D]/68">{strings.trust.note}</p>
          </div>
          <Link
            to="/about"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#A66F91] hover:text-[#30213D] transition-colors whitespace-nowrap shrink-0"
          >
            How we index schemes
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-8 lg:grid-cols-4">
          {[
            { value: stats ? stats.totalSchemes : '—', label: strings.trust.schemes },
            { value: stats ? stats.statesCovered : '—', label: strings.trust.states },
            { value: stats ? stats.departmentsCount : '—', label: strings.trust.departments },
            { value: stats ? stats.officialSourcesCount : '—', label: strings.trust.sources },
          ].map((item) => (
            <div key={item.label} className="space-y-1.5">
              <p className="font-display tabular-nums text-4xl font-semibold tracking-tight text-[#30213D] sm:text-5xl">
                {item.value}
              </p>
              <p className="text-sm text-[#30213D]/68">{item.label}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[#E5C9D9]/70 pt-6 text-xs text-[#30213D]/65">
          <span className="font-semibold text-[#30213D]">Reference sources:</span>
          <a
            href="https://www.myscheme.gov.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-[#C9B8D8] underline-offset-4 hover:text-[#30213D]"
          >
            myScheme (myscheme.gov.in)
          </a>
          <a
            href="https://scholarships.gov.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-[#C9B8D8] underline-offset-4 hover:text-[#30213D]"
          >
            National Scholarship Portal
          </a>
          <a
            href="https://www.india.gov.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-[#C9B8D8] underline-offset-4 hover:text-[#30213D]"
          >
            National Portal of India
          </a>
          <span>Official Ministry & State Government Portals</span>
        </div>
      </section>

      {/* Opportunity Categories Preview */}
      <section className="bg-[#F8E6EF]/45 border-y border-[#E5C9D9]/80">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-display text-3xl font-semibold tracking-tight text-[#30213D]">
                Explore by life chapter
              </h2>
              <p className="mt-2 text-sm text-[#30213D]/70">
                Browse Central and State programmes arranged clearly around real citizen needs.
              </p>
            </div>
            <Link
              to="/discover"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#30213D] hover:text-[#A66F91] whitespace-nowrap shrink-0"
            >
              View full directory
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((cat) => (
              <Link
                key={cat.slug}
                to={`/discover?category=${encodeURIComponent(cat.slug)}`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[#E5C9D9] bg-[#FFF9FC] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#B99ACB] hover:shadow-md hover:shadow-[#30213D]/6"
              >
                <CategoryArt
                  slug={cat.slug}
                  imagePath={cat.imagePath}
                  alt={cat.name}
                  className="aspect-[4/3] w-full"
                />
                <div className="p-5">
                  <h3 className="font-display text-base font-semibold text-[#30213D] group-hover:text-[#5B3D70] transition-colors">
                    {cat.name}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#30213D]/68 line-clamp-2">
                    {cat.description}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Signature Platform Triad */}
      <section className="mx-auto max-w-7xl px-5 py-24 sm:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7 flex flex-col justify-between rounded-[2rem] bg-nivora-wash border border-[#E5C9D9] p-8 sm:p-11">
            <div>
              <Compass className="h-6 w-6 text-[#A66F91]" />
              <p className="mt-5 font-serif-accent text-xl italic text-[#A66F91]">
                Less searching. More relevant opportunities.
              </p>
              <h2 className="font-display mt-2 text-3xl font-semibold tracking-tight text-[#30213D] sm:text-4xl text-balance">
                The NIVORA Match
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#30213D]/78 sm:text-[15px]">
                Answer a few simple, privacy-conscious questions about your state, education,
                occupation, and income bracket. Our transparent rule-based engine compares them
                against structured scheme criteria and explains every preliminary match.
              </p>
            </div>
            <div className="mt-8">
              <Link
                to="/match"
                className="inline-flex items-center gap-2 rounded-xl bg-[#30213D] px-6 py-3 font-display text-sm font-semibold text-[#FFF9FC] transition-colors hover:bg-[#4B375D]"
              >
                Start eligibility check
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col gap-8">
            <div className="flex-1 rounded-[2rem] bg-nivora-plum p-8 text-[#FFF9FC]">
              <MessageSquareText className="h-6 w-6 text-[#E9DDF3]" />
              <h3 className="font-display mt-5 text-2xl font-semibold">Meet NOVA AI</h3>
              <p className="mt-3 text-sm leading-relaxed text-[#FFF9FC]/80">
                Ask questions naturally in any of 8 Indian languages. NOVA retrieves indexed
                scheme records first and cites official government portals.
              </p>
              <Link
                to="/nova"
                className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#F8E6EF] hover:text-[#FFF9FC]"
              >
                Open NOVA conversation
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="rounded-[2rem] border border-[#E5C9D9] bg-[#FFF9FC] p-8">
              <FileCheck2 className="h-6 w-6 text-[#A66F91]" />
              <h3 className="font-display mt-4 text-xl font-semibold text-[#30213D]">
                Document Compass
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#30213D]/72">
                Know what you need before you apply. Build printable preparation checklists
                without uploading personal identity documents.
              </p>
              <Link
                to="/documents"
                className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#30213D] hover:text-[#A66F91]"
              >
                Open Document Compass
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
