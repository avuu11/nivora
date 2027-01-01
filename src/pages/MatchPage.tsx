import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, CheckCircle2, ExternalLink, HelpCircle, MinusCircle, RotateCcw } from 'lucide-react';
import { api } from '../lib/api.ts';
import { useNivora } from '../context/NivoraContext.tsx';
import {
  AGE_RANGES,
  EDUCATION_LEVELS,
  INCOME_RANGES,
  INDIAN_STATES,
  OCCUPATIONS,
  SPECIAL_CONDITIONS,
} from '../shared/constants.ts';
import type { SchemeMatchEvaluation } from '../shared/eligibility.ts';

interface MatchResponse {
  potential: SchemeMatchEvaluation[];
  needs_info: SchemeMatchEvaluation[];
  unlikely: SchemeMatchEvaluation[];
}

export function MatchPage() {
  const { profile, firebaseUser, strings } = useNivora();
  const [step, setStep] = useState(0);
  const [ageRange, setAgeRange] = useState(profile?.ageRange ?? '');
  const [state, setState] = useState(profile?.state ?? '');
  const [district, setDistrict] = useState(profile?.district ?? '');
  const [occupation, setOccupation] = useState(profile?.occupation ?? '');
  const [education, setEducation] = useState(profile?.education ?? '');
  const [incomeRange, setIncomeRange] = useState(profile?.incomeRange ?? '');
  const [gender, setGender] = useState(profile?.gender ?? '');
  const [specialConditions, setSpecialConditions] = useState<string[]>(
    profile?.specialConditions ?? []
  );

  const [submitting, setSubmitting] = useState(false);
  const [results, setResults] = useState<MatchResponse | null>(null);
  const [activeGroup, setActiveGroup] = useState<'potential' | 'needs_info' | 'unlikely'>('potential');
  const [error, setError] = useState<string | null>(null);

  const toggleCondition = (val: string) => {
    setSpecialConditions((prev) =>
      prev.includes(val) ? prev.filter((c) => c !== val) : [...prev, val]
    );
  };

  const runMatch = async () => {
    setSubmitting(true);
    setError(null);
    try {
      const { data } = await api.post('/match', {
        ageRange: ageRange || null,
        state: state || null,
        district: district.trim() || null,
        occupation: occupation || null,
        education: education || null,
        incomeRange: incomeRange || null,
        gender: gender || null,
        specialConditions,
      });
      setResults(data.results);
      if (data.results.potential.length > 0) setActiveGroup('potential');
      else if (data.results.needs_info.length > 0) setActiveGroup('needs_info');
      else setActiveGroup('unlikely');
    } catch {
      setError('Could not evaluate eligibility right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const restart = () => {
    setResults(null);
    setStep(0);
  };

  const totalSteps = 5;

  return (
    <div className="bg-nivora-hero min-h-[82vh] py-14 px-5 sm:px-8">
      <div className="mx-auto max-w-4xl">
        <div className="text-center">
          <p className="font-serif-accent text-xl italic text-[#A66F91]">{strings.match.tagline}</p>
          <h1 className="font-display mt-2 text-balance text-4xl font-semibold tracking-tight text-[#30213D] sm:text-5xl">
            {results ? strings.match.resultsHeading : strings.match.title}
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-xs leading-relaxed text-[#30213D]/68">
            {strings.match.disclaimer}
          </p>
        </div>

        {!results ? (
          <div className="mt-10 rounded-[2rem] border border-[#E5C9D9] bg-[#FFF9FC]/96 p-7 shadow-xl shadow-[#30213D]/6 sm:p-10">
            {/* Progress Bar */}
            <div className="mb-8">
              <div className="mb-2 flex items-center justify-between text-xs text-[#30213D]/60">
                <span>Step {step + 1} of {totalSteps}</span>
                <span>Transparent rule-based check</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E9DDF3]">
                <div
                  className="h-full rounded-full bg-[#30213D] transition-all duration-300"
                  style={{ width: `${((step + 1) / totalSteps) * 100}%` }}
                />
              </div>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.22 }}
                className="min-h-[260px]"
              >
                {step === 0 && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="font-display text-2xl font-semibold text-[#30213D]">
                        Where are you based?
                      </h2>
                      <p className="mt-1 text-sm text-[#30213D]/68">
                        Many opportunities vary by State or Union Territory.
                      </p>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <label className="space-y-1.5 text-xs">
                        <span className="font-medium text-[#30213D]/75">State / UT</span>
                        <select
                          value={state}
                          onChange={(e) => setState(e.target.value)}
                          className="w-full rounded-xl border border-[#C9B8D8] bg-[#FFF9FC] px-3.5 py-3 text-sm"
                        >
                          <option value="">Select state or UT</option>
                          {INDIAN_STATES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="space-y-1.5 text-xs">
                        <span className="font-medium text-[#30213D]/75">District (optional)</span>
                        <input
                          value={district}
                          onChange={(e) => setDistrict(e.target.value)}
                          placeholder="e.g., Bengaluru Urban, Pune"
                          className="w-full rounded-xl border border-[#C9B8D8] bg-[#FFF9FC] px-3.5 py-3 text-sm"
                        />
                      </label>
                    </div>
                  </div>
                )}

                {step === 1 && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="font-display text-2xl font-semibold text-[#30213D]">
                        Your age range & applicant profile
                      </h2>
                      <p className="mt-1 text-sm text-[#30213D]/68">
                        Used only to align age-band and women-focused scheme rules.
                      </p>
                    </div>
                    <div className="grid gap-2.5 sm:grid-cols-3">
                      {AGE_RANGES.map((a) => (
                        <button
                          key={a.value}
                          type="button"
                          onClick={() => setAgeRange(a.value)}
                          className={`rounded-xl border px-4 py-3 text-sm font-medium transition-colors ${
                            ageRange === a.value
                              ? 'border-[#30213D] bg-[#30213D] text-[#FFF9FC]'
                              : 'border-[#E5C9D9] bg-[#FFF9FC] text-[#30213D] hover:bg-[#E9DDF3]/55'
                          }`}
                        >
                          {a.label}
                        </button>
                      ))}
                    </div>
                    <div className="pt-2">
                      <p className="mb-2 text-xs font-medium text-[#30213D]/70">
                        Gender (optional — helps highlight women-specific schemes)
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {[
                          { v: 'female', l: 'Female' },
                          { v: 'male', l: 'Male' },
                          { v: 'other', l: 'Other' },
                          { v: 'prefer_not_to_say', l: 'Prefer not to say' },
                        ].map((g) => (
                          <button
                            key={g.v}
                            type="button"
                            onClick={() => setGender(g.v)}
                            className={`rounded-lg border px-4 py-2 text-xs font-medium transition-colors ${
                              gender === g.v
                                ? 'border-[#30213D] bg-[#E9DDF3] text-[#30213D]'
                                : 'border-[#E5C9D9] bg-[#FFF9FC] text-[#30213D]/75 hover:bg-[#F8E6EF]'
                            }`}
                          >
                            {g.l}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="font-display text-2xl font-semibold text-[#30213D]">
                        What best describes your current journey?
                      </h2>
                    </div>
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      {OCCUPATIONS.map((occ) => (
                        <button
                          key={occ.value}
                          type="button"
                          onClick={() => setOccupation(occ.value)}
                          className={`rounded-xl border px-4 py-3 text-left text-sm font-medium transition-colors ${
                            occupation === occ.value
                              ? 'border-[#30213D] bg-[#30213D] text-[#FFF9FC]'
                              : 'border-[#E5C9D9] bg-[#FFF9FC] text-[#30213D] hover:bg-[#E9DDF3]/55'
                          }`}
                        >
                          {occ.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {step === 3 && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="font-display text-2xl font-semibold text-[#30213D]">
                        Education and annual family income
                      </h2>
                      <p className="mt-1 text-sm text-[#30213D]/68">
                        Approximate brackets are sufficient for preliminary guidance.
                      </p>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <label className="space-y-1.5 text-xs">
                        <span className="font-medium text-[#30213D]/75">Education level</span>
                        <select
                          value={education}
                          onChange={(e) => setEducation(e.target.value)}
                          className="w-full rounded-xl border border-[#C9B8D8] bg-[#FFF9FC] px-3.5 py-3 text-sm"
                        >
                          <option value="">Select education</option>
                          {EDUCATION_LEVELS.map((ed) => (
                            <option key={ed.value} value={ed.value}>
                              {ed.label}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="space-y-1.5 text-xs">
                        <span className="font-medium text-[#30213D]/75">
                          Annual family income range
                        </span>
                        <select
                          value={incomeRange}
                          onChange={(e) => setIncomeRange(e.target.value)}
                          className="w-full rounded-xl border border-[#C9B8D8] bg-[#FFF9FC] px-3.5 py-3 text-sm"
                        >
                          <option value="">Select range</option>
                          {INCOME_RANGES.map((inc) => (
                            <option key={inc.value} value={inc.value}>
                              {inc.label}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                  </div>
                )}

                {step === 4 && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="font-display text-2xl font-semibold text-[#30213D]">
                        Any household or scheme-specific conditions?
                      </h2>
                      <p className="mt-1 text-sm text-[#30213D]/68">
                        Select any that apply (completely optional).
                      </p>
                    </div>
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      {SPECIAL_CONDITIONS.map((cond) => {
                        const active = specialConditions.includes(cond.value);
                        return (
                          <button
                            key={cond.value}
                            type="button"
                            onClick={() => toggleCondition(cond.value)}
                            className={`rounded-xl border px-4 py-3 text-left text-xs font-medium transition-colors ${
                              active
                                ? 'border-[#30213D] bg-[#E9DDF3] text-[#30213D]'
                                : 'border-[#E5C9D9] bg-[#FFF9FC] text-[#30213D]/80 hover:bg-[#F8E6EF]'
                            }`}
                          >
                            {cond.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            {error && (
              <p className="mt-4 rounded-xl bg-[#F8E6EF] px-4 py-2.5 text-xs text-[#30213D]">
                {error}
              </p>
            )}

            <div className="mt-8 flex items-center justify-between border-t border-[#E5C9D9] pt-6">
              <button
                type="button"
                onClick={() => setStep((s) => Math.max(0, s - 1))}
                disabled={step === 0}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#C9B8D8] px-4 py-2.5 text-sm font-medium text-[#30213D] disabled:opacity-40"
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </button>

              {step < totalSteps - 1 ? (
                <button
                  type="button"
                  onClick={() => setStep((s) => Math.min(totalSteps - 1, s + 1))}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#30213D] px-6 py-2.5 font-display text-sm font-semibold text-[#FFF9FC] hover:bg-[#4B375D]"
                >
                  Next
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={runMatch}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#30213D] px-6 py-2.5 font-display text-sm font-semibold text-[#FFF9FC] hover:bg-[#4B375D] disabled:opacity-60"
                >
                  {submitting ? 'Evaluating…' : 'See preliminary matches'}
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="mt-10 space-y-6">
            {/* Summary Strip */}
            <div className="grid gap-4 sm:grid-cols-3">
              {[
                { key: 'potential' as const, label: strings.match.potential, count: results.potential.length, icon: CheckCircle2 },
                { key: 'needs_info' as const, label: strings.match.needsInfo, count: results.needs_info.length, icon: HelpCircle },
                { key: 'unlikely' as const, label: strings.match.unlikely, count: results.unlikely.length, icon: MinusCircle },
              ].map((tab) => {
                const Icon = tab.icon;
                const active = activeGroup === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveGroup(tab.key)}
                    className={`flex items-center justify-between rounded-2xl border p-5 text-left transition-all ${
                      active
                        ? 'border-[#30213D] bg-[#30213D] text-[#FFF9FC]'
                        : 'border-[#E5C9D9] bg-[#FFF9FC] text-[#30213D] hover:border-[#B99ACB]'
                    }`}
                  >
                    <div>
                      <p className="font-display tabular-nums text-3xl font-semibold">
                        {tab.count}
                      </p>
                      <p className={`mt-0.5 text-xs ${active ? 'text-[#E9DDF3]' : 'text-[#30213D]/68'}`}>
                        {tab.label}
                      </p>
                    </div>
                    <Icon className={`h-5 w-5 ${active ? 'text-[#E9DDF3]' : 'text-[#A66F91]'}`} />
                  </button>
                );
              })}
            </div>

            {firebaseUser && (
              <p className="text-center text-xs text-[#30213D]/60">
                This assessment has been saved to Your NIVORA Space.
              </p>
            )}

            <div className="space-y-4">
              {results[activeGroup].length === 0 ? (
                <div className="rounded-2xl border border-[#E5C9D9] bg-[#FFF9FC] p-10 text-center text-sm text-[#30213D]/70">
                  No schemes fell into this group based on the details provided.
                </div>
              ) : (
                results[activeGroup].map((item) => (
                  <article
                    key={item.scheme.slug}
                    className="rounded-2xl border border-[#E5C9D9] bg-[#FFF9FC] p-6"
                  >
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                      <div>
                        <p className="text-xs text-[#A66F91]">
                          Preliminary · {item.scheme.governmentLevel} · {item.scheme.departmentName}
                        </p>
                        <Link to={`/schemes/${item.scheme.slug}`}>
                          <h3 className="font-display mt-1 text-xl font-semibold text-[#30213D] hover:text-[#5B3D70]">
                            {item.scheme.name}
                          </h3>
                        </Link>
                        <p className="mt-2 max-w-2xl text-sm text-[#30213D]/75">
                          {item.scheme.summary}
                        </p>
                      </div>
                      <a
                        href={item.scheme.officialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#C9B8D8] px-3.5 py-2 text-xs font-semibold text-[#30213D] hover:bg-[#E9DDF3]/60 whitespace-nowrap shrink-0 self-start"
                      >
                        Official portal
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </div>

                    <div className="mt-5 grid gap-4 border-t border-[#E5C9D9]/80 pt-4 text-xs sm:grid-cols-2 lg:grid-cols-3">
                      {item.matchedCriteria.length > 0 && (
                        <div>
                          <p className="font-semibold text-[#30213D]">Matching criteria</p>
                          <ul className="mt-1.5 space-y-1 text-[#30213D]/75">
                            {item.matchedCriteria.map((c, i) => (
                              <li key={i}>• {c}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {item.unconfirmedCriteria.length > 0 && (
                        <div>
                          <p className="font-semibold text-[#A66F91]">Needs confirmation</p>
                          <ul className="mt-1.5 space-y-1 text-[#30213D]/75">
                            {item.unconfirmedCriteria.map((c, i) => (
                              <li key={i}>• {c}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {item.unmatchedCriteria.length > 0 && (
                        <div>
                          <p className="font-semibold text-[#30213D]/65">May not align</p>
                          <ul className="mt-1.5 space-y-1 text-[#30213D]/65">
                            {item.unmatchedCriteria.map((c, i) => (
                              <li key={i}>• {c}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>

                    <div className="mt-4 flex flex-wrap gap-4 text-xs font-semibold">
                      <Link
                        to={`/schemes/${item.scheme.slug}`}
                        className="text-[#30213D] hover:text-[#A66F91]"
                      >
                        Full scheme & documents →
                      </Link>
                      <Link
                        to={`/nova?focus=${encodeURIComponent(item.scheme.slug)}`}
                        className="text-[#A66F91] hover:text-[#30213D]"
                      >
                        Ask NOVA to explain →
                      </Link>
                    </div>
                  </article>
                ))
              )}
            </div>

            <div className="pt-4 text-center">
              <button
                type="button"
                onClick={restart}
                className="inline-flex items-center gap-2 rounded-xl border border-[#C9B8D8] bg-[#FFF9FC] px-5 py-2.5 text-xs font-semibold text-[#30213D] hover:bg-[#E9DDF3]/60"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Retake questionnaire
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
