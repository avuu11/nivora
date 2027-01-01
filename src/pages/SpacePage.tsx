import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, Trash2 } from 'lucide-react';
import { api } from '../lib/api.ts';
import { useNivora } from '../context/NivoraContext.tsx';
import {
  AGE_RANGES,
  EDUCATION_LEVELS,
  INCOME_RANGES,
  INDIAN_STATES,
  OCCUPATIONS,
} from '../shared/constants.ts';
import { SchemeCard } from '../components/SchemeCard.tsx';
import type {
  AssessmentRecord,
  ConversationSummary,
  NotificationRecord,
  RecentSearchRecord,
  SchemeRecord,
} from '../types.ts';
import type { SchemeMatchEvaluation } from '../shared/eligibility.ts';

interface MePayload {
  savedSchemes: Array<{ savedId: number; savedAt: string; scheme: SchemeRecord }>;
  recentSearches: RecentSearchRecord[];
  assessments: AssessmentRecord[];
  conversations: ConversationSummary[];
  notifications: NotificationRecord[];
  recommendations: SchemeMatchEvaluation[];
}

export function SpacePage() {
  const { firebaseUser, profile, authLoading, signIn, signOutUser, refreshProfile, strings } =
    useNivora();
  const [data, setData] = useState<MePayload | null>(null);
  const [loading, setLoading] = useState(false);

  // Profile editor state
  const [stateVal, setStateVal] = useState('');
  const [ageVal, setAgeVal] = useState('');
  const [occVal, setOccVal] = useState('');
  const [eduVal, setEduVal] = useState('');
  const [incVal, setIncVal] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const navigate = useNavigate();

  const loadSpace = async () => {
    setLoading(true);
    try {
      const res = await api.get('/me');
      setData(res.data);
      const u = res.data.user;
      setStateVal(u.state ?? '');
      setAgeVal(u.ageRange ?? '');
      setOccVal(u.occupation ?? '');
      setEduVal(u.education ?? '');
      setIncVal(u.incomeRange ?? '');
    } catch {
      // handled cleanly
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (firebaseUser) loadSpace();
  }, [firebaseUser]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg('');
    try {
      await api.patch('/me', {
        state: stateVal || null,
        ageRange: ageVal || null,
        occupation: occVal || null,
        education: eduVal || null,
        incomeRange: incVal || null,
      });
      await refreshProfile();
      await loadSpace();
      setProfileMsg('Profile preferences updated.');
    } finally {
      setSavingProfile(false);
    }
  };

  const markRead = async (id: number) => {
    await api.patch(`/notifications/${id}/read`);
    setData((prev) =>
      prev
        ? {
            ...prev,
            notifications: prev.notifications.map((n) =>
              n.id === id ? { ...n, isRead: true } : n
            ),
          }
        : prev
    );
  };

  const handleDeleteAccount = async () => {
    await api.delete('/account');
    await signOutUser();
    navigate('/');
  };

  if (authLoading) {
    return (
      <div className="mx-auto max-w-5xl px-5 py-24 text-center text-sm text-[#30213D]/60">
        Loading your space…
      </div>
    );
  }

  if (!firebaseUser) {
    return (
      <div className="bg-nivora-hero min-h-[78vh] flex items-center justify-center px-5 py-20">
        <div className="max-w-lg rounded-[2rem] border border-[#E5C9D9] bg-[#FFF9FC] p-10 text-center shadow-xl shadow-[#30213D]/8">
          <h1 className="font-display text-3xl font-semibold text-[#30213D]">
            Your NIVORA Space
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#30213D]/72">
            Sign in with Google to save opportunities, revisit preliminary eligibility checks, keep
            Document Compass checklists synced, and access your NOVA conversations.
          </p>
          <button
            type="button"
            onClick={signIn}
            className="mt-7 rounded-xl bg-[#30213D] px-7 py-3 font-display text-sm font-semibold text-[#FFF9FC] hover:bg-[#4B375D]"
          >
            Sign in with Google
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#FFF9FC] min-h-[82vh] pb-20">
      <section className="bg-nivora-wash border-b border-[#E5C9D9]">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-14 sm:px-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs text-[#A66F91]">
              {profile?.displayName || firebaseUser.email}
              {profile?.role === 'admin' ? ' · Administrator' : ''}
            </p>
            <h1 className="font-display mt-2 text-balance text-3xl font-semibold tracking-tight text-[#30213D] sm:text-5xl">
              {strings.dashboard.greeting}
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {profile?.role === 'admin' && (
              <Link
                to="/studio"
                className="rounded-xl border border-[#B99ACB] bg-[#FFF9FC] px-4 py-2.5 text-xs font-semibold text-[#30213D] hover:bg-[#E9DDF3]"
              >
                Open NIVORA Studio
              </Link>
            )}
            <button
              type="button"
              onClick={signOutUser}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#C9B8D8] bg-[#FFF9FC] px-4 py-2.5 text-xs font-semibold text-[#30213D] hover:bg-[#F8E6EF]"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign out
            </button>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-14 px-5 pt-12 sm:px-8">
        {/* Recommendations */}
        <section>
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#30213D]">
                {strings.dashboard.recommendations}
              </h2>
              <p className="mt-1 text-xs text-[#30213D]/62">
                Preliminary suggestions aligned to the profile details you voluntarily shared.
              </p>
            </div>
            <Link to="/match" className="text-xs font-semibold text-[#A66F91] hover:text-[#30213D]">
              Update Match →
            </Link>
          </div>

          {loading ? (
            <div className="mt-6 grid gap-6 md:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-56 animate-pulse rounded-2xl bg-[#F8E6EF]/55" />
              ))}
            </div>
          ) : (
            <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {(data?.recommendations ?? []).slice(0, 3).map((rec) => (
                <SchemeCard key={rec.scheme.slug} scheme={rec.scheme as unknown as SchemeRecord} />
              ))}
            </div>
          )}
        </section>

        {/* Saved Opportunities */}
        <section className="border-t border-[#E5C9D9] pt-12">
          <h2 className="font-display text-2xl font-semibold text-[#30213D]">
            {strings.dashboard.saved}
          </h2>
          {data?.savedSchemes && data.savedSchemes.length > 0 ? (
            <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {data.savedSchemes.map((entry) => (
                <SchemeCard key={entry.scheme.slug} scheme={entry.scheme} />
              ))}
            </div>
          ) : (
            <p className="mt-3 text-sm text-[#30213D]/65">
              You haven’t saved any opportunities yet. Bookmark schemes on{' '}
              <Link to="/discover" className="font-semibold underline decoration-[#C9B8D8]">
                Discover
              </Link>{' '}
              to track them here.
            </p>
          )}
        </section>

        {/* Profile Overview + Activity Grid */}
        <section className="grid gap-8 border-t border-[#E5C9D9] pt-12 lg:grid-cols-12">
          <form
            onSubmit={handleSaveProfile}
            className="lg:col-span-5 rounded-2xl border border-[#E5C9D9] bg-[#F8E6EF]/35 p-6 space-y-4 h-fit"
          >
            <h2 className="font-display text-lg font-semibold text-[#30213D]">
              Personal profile (optional)
            </h2>
            <p className="text-xs text-[#30213D]/65">
              Used strictly for preliminary matching and NOVA context.
            </p>

            <label className="block space-y-1 text-xs">
              <span className="font-medium text-[#30213D]/75">State / UT</span>
              <select
                value={stateVal}
                onChange={(e) => setStateVal(e.target.value)}
                className="w-full rounded-lg border border-[#C9B8D8] bg-[#FFF9FC] px-3 py-2 text-sm"
              >
                <option value="">Not specified</option>
                {INDIAN_STATES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </label>

            <label className="block space-y-1 text-xs">
              <span className="font-medium text-[#30213D]/75">Age range</span>
              <select
                value={ageVal}
                onChange={(e) => setAgeVal(e.target.value)}
                className="w-full rounded-lg border border-[#C9B8D8] bg-[#FFF9FC] px-3 py-2 text-sm"
              >
                <option value="">Not specified</option>
                {AGE_RANGES.map((a) => (
                  <option key={a.value} value={a.value}>{a.label}</option>
                ))}
              </select>
            </label>

            <label className="block space-y-1 text-xs">
              <span className="font-medium text-[#30213D]/75">Occupation</span>
              <select
                value={occVal}
                onChange={(e) => setOccVal(e.target.value)}
                className="w-full rounded-lg border border-[#C9B8D8] bg-[#FFF9FC] px-3 py-2 text-sm"
              >
                <option value="">Not specified</option>
                {OCCUPATIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </label>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block space-y-1 text-xs">
                <span className="font-medium text-[#30213D]/75">Education</span>
                <select
                  value={eduVal}
                  onChange={(e) => setEduVal(e.target.value)}
                  className="w-full rounded-lg border border-[#C9B8D8] bg-[#FFF9FC] px-3 py-2 text-sm"
                >
                  <option value="">Not specified</option>
                  {EDUCATION_LEVELS.map((ed) => (
                    <option key={ed.value} value={ed.value}>{ed.label}</option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1 text-xs">
                <span className="font-medium text-[#30213D]/75">Income bracket</span>
                <select
                  value={incVal}
                  onChange={(e) => setIncVal(e.target.value)}
                  className="w-full rounded-lg border border-[#C9B8D8] bg-[#FFF9FC] px-3 py-2 text-sm"
                >
                  <option value="">Not specified</option>
                  {INCOME_RANGES.map((i) => (
                    <option key={i.value} value={i.value}>{i.label}</option>
                  ))}
                </select>
              </label>
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                type="submit"
                disabled={savingProfile}
                className="rounded-lg bg-[#30213D] px-5 py-2.5 text-xs font-semibold text-[#FFF9FC] hover:bg-[#4B375D]"
              >
                {savingProfile ? 'Saving…' : 'Save preferences'}
              </button>
              {profileMsg && <span className="text-xs text-[#A66F91]">{profileMsg}</span>}
            </div>
          </form>

          <div className="lg:col-span-7 space-y-8">
            {/* Notifications */}
            <div>
              <h2 className="font-display text-lg font-semibold text-[#30213D]">Notifications</h2>
              <div className="mt-3 divide-y divide-[#E5C9D9] rounded-2xl border border-[#E5C9D9] bg-[#FFF9FC]">
                {(data?.notifications ?? []).length === 0 ? (
                  <p className="p-5 text-xs text-[#30213D]/60">No notifications yet.</p>
                ) : (
                  data!.notifications.map((n) => (
                    <div key={n.id} className="flex items-start justify-between gap-4 p-4">
                      <div>
                        <p className={`text-sm ${n.isRead ? 'text-[#30213D]/65' : 'font-semibold text-[#30213D]'}`}>
                          {n.title}
                        </p>
                        <p className="mt-1 text-xs text-[#30213D]/68">{n.body}</p>
                      </div>
                      {!n.isRead && (
                        <button
                          type="button"
                          onClick={() => markRead(n.id)}
                          className="text-[11px] font-semibold text-[#A66F91] hover:text-[#30213D] shrink-0"
                        >
                          Mark read
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Eligibility Assessments & Recent Searches */}
            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <h3 className="font-display text-base font-semibold text-[#30213D]">
                  Recent eligibility checks
                </h3>
                <div className="mt-3 space-y-2">
                  {(data?.assessments ?? []).length === 0 ? (
                    <p className="text-xs text-[#30213D]/55">No checks recorded yet.</p>
                  ) : (
                    data!.assessments.map((a) => (
                      <div key={a.id} className="rounded-xl border border-[#E5C9D9] p-3.5 text-xs">
                        <p className="font-semibold text-[#30213D] tabular-nums">
                          {a.potentialCount} potential · {a.needsInfoCount} to confirm
                        </p>
                        <p className="mt-1 text-[#30213D]/55">
                          {new Date(a.createdAt).toLocaleDateString('en-IN')}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div>
                <h3 className="font-display text-base font-semibold text-[#30213D]">
                  Recent searches & NOVA
                </h3>
                <div className="mt-3 space-y-2">
                  {(data?.recentSearches ?? []).map((rs) => (
                    <Link
                      key={rs.id}
                      to={`/discover?q=${encodeURIComponent(rs.query)}`}
                      className="block rounded-xl border border-[#E5C9D9] px-3.5 py-2.5 text-xs text-[#30213D] hover:bg-[#F8E6EF]/60"
                    >
                      Search: {rs.query}
                    </Link>
                  ))}
                  {(data?.conversations ?? []).slice(0, 3).map((c) => (
                    <Link
                      key={c.id}
                      to="/nova"
                      className="block rounded-xl bg-[#E9DDF3]/55 px-3.5 py-2.5 text-xs text-[#30213D] hover:bg-[#E9DDF3]"
                    >
                      NOVA: {c.title}
                    </Link>
                  ))}
                  {(data?.recentSearches ?? []).length === 0 &&
                    (data?.conversations ?? []).length === 0 && (
                      <p className="text-xs text-[#30213D]/55">Activity will appear here.</p>
                    )}
                </div>
              </div>
            </div>

            {/* Privacy / Account Deletion */}
            <div className="rounded-2xl border border-[#E5C9D9] bg-[#FFF9FC] p-5">
              <h3 className="font-display text-sm font-semibold text-[#30213D]">
                Privacy & data control
              </h3>
              <p className="mt-1 text-xs text-[#30213D]/65">
                Delete your profile, saved schemes, checklists, eligibility history, and NOVA
                conversations permanently from NIVORA.
              </p>
              {!confirmDelete ? (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#A66F91] hover:text-[#30213D]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete my account data
                </button>
              ) : (
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleDeleteAccount}
                    className="rounded-lg bg-[#30213D] px-4 py-2 text-xs font-semibold text-[#FFF9FC]"
                  >
                    Confirm permanent deletion
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="text-xs text-[#30213D]/70 hover:text-[#30213D]"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
