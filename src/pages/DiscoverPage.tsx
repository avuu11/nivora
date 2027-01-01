import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { api } from '../lib/api.ts';
import { useNivora } from '../context/NivoraContext.tsx';
import {
  EDUCATION_LEVELS,
  INCOME_RANGES,
  INDIAN_STATES,
  OCCUPATIONS,
} from '../shared/constants.ts';
import { SchemeCard } from '../components/SchemeCard.tsx';
import type { SchemeRecord } from '../types.ts';

export function DiscoverPage() {
  const { categories, departments, strings } = useNivora();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get('q') ?? '');
  const [category, setCategory] = useState(searchParams.get('category') ?? 'all');
  const [level, setLevel] = useState(searchParams.get('level') ?? 'all');
  const [stateFilter, setStateFilter] = useState(searchParams.get('state') ?? 'all');
  const [department, setDepartment] = useState('all');
  const [occupation, setOccupation] = useState('all');
  const [education, setEducation] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [incomeCap, setIncomeCap] = useState('all');
  const [showFilters, setShowFilters] = useState(false);

  const [schemes, setSchemes] = useState<SchemeRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const paramQ = searchParams.get('q');
    const paramCat = searchParams.get('category');
    if (paramQ !== null && paramQ !== query) setQuery(paramQ);
    if (paramCat !== null && paramCat !== category) setCategory(paramCat);
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const params: Record<string, string> = {};
        if (query.trim()) params['q'] = query.trim();
        if (category !== 'all') params['category'] = category;
        if (level !== 'all') params['level'] = level;
        if (stateFilter !== 'all') params['state'] = stateFilter;
        if (department !== 'all') params['department'] = department;
        if (occupation !== 'all') params['occupation'] = occupation;
        if (education !== 'all') params['education'] = education;
        if (statusFilter !== 'all') params['status'] = statusFilter;
        if (incomeCap !== 'all') params['maxIncome'] = incomeCap;

        const { data } = await api.get('/schemes', { params });
        if (active) setSchemes(data.schemes ?? []);
      } catch {
        if (active) setError('Could not load schemes right now. Please refresh and try again.');
      } finally {
        if (active) setLoading(false);
      }
    }, 180);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [query, category, level, stateFilter, department, occupation, education, statusFilter, incomeCap]);

  const resetAll = () => {
    setQuery('');
    setCategory('all');
    setLevel('all');
    setStateFilter('all');
    setDepartment('all');
    setOccupation('all');
    setEducation('all');
    setStatusFilter('all');
    setIncomeCap('all');
    setSearchParams({});
  };

  const hasActiveFilters =
    query.trim() !== '' ||
    category !== 'all' ||
    level !== 'all' ||
    stateFilter !== 'all' ||
    department !== 'all' ||
    occupation !== 'all' ||
    education !== 'all' ||
    statusFilter !== 'all' ||
    incomeCap !== 'all';

  return (
    <div className="bg-[#FFF9FC] min-h-[80vh]">
      <section className="bg-nivora-wash border-b border-[#E5C9D9]">
        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
          <h1 className="font-display text-balance text-4xl font-semibold tracking-tight text-[#30213D] sm:text-5xl">
            {strings.discover.title}
          </h1>
          <p className="mt-3 max-w-2xl text-base text-[#30213D]/74">{strings.discover.subtitle}</p>

          {/* Search & Primary Level Controls */}
          <div className="mt-8 flex flex-col gap-3 lg:flex-row lg:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-[#A66F91]" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by scheme name, department, state, or benefit..."
                className="w-full rounded-xl border border-[#C9B8D8] bg-[#FFF9FC] py-3 pl-11 pr-4 text-sm text-[#30213D] placeholder:text-[#30213D]/45 focus:border-[#A66F91] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex rounded-xl bg-[#FFF9FC] border border-[#E5C9D9] p-1">
                {(['all', 'Central', 'State'] as const).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setLevel(lvl)}
                    className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      level === lvl
                        ? 'bg-[#30213D] text-[#FFF9FC]'
                        : 'text-[#30213D]/72 hover:text-[#30213D]'
                    }`}
                  >
                    {lvl === 'all' ? strings.discover.allLevels : lvl}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setShowFilters((v) => !v)}
                className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  showFilters
                    ? 'border-[#30213D] bg-[#E9DDF3] text-[#30213D]'
                    : 'border-[#C9B8D8] bg-[#FFF9FC] text-[#30213D] hover:bg-[#F8E6EF]'
                }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Filters
              </button>
            </div>
          </div>

          {/* Expandable Structured Filters */}
          {showFilters && (
            <div className="mt-5 grid gap-4 rounded-2xl border border-[#E5C9D9] bg-[#FFF9FC]/92 p-5 sm:grid-cols-2 lg:grid-cols-3">
              <label className="space-y-1.5 text-xs">
                <span className="font-medium text-[#30213D]/70">State / Union Territory</span>
                <select
                  value={stateFilter}
                  onChange={(e) => setStateFilter(e.target.value)}
                  className="w-full rounded-lg border border-[#C9B8D8] bg-[#FFF9FC] px-3 py-2 text-sm text-[#30213D]"
                >
                  <option value="all">All India</option>
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1.5 text-xs">
                <span className="font-medium text-[#30213D]/70">Department</span>
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full rounded-lg border border-[#C9B8D8] bg-[#FFF9FC] px-3 py-2 text-sm text-[#30213D]"
                >
                  <option value="all">All departments</option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.name}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1.5 text-xs">
                <span className="font-medium text-[#30213D]/70">Occupation</span>
                <select
                  value={occupation}
                  onChange={(e) => setOccupation(e.target.value)}
                  className="w-full rounded-lg border border-[#C9B8D8] bg-[#FFF9FC] px-3 py-2 text-sm text-[#30213D]"
                >
                  <option value="all">Any profile</option>
                  {OCCUPATIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1.5 text-xs">
                <span className="font-medium text-[#30213D]/70">Education</span>
                <select
                  value={education}
                  onChange={(e) => setEducation(e.target.value)}
                  className="w-full rounded-lg border border-[#C9B8D8] bg-[#FFF9FC] px-3 py-2 text-sm text-[#30213D]"
                >
                  <option value="all">Any education level</option>
                  {EDUCATION_LEVELS.map((e) => (
                    <option key={e.value} value={e.value}>
                      {e.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1.5 text-xs">
                <span className="font-medium text-[#30213D]/70">Income bracket</span>
                <select
                  value={incomeCap}
                  onChange={(e) => setIncomeCap(e.target.value)}
                  className="w-full rounded-lg border border-[#C9B8D8] bg-[#FFF9FC] px-3 py-2 text-sm text-[#30213D]"
                >
                  <option value="all">Any income</option>
                  {INCOME_RANGES.map((i) => (
                    <option key={i.value} value={String(i.maxInr)}>
                      {i.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1.5 text-xs">
                <span className="font-medium text-[#30213D]/70">Application cycle</span>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full rounded-lg border border-[#C9B8D8] bg-[#FFF9FC] px-3 py-2 text-sm text-[#30213D]"
                >
                  <option value="all">All cycles</option>
                  <option value="Rolling">Rolling (Year-round)</option>
                  <option value="Annual Cycle">Annual Cycle</option>
                  <option value="Open">Open</option>
                  <option value="Check Portal">Check Portal</option>
                </select>
              </label>
            </div>
          )}

          {/* Category Interactive Filter Row */}
          <div className="mt-6 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setCategory('all')}
              className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                category === 'all'
                  ? 'bg-[#30213D] text-[#FFF9FC]'
                  : 'bg-[#FFF9FC]/80 text-[#30213D]/78 hover:bg-[#FFF9FC] border border-[#E5C9D9]'
              }`}
            >
              {strings.discover.allCategories}
            </button>
            {categories.map((cat) => (
              <button
                key={cat.slug}
                type="button"
                onClick={() => setCategory(cat.slug)}
                className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  category === cat.slug
                    ? 'bg-[#30213D] text-[#FFF9FC]'
                    : 'bg-[#FFF9FC]/80 text-[#30213D]/78 hover:bg-[#FFF9FC] border border-[#E5C9D9]'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Results Grid */}
      <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8">
        <div className="mb-6 flex items-center justify-between gap-4">
          <p className="text-sm text-[#30213D]/70 tabular-nums">
            {loading ? 'Searching indexed schemes…' : `${schemes.length} opportunity records found`}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetAll}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A66F91] hover:text-[#30213D]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {strings.discover.resetFilters}
            </button>
          )}
        </div>

        {error && (
          <div className="rounded-xl border border-[#A66F91]/40 bg-[#F8E6EF] px-5 py-4 text-sm text-[#30213D]">
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((idx) => (
              <div
                key={idx}
                className="h-64 animate-pulse rounded-2xl border border-[#E5C9D9] bg-[#F8E6EF]/40"
              />
            ))}
          </div>
        ) : schemes.length === 0 ? (
          <div className="rounded-2xl border border-[#E5C9D9] bg-[#F8E6EF]/35 px-6 py-16 text-center">
            <p className="font-display text-lg font-semibold text-[#30213D]">
              {strings.discover.noResults}
            </p>
            <p className="mt-2 text-sm text-[#30213D]/68">
              Try widening your state or occupation filter, or ask NOVA AI to explore related options.
            </p>
            <button
              type="button"
              onClick={resetAll}
              className="mt-6 rounded-xl bg-[#30213D] px-5 py-2.5 text-xs font-semibold text-[#FFF9FC]"
            >
              {strings.discover.resetFilters}
            </button>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {schemes.map((scheme) => (
              <SchemeCard key={scheme.slug} scheme={scheme} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
