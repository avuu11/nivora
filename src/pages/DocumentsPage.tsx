import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, ExternalLink, Printer } from 'lucide-react';
import { api } from '../lib/api.ts';
import { useNivora } from '../context/NivoraContext.tsx';
import type { SchemeRecord } from '../types.ts';

export function DocumentsPage() {
  const { firebaseUser } = useNivora();
  const [schemes, setSchemes] = useState<SchemeRecord[]>([]);
  const [selectedSlug, setSelectedSlug] = useState<string>('');
  const [checkedDocs, setCheckedDocs] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/schemes')
      .then(({ data }) => {
        const list: SchemeRecord[] = data.schemes ?? [];
        setSchemes(list);
        if (list.length > 0) setSelectedSlug(list[0].slug);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selectedSlug) return;
    if (firebaseUser) {
      api
        .get(`/checklists/${selectedSlug}`)
        .then(({ data }) => setCheckedDocs(data.checkedDocs ?? []))
        .catch(() => setCheckedDocs([]));
    } else {
      const local = window.localStorage.getItem(`nivora_docs_${selectedSlug}`);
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
  }, [selectedSlug, firebaseUser]);

  const activeScheme = schemes.find((s) => s.slug === selectedSlug) ?? null;

  const toggleDoc = (docName: string) => {
    const next = checkedDocs.includes(docName)
      ? checkedDocs.filter((d) => d !== docName)
      : [...checkedDocs, docName];
    setCheckedDocs(next);
    if (firebaseUser && selectedSlug) {
      api.put(`/checklists/${selectedSlug}`, { checkedDocs: next }).catch(() => {});
    } else if (selectedSlug) {
      window.localStorage.setItem(`nivora_docs_${selectedSlug}`, JSON.stringify(next));
    }
  };

  const docs = activeScheme?.documents ?? [];
  const completedCount = docs.filter((d) => checkedDocs.includes(d.name)).length;

  return (
    <div className="bg-[#FFF9FC] min-h-[80vh]">
      <section className="bg-nivora-wash border-b border-[#E5C9D9]">
        <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8">
          <p className="font-serif-accent text-xl italic text-[#A66F91]">
            Know what you need before you apply.
          </p>
          <h1 className="font-display mt-2 text-4xl font-semibold tracking-tight text-[#30213D] sm:text-5xl">
            Document Compass
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#30213D]/74">
            Select an opportunity to review required and optional documents, understand each
            document’s purpose, and prepare a simple printable checklist. NIVORA never asks you to
            upload identity documents or sensitive numbers.
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-8 px-5 py-12 sm:px-8 lg:grid-cols-12">
        <div className="lg:col-span-4 space-y-2 print:hidden">
          <p className="mb-3 text-xs font-semibold text-[#30213D]/60">Choose an opportunity</p>
          {loading ? (
            <div className="space-y-2">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="h-12 animate-pulse rounded-xl bg-[#F8E6EF]" />
              ))}
            </div>
          ) : (
            <div className="space-y-1.5 max-h-[62vh] overflow-y-auto pr-1">
              {schemes.map((s) => (
                <button
                  key={s.slug}
                  type="button"
                  onClick={() => setSelectedSlug(s.slug)}
                  className={`w-full rounded-xl border px-4 py-3 text-left transition-colors ${
                    selectedSlug === s.slug
                      ? 'border-[#30213D] bg-[#30213D] text-[#FFF9FC]'
                      : 'border-[#E5C9D9] bg-[#FFF9FC] text-[#30213D] hover:bg-[#F8E6EF]/70'
                  }`}
                >
                  <p className="font-display text-sm font-semibold line-clamp-1">{s.name}</p>
                  <p
                    className={`mt-0.5 text-[11px] ${
                      selectedSlug === s.slug ? 'text-[#E9DDF3]' : 'text-[#30213D]/55'
                    }`}
                  >
                    {s.documents.length} items · {s.governmentLevel}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-8">
          {activeScheme && (
            <div className="rounded-2xl border border-[#E5C9D9] bg-[#FFF9FC] p-6 sm:p-8">
              <div className="flex flex-col gap-4 border-b border-[#E5C9D9] pb-6 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-xs text-[#A66F91]">
                    {activeScheme.governmentLevel} · {activeScheme.departmentName}
                  </p>
                  <h2 className="font-display mt-1 text-2xl font-semibold text-[#30213D]">
                    {activeScheme.name}
                  </h2>
                  <p className="mt-2 tabular-nums text-xs text-[#30213D]/65">
                    {completedCount} of {docs.length} documents marked ready
                    {firebaseUser ? ' · Synced to your space' : ' · Saved on this device'}
                  </p>
                </div>
                <div className="flex items-center gap-2 print:hidden">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#C9B8D8] px-3.5 py-2 text-xs font-semibold text-[#30213D] hover:bg-[#F8E6EF]"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    Print
                  </button>
                  <Link
                    to={`/schemes/${activeScheme.slug}`}
                    className="rounded-lg bg-[#30213D] px-3.5 py-2 text-xs font-semibold text-[#FFF9FC]"
                  >
                    Scheme guide
                  </Link>
                </div>
              </div>

              <div className="mt-4 divide-y divide-[#E5C9D9]">
                {docs.map((doc) => {
                  const checked = checkedDocs.includes(doc.name);
                  return (
                    <div key={doc.name} className="flex items-start gap-4 py-5">
                      <button
                        type="button"
                        onClick={() => toggleDoc(doc.name)}
                        aria-label={`Toggle ${doc.name}`}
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
                        <p className="mt-1 text-xs leading-relaxed text-[#30213D]/74">
                          {doc.purpose}
                        </p>
                        <p className="mt-1 text-xs text-[#30213D]/60">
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
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
