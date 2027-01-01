import { useState } from 'react';
import { api } from '../lib/api.ts';
import { useNivora } from '../context/NivoraContext.tsx';
import { ABOUT_VISUAL_PATH } from '../shared/constants.ts';

export function AboutPage() {
  const { strings } = useNivora();
  const [imgFailed, setImgFailed] = useState(false);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.post('/feedback', { subject: subject.trim(), message: message.trim() });
    setSubmitted(true);
    setSubject('');
    setMessage('');
  };

  return (
    <div className="bg-[#FFF9FC]">
      <section className="bg-nivora-hero border-b border-[#E5C9D9]">
        <div className="mx-auto max-w-5xl px-5 py-20 sm:px-8">
          <p className="font-serif-accent text-xl italic text-[#A66F91]">The story behind NIVORA</p>
          <h1 className="font-display mt-3 text-balance text-4xl font-semibold tracking-tight text-[#30213D] sm:text-5xl">
            {strings.about.heading}
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#30213D]/78">
            Public welfare schemes across India open doors to education, livelihoods, healthcare,
            housing, and enterprise — yet citizens often have to navigate dozens of scattered PDFs
            and departmental portals to learn what applies to them.
          </p>

          <div className="mt-10 overflow-hidden rounded-[2rem] border border-[#FFF9FC] bg-[#E9DDF3] aspect-[16/9]">
            {!imgFailed ? (
              <img
                src={ABOUT_VISUAL_PATH}
                alt="Minimalist frosted glass colonnade opening toward misty lavender daylight"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="h-full w-full bg-gradient-to-br from-[#E9DDF3] via-[#F8E6EF] to-[#C9B8D8]" />
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl space-y-14 px-5 py-20 sm:px-8">
        <div className="grid gap-10 md:grid-cols-2">
          <div>
            <p className="text-xs font-semibold text-[#A66F91]">{strings.about.missionLabel}</p>
            <p className="font-serif-accent mt-3 text-3xl italic leading-snug text-[#30213D]">
              “{strings.about.mission}”
            </p>
          </div>
          <div className="space-y-4 text-sm leading-relaxed text-[#30213D]/78">
            <p>
              NIVORA organises Central and State initiatives into structured, readable records with
              transparent eligibility rules, document preparation guides, and direct links to
              official government sources.
            </p>
            <p>
              Our AI companion, NOVA, retrieves indexed scheme records before responding so citizens
              receive grounded explanations in their preferred Indian language — while clearly
              flagging what still needs verification on an official portal.
            </p>
          </div>
        </div>

        <div className="grid gap-8 border-y border-[#E5C9D9] py-12 sm:grid-cols-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#30213D]">
              01. Transparent Rules
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#30213D]/72">
              The NIVORA Match runs deterministic comparisons against structured criteria. AI helps
              explain results — never fabricate eligibility.
            </p>
          </div>
          <div>
            <h2 className="font-display text-lg font-semibold text-[#30213D]">
              02. Multilingual Dignity
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#30213D]/72">
              Built for English, Hindi, Kannada, Tamil, Telugu, Malayalam, Marathi, and Bengali —
              and always honest about content awaiting local translation.
            </p>
          </div>
          <div>
            <h2 className="font-display text-lg font-semibold text-[#30213D]">
              03. Privacy First
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#30213D]/72">
              Document Compass provides preparation checklists without collecting identity numbers
              or document uploads. Users can permanently delete their data anytime.
            </p>
          </div>
        </div>

        <div className="rounded-2xl bg-[#F8E6EF]/60 border border-[#E5C9D9] p-6 text-sm leading-relaxed text-[#30213D]/80">
          <span className="font-semibold text-[#30213D]">Important notice: </span>
          {strings.about.disclaimer}
        </div>

        <form onSubmit={handleSubmit} className="max-w-2xl space-y-4">
          <h2 className="font-display text-2xl font-semibold text-[#30213D]">
            Send feedback or suggest a scheme
          </h2>
          {submitted ? (
            <p className="rounded-xl bg-[#E9DDF3]/60 px-4 py-3 text-sm text-[#30213D]">
              Thank you for helping keep NIVORA accurate and useful.
            </p>
          ) : (
            <>
              <input
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Subject"
                className="w-full rounded-xl border border-[#C9B8D8] bg-[#FFF9FC] px-4 py-3 text-sm"
              />
              <textarea
                required
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share feedback, a state scheme we should index, or an official link update."
                className="w-full rounded-xl border border-[#C9B8D8] bg-[#FFF9FC] px-4 py-3 text-sm"
              />
              <button
                type="submit"
                className="rounded-xl bg-[#30213D] px-6 py-3 font-display text-sm font-semibold text-[#FFF9FC] hover:bg-[#4B375D]"
              >
                Submit note
              </button>
            </>
          )}
        </form>
      </section>
    </div>
  );
}
