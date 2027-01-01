import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  Check,
  ExternalLink,
  MessageSquareText,
  Printer,
} from 'lucide-react';
import { api } from '../lib/api.ts';
import { useNivora } from '../context/NivoraContext.tsx';
import { SchemeCard } from '../components/SchemeCard.tsx';
import type { SchemeRecord } from '../types.ts';

export function SchemeDetailPage() {
  const { slug } = useParams();
  const { firebaseUser, savedSlugs, toggleSave, getLocalizedScheme } = useNivora();
  const [scheme, setScheme] = useState<SchemeRecord | null>(null);
  const [related, setRelated] = useState<SchemeRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [checkedDocs, setCheckedDocs] = useState<string[]>([]);

  // Feedback form
  const [showFeedback, setShowFeedback] = useState(false);
  const [fbSubject, setFbSubject] = useState('');
  const [fbMessage, setFbMessage] = useState('');
  const [fbDone, setFbDone] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    api
      .get(`/schemes/${slug}`)
      .then(({ data }) => {
        if (!active) return;
        setScheme(data.scheme);
        setRelated(data.related ?? []);
      })
      .catch(() => {
        if (active) setError('We could not find this opportunity record.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  useEffect(() => {
    if (!slug) return;
    if (firebaseUser) {
      api
        .get(`/checklists/${slug}`)
        .then(({ data }) => setCheckedDocs(data.checkedDocs ?? []))
        .catch(() => {});
    } else {
      const local = window.localStorage.getItem(`nivora_docs_${slug}`);
      if (local) {
        try {
          setCheckedDocs(JSON.parse(local));
        } catch {
          setCheckedDocs([]);
        }
      } else {
        setCheckedDocs([]);
      }
    }
  }, [slug, firebaseUser]);

  const toggleDoc = async (docName: string) => {
    const next = checkedDocs.includes(docName)
      ? checkedDocs.filter((d) => d !== docName)
      : [...checkedDocs, docName];
    setCheckedDocs(next);
    if (firebaseUser && slug) {
      api.put(`/checklists/${slug}`, { checkedDocs: next }).catch(() => {});
    } else if (slug) {
      window.localStorage.setItem(`nivora_docs_${slug}`, JSON.stringify(next));
    }
  };

  const handleFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scheme) return;
    await api.post('/feedback', {
      schemeSlug: scheme.slug,
      subject: fbSubject.trim(),
      message: fbMessage.trim(),
    });
    setFbDone(true);
    setFbSubject('');
    setFbMessage('');
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-5 py-20 sm:px-8">
        <div className="h-10 w-64 animate-pulse rounded-lg bg-[#E9DDF3]" />
        <div className="mt-6 h-64 animate-pulse rounded-2xl bg-[#F8E6EF]/60" />
      </div>
    );
  }

  if (error || !scheme) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-24 text-center sm:px-8">
        <h1 className="font-display text-3xl font-semibold text-[#30213D]">Opportunity not found</h1>
        <p className="mt-3 text-sm text-[#30213D]/70">{error}</p>
        <Link
          to="/discover"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#30213D] px-5 py-3 text-sm font-semibold text-[#FFF9FC]"
        >
          Back to Discover
        </Link>
      </div>
    );
  }

  const localized = getLocalizedScheme(scheme);
  const isSaved = savedSlugs.has(scheme.slug);

  return (
    <div className="bg-[#FFF9FC] pb-20">
      {/* Header Band */}
      <section className="bg-nivora-wash border-b border-[#E5C9D9]">
        <div className="mx-auto max-w-5xl px-5 py-12 sm:px-8">
          <Link
            to="/discover"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#30213D]/70 hover:text-[#30213D]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All opportunities
          </Link>

          <div className="mt-5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#A66F91]">
            <span className="font-semibold">{scheme.governmentLevel} Government</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#30213D]/70">
              {scheme.statesCovered?.includes('ALL')
                ? 'All India'
                : scheme.statesCovered?.join(', ')}
            </span>
            <span aria-hidden="true">·</span>
            <span className="text-[#30213D]/70">{scheme.importantDates?.status}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums text-[#30213D]/60">
              Last checked {scheme.verificationDate}
            </span>
          </div>

          <h1 className="font-display mt-3 text-balance text-3xl font-semibold tracking-tight text-[#30213D] sm:text-5xl">
            {localized.name}
          </h1>
          <p className="mt-2 text-sm font-medium text-[#30213D]/68">{scheme.departmentName}</p>

          {localized.isTranslated && !localized.translationVerified && (
            <p className="mt-3 text-xs text-[#A66F91]">
              Translated summary shown · Detailed eligibility and official guidelines remain in English.
            </p>
          )}

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              to="/match"
              className="rounded-xl bg-[#30213D] px-5 py-3 font-display text-sm font-semibold text-[#FFF9FC] hover:bg-[#4B375D] transition-colors"
            >
              Check my preliminary eligibility
            </Link>
            <Link
              to={`/nova?focus=${encodeURIComponent(scheme.slug)}`}
              className="inline-flex items-center gap-2 rounded-xl border border-[#B99ACB] bg-[#FFF9FC] px-5 py-3 font-display text-sm font-semibold text-[#30213D] hover:bg-[#E9DDF3]/70 transition-colors"
            >
              <MessageSquareText className="h-4 w-4 text-[#A66F91]" />
              Ask NOVA about this scheme
            </Link>
            <button
              type="button"
              onClick={() => toggleSave(scheme.slug)}
              className={`inline-flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium transition-colors ${
                isSaved
                  ? 'border-[#30213D] bg-[#E9DDF3] text-[#30213D]'
                  : 'border-[#C9B8D8] bg-[#FFF9FC] text-[#30213D] hover:bg-[#F8E6EF]'
              }`}
            >
              <Bookmark className="h-4 w-4" fill={isSaved ? 'currentColor' : 'none'} />
              {isSaved ? 'Saved' : 'Save'}
            </button>
          </div>
        </div>
      </section>

      {/* 9-Section Structured Body */}
      <div className="mx-auto max-w-5xl space-y-12 px-5 pt-12 sm:px-8">
        {/* 1. Overview */}
        <section id="overview" className="border-b border-[#E5C9D9] pb-10">
          <h2 className="font-display text-2xl font-semibold text-[#30213D]">1. Overview</h2>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-[#30213D]/82">
            {localized.summary}
          </p>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#30213D]/74">
            {scheme.overview}
          </p>
        </section>

        {/* 2. Benefits */}
        <section id="benefits" className="border-b border-[#E5C9D9] pb-10">
          <h2 className="font-display text-2xl font-semibold text-[#30213D]">2. Benefits</h2>
          <ul className="mt-5 space-y-3 max-w-3xl">
            {(scheme.benefits ?? []).map((b, i) => (
              <li key={i} className="flex items-start gap-3 text-sm leading-relaxed text-[#30213D]/80">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#A66F91]" />
                <span>{b}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* 3. Eligibility */}
        <section id="eligibility" className="border-b border-[#E5C9D9] pb-10">
          <h2 className="font-display text-2xl font-semibold text-[#30213D]">3. Eligibility</h2>
          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-[#30213D]/80">
            {scheme.eligibilitySummary}
          </p>
          {scheme.eligibilityRules?.notes && (
            <p className="mt-3 rounded-xl bg-[#F8E6EF]/60 px-4 py-3 text-xs leading-relaxed text-[#30213D]/78 max-w-3xl">
              {scheme.eligibilityRules.notes}
            </p>
          )}
        </section>

        {/* 4. Required Documents (Document Compass Checklist) */}
        <section id="documents" className="border-b border-[#E5C9D9] pb-10">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#30213D]">
                4. Required documents · Document Compass
              </h2>
              <p className="mt-1 text-xs text-[#30213D]/62">
                Preparation checklist only. Never upload or share personal identity documents here.
              </p>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#C9B8D8] px-3.5 py-2 text-xs font-semibold text-[#30213D] hover:bg-[#F8E6EF] print:hidden self-start"
            >
              <Printer className="h-3.5 w-3.5" />
              Print checklist
            </button>
          </div>

          <div className="mt-6 divide-y divide-[#E5C9D9] rounded-2xl border border-[#E5C9D9] bg-[#FFF9FC]">
            {(scheme.documents ?? []).map((doc) => {
              const checked = checkedDocs.includes(doc.name);
              return (
                <div key={doc.name} className="flex items-start gap-4 p-5">
                  <button
                    type="button"
                    onClick={() => toggleDoc(doc.name)}
                    aria-label={`Mark ${doc.name} as ${checked ? 'not ready' : 'ready'}`}
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
                      checked
                        ? 'border-[#30213D] bg-[#30213D] text-[#FFF9FC]'
                        : 'border-[#B99ACB] bg-[#FFF9FC]'
                    }`}
                  >
                    {checked && <Check className="h-3.5 w-3.5" />}
                  </button>
                  <div className="flex-1">
                    <div className="flex flex-wrap items-baseline gap-2">
                      <h3
                        className={`font-display text-sm font-semibold ${
                          checked ? 'line-through text-[#30213D]/50' : 'text-[#30213D]'
                        }`}
                      >
                        {doc.name}
                      </h3>
                      <span className="text-[11px] text-[#A66F91]">
                        {doc.required ? 'Required' : 'Optional'}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#30213D]/72">{doc.purpose}</p>
                    <p className="mt-1 text-xs text-[#30213D]/58">
                      <span className="font-medium">Where to obtain:</span> {doc.whereToObtain}
                    </p>
                    {doc.guidanceUrl && (
                      <a
                        href={doc.guidanceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-[#A66F91] hover:text-[#30213D]"
                      >
                        Official guidance
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 5. Application Procedure */}
        <section id="procedure" className="border-b border-[#E5C9D9] pb-10">
          <h2 className="font-display text-2xl font-semibold text-[#30213D]">
            5. Application procedure
          </h2>
          <ol className="mt-5 space-y-4 max-w-3xl">
            {(scheme.applicationSteps ?? []).map((step, i) => (
              <li key={i} className="flex items-start gap-4 text-sm leading-relaxed text-[#30213D]/80">
                <span className="font-display tabular-nums text-xs font-semibold text-[#A66F91] pt-0.5 w-6 shrink-0">
                  0{i + 1}.
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </section>

        {/* 6 & 7 & 8. Dates, Official Links, Verification */}
        <section className="grid gap-8 border-b border-[#E5C9D9] pb-10 md:grid-cols-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#30213D]">6. Important dates</h2>
            <p className="mt-3 text-sm font-medium text-[#30213D]">
              {scheme.importantDates?.status}
            </p>
            <p className="mt-1 text-xs text-[#30213D]/68">
              Open: {scheme.importantDates?.openDate}
            </p>
            <p className="mt-0.5 text-xs text-[#30213D]/68">
              Deadline: {scheme.importantDates?.deadlineDate}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-[#30213D]/60">
              {scheme.importantDates?.note}
            </p>
          </div>

          <div>
            <h2 className="font-display text-lg font-semibold text-[#30213D]">7. Official links</h2>
            <p className="mt-3 text-xs text-[#30213D]/68">
              Always submit applications only through verified official government portals.
            </p>
            <div className="mt-4 flex flex-col items-start gap-2.5">
              <a
                href={scheme.officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#30213D] px-4 py-2.5 text-xs font-semibold text-[#FFF9FC] hover:bg-[#4B375D] transition-colors"
              >
                Visit official portal
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <a
                href="https://www.myscheme.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A66F91] underline decoration-[#C9B8D8] underline-offset-4 hover:text-[#30213D]"
              >
                Cross-check on myScheme
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>

          <div>
            <h2 className="font-display text-lg font-semibold text-[#30213D]">
              8. Verification details
            </h2>
            <p className="mt-3 text-xs leading-relaxed text-[#30213D]/72">
              Source: {scheme.sourceName}
            </p>
            <p className="mt-1 tabular-nums text-xs text-[#30213D]/62">
              Last checked: {scheme.verificationDate}
            </p>
            {scheme.isDemoRecord && (
              <p className="mt-2 text-xs text-[#A66F91]">
                Sample indexed record — confirm active guidelines before applying.
              </p>
            )}
            <button
              type="button"
              onClick={() => setShowFeedback((v) => !v)}
              className="mt-3 text-xs font-semibold underline decoration-[#C9B8D8] underline-offset-4 text-[#30213D]/78 hover:text-[#30213D]"
            >
              Report outdated info
            </button>
          </div>
        </section>

        {showFeedback && (
          <form
            onSubmit={handleFeedback}
            className="rounded-2xl border border-[#E5C9D9] bg-[#F8E6EF]/45 p-6 space-y-4"
          >
            <h3 className="font-display text-base font-semibold text-[#30213D]">
              Share a correction or update
            </h3>
            {fbDone ? (
              <p className="text-sm text-[#30213D]">
                Thank you. Our team will review your note inside NIVORA Studio.
              </p>
            ) : (
              <>
                <input
                  required
                  value={fbSubject}
                  onChange={(e) => setFbSubject(e.target.value)}
                  placeholder="Short summary (e.g., Updated academic deadline)"
                  className="w-full rounded-lg border border-[#C9B8D8] bg-[#FFF9FC] px-3.5 py-2.5 text-sm"
                />
                <textarea
                  required
                  rows={3}
                  value={fbMessage}
                  onChange={(e) => setFbMessage(e.target.value)}
                  placeholder="Tell us what should be reviewed and link to the official circular if available."
                  className="w-full rounded-lg border border-[#C9B8D8] bg-[#FFF9FC] px-3.5 py-2.5 text-sm"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-[#30213D] px-5 py-2.5 text-xs font-semibold text-[#FFF9FC]"
                >
                  Submit feedback
                </button>
              </>
            )}
          </form>
        )}

        {/* 9. Related Opportunities */}
        {related.length > 0 && (
          <section>
            <h2 className="font-display text-2xl font-semibold text-[#30213D]">
              9. Related opportunities
            </h2>
            <div className="mt-6 grid gap-6 md:grid-cols-3">
              {related.map((r) => (
                <SchemeCard key={r.slug} scheme={r} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
