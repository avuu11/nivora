import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff, Pencil, Plus, Trash2 } from 'lucide-react';
import { api, getApiErrorMessage } from '../lib/api.ts';
import { useNivora } from '../context/NivoraContext.tsx';
import type {
  AuditLogRecord,
  CategoryRecord,
  DepartmentRecord,
  FeedbackEntryRecord,
  SchemeRecord,
} from '../types.ts';

interface AdminOverview {
  analytics: {
    totalSchemes: number;
    publishedSchemes: number;
    draftSchemes: number;
    departmentsCount: number;
    registeredUsers: number;
    openFeedback: number;
  };
  schemes: SchemeRecord[];
  categories: CategoryRecord[];
  departments: DepartmentRecord[];
  feedback: FeedbackEntryRecord[];
  auditLogs: AuditLogRecord[];
}

const emptyForm = () => ({
  slug: '',
  name: '',
  departmentName: '',
  categorySlug: 'education',
  governmentLevel: 'Central' as 'Central' | 'State',
  statesCovered: 'ALL',
  summary: '',
  overview: '',
  benefitLine: '',
  eligibilitySummary: '',
  officialUrl: 'https://',
  sourceName: '',
  verificationDate: new Date().toISOString().slice(0, 10),
  status: 'Rolling' as 'Open' | 'Annual Cycle' | 'Rolling' | 'Check Portal',
  published: true,
  isDemoRecord: false,
});

export function AdminStudioPage() {
  const { firebaseUser, profile, authLoading, refreshMeta } = useNivora();
  const [data, setData] = useState<AdminOverview | null>(null);
  const [tab, setTab] = useState<'schemes' | 'feedback' | 'departments' | 'audit'>('schemes');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Create / Edit scheme form
  const [creating, setCreating] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);

  const loadOverview = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/admin/overview');
      setData(res.data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not load NIVORA Studio.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (firebaseUser && profile?.role === 'admin') {
      loadOverview();
    }
  }, [firebaseUser, profile?.role]);

  const startEdit = (scheme: SchemeRecord) => {
    setEditingId(scheme.id);
    setForm({
      slug: scheme.slug,
      name: scheme.name,
      departmentName: scheme.departmentName,
      categorySlug: scheme.categorySlug,
      governmentLevel: scheme.governmentLevel === 'State' ? 'State' : 'Central',
      statesCovered: (scheme.statesCovered ?? ['ALL']).join(', '),
      summary: scheme.summary,
      overview: scheme.overview,
      benefitLine: (scheme.benefits ?? []).join('\n'),
      eligibilitySummary: scheme.eligibilitySummary,
      officialUrl: scheme.officialUrl,
      sourceName: scheme.sourceName,
      verificationDate: scheme.verificationDate,
      status: scheme.importantDates?.status ?? 'Rolling',
      published: scheme.published,
      isDemoRecord: scheme.isDemoRecord,
    });
    setCreating(true);
  };

  const handleSaveScheme = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const existing = editingId ? data?.schemes.find((s) => s.id === editingId) : undefined;
    const payload = {
      slug: form.slug.trim().toLowerCase(),
      name: form.name.trim(),
      departmentName: form.departmentName.trim(),
      categorySlug: form.categorySlug,
      governmentLevel: form.governmentLevel,
      statesCovered: form.statesCovered
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      summary: form.summary.trim(),
      overview: form.overview.trim(),
      benefits: form.benefitLine
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      eligibilitySummary: form.eligibilitySummary.trim(),
      eligibilityRules: existing?.eligibilityRules ?? {
        states: form.statesCovered.split(',').map((s) => s.trim()).filter(Boolean),
      },
      documents: existing?.documents ?? [],
      applicationSteps: existing?.applicationSteps ?? [
        'Verify details and submit directly on the official portal.',
      ],
      importantDates: {
        status: form.status,
        openDate: existing?.importantDates?.openDate ?? 'Refer to official portal',
        deadlineDate: existing?.importantDates?.deadlineDate ?? 'Check active circular',
        note: existing?.importantDates?.note ?? 'Managed via NIVORA Studio.',
      },
      officialUrl: form.officialUrl.trim(),
      sourceName: form.sourceName.trim(),
      verificationDate: form.verificationDate,
      published: form.published,
      isDemoRecord: form.isDemoRecord,
    };
    try {
      if (editingId) {
        await api.put(`/admin/schemes/${editingId}`, payload);
      } else {
        await api.post('/admin/schemes', payload);
      }
      setCreating(false);
      setEditingId(null);
      setForm(emptyForm());
      await loadOverview();
      await refreshMeta();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not save scheme. Check all required fields.'));
    }
  };

  const togglePublish = async (scheme: SchemeRecord) => {
    await api.patch(`/admin/schemes/${scheme.id}/publish`, { published: !scheme.published });
    await loadOverview();
    await refreshMeta();
  };

  const deleteScheme = async (id: number) => {
    await api.delete(`/admin/schemes/${id}`);
    await loadOverview();
    await refreshMeta();
  };

  const updateFeedbackStatus = async (id: number, status: 'open' | 'reviewed' | 'resolved') => {
    await api.patch(`/admin/feedback/${id}`, { status });
    await loadOverview();
  };

  if (authLoading) {
    return (
      <div className="mx-auto max-w-5xl px-5 py-24 text-center text-sm text-[#30213D]/60">
        Verifying administrator access…
      </div>
    );
  }

  if (!firebaseUser) {
    return (
      <div className="mx-auto max-w-lg px-5 py-24 text-center">
        <h1 className="font-display text-3xl font-semibold text-[#30213D]">NIVORA Studio</h1>
        <p className="mt-3 text-sm text-[#30213D]/70">
          Authorised administrators only. Sign in to access governance, scheme publishing, and
          audit workflows.
        </p>
        <Link
          to="/login"
          state={{ from: '/studio' }}
          className="mt-6 inline-flex rounded-xl bg-[#30213D] px-6 py-3 text-sm font-semibold text-[#FFF9FC]"
        >
          Sign in to NIVORA
        </Link>
      </div>
    );
  }

  if (profile?.role !== 'admin') {
    return (
      <div className="mx-auto max-w-lg px-5 py-24 text-center">
        <h1 className="font-display text-3xl font-semibold text-[#30213D]">Access restricted</h1>
        <p className="mt-3 text-sm text-[#30213D]/70">
          Your account does not hold administrator privileges for NIVORA Studio. Public accounts
          cannot self-assign administrative roles.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-[#FFF9FC] min-h-[82vh] pb-20">
      <section className="bg-nivora-wash border-b border-[#E5C9D9]">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-12 sm:px-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold text-[#A66F91]">Administrative Control Centre</p>
            <h1 className="font-display mt-1 text-4xl font-semibold text-[#30213D]">
              NIVORA Studio
            </h1>
          </div>
          <button
            type="button"
            onClick={() => {
              if (creating) {
                setCreating(false);
                setEditingId(null);
                setForm(emptyForm());
              } else {
                setEditingId(null);
                setForm(emptyForm());
                setCreating(true);
              }
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-[#30213D] px-5 py-2.5 text-xs font-semibold text-[#FFF9FC] hover:bg-[#4B375D] self-start"
          >
            <Plus className="h-4 w-4" />
            {creating ? 'Close form' : 'Create scheme'}
          </button>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-8 px-5 pt-10 sm:px-8">
        {error && (
          <div className="rounded-xl border border-[#A66F91]/50 bg-[#F8E6EF] px-4 py-3 text-xs text-[#30213D]">
            {error}
          </div>
        )}

        {/* Analytics */}
        {data && (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-6">
            {[
              { label: 'Total schemes', value: data.analytics.totalSchemes },
              { label: 'Published', value: data.analytics.publishedSchemes },
              { label: 'Drafts', value: data.analytics.draftSchemes },
              { label: 'Departments', value: data.analytics.departmentsCount },
              { label: 'Registered users', value: data.analytics.registeredUsers },
              { label: 'Open feedback', value: data.analytics.openFeedback },
            ].map((m) => (
              <div
                key={m.label}
                className="rounded-xl border border-[#E5C9D9] bg-[#FFF9FC] p-4"
              >
                <p className="font-display tabular-nums text-2xl font-semibold text-[#30213D]">
                  {m.value}
                </p>
                <p className="mt-0.5 text-[11px] text-[#30213D]/60">{m.label}</p>
              </div>
            ))}
          </div>
        )}

        {/* Scheme Creation / Editing Form */}
        {creating && (
          <form
            onSubmit={handleSaveScheme}
            className="rounded-2xl border border-[#E5C9D9] bg-[#F8E6EF]/40 p-6 space-y-4"
          >
            <h2 className="font-display text-lg font-semibold text-[#30213D]">
              {editingId ? 'Edit scheme record' : 'Create new scheme record'}
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <input
                required
                placeholder="Slug (e.g., pm-example-2026)"
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                className="rounded-lg border border-[#C9B8D8] bg-[#FFF9FC] px-3 py-2 text-xs"
              />
              <input
                required
                placeholder="Official scheme name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="rounded-lg border border-[#C9B8D8] bg-[#FFF9FC] px-3 py-2 text-xs"
              />
              <input
                required
                placeholder="Government department"
                value={form.departmentName}
                onChange={(e) => setForm({ ...form, departmentName: e.target.value })}
                className="rounded-lg border border-[#C9B8D8] bg-[#FFF9FC] px-3 py-2 text-xs"
              />
              <select
                value={form.categorySlug}
                onChange={(e) => setForm({ ...form, categorySlug: e.target.value })}
                className="rounded-lg border border-[#C9B8D8] bg-[#FFF9FC] px-3 py-2 text-xs"
              >
                {(data?.categories ?? []).map((c) => (
                  <option key={c.slug} value={c.slug}>{c.name}</option>
                ))}
              </select>
              <select
                value={form.governmentLevel}
                onChange={(e) => setForm({ ...form, governmentLevel: e.target.value as 'Central' | 'State' })}
                className="rounded-lg border border-[#C9B8D8] bg-[#FFF9FC] px-3 py-2 text-xs"
              >
                <option value="Central">Central</option>
                <option value="State">State</option>
              </select>
              <input
                required
                placeholder="States (ALL or Karnataka, Kerala)"
                value={form.statesCovered}
                onChange={(e) => setForm({ ...form, statesCovered: e.target.value })}
                className="rounded-lg border border-[#C9B8D8] bg-[#FFF9FC] px-3 py-2 text-xs"
              />
              <input
                required
                placeholder="Official portal URL (https://...)"
                value={form.officialUrl}
                onChange={(e) => setForm({ ...form, officialUrl: e.target.value })}
                className="rounded-lg border border-[#C9B8D8] bg-[#FFF9FC] px-3 py-2 text-xs"
              />
              <input
                required
                placeholder="Source name"
                value={form.sourceName}
                onChange={(e) => setForm({ ...form, sourceName: e.target.value })}
                className="rounded-lg border border-[#C9B8D8] bg-[#FFF9FC] px-3 py-2 text-xs"
              />
              <input
                type="date"
                value={form.verificationDate}
                onChange={(e) => setForm({ ...form, verificationDate: e.target.value })}
                className="rounded-lg border border-[#C9B8D8] bg-[#FFF9FC] px-3 py-2 text-xs"
              />
            </div>

            <textarea
              required
              rows={2}
              placeholder="Concise summary"
              value={form.summary}
              onChange={(e) => setForm({ ...form, summary: e.target.value })}
              className="w-full rounded-lg border border-[#C9B8D8] bg-[#FFF9FC] px-3 py-2 text-xs"
            />
            <textarea
              required
              rows={3}
              placeholder="Detailed overview"
              value={form.overview}
              onChange={(e) => setForm({ ...form, overview: e.target.value })}
              className="w-full rounded-lg border border-[#C9B8D8] bg-[#FFF9FC] px-3 py-2 text-xs"
            />
            <textarea
              required
              rows={2}
              placeholder="Key benefits (one per line)"
              value={form.benefitLine}
              onChange={(e) => setForm({ ...form, benefitLine: e.target.value })}
              className="w-full rounded-lg border border-[#C9B8D8] bg-[#FFF9FC] px-3 py-2 text-xs"
            />
            <textarea
              required
              rows={2}
              placeholder="Eligibility summary"
              value={form.eligibilitySummary}
              onChange={(e) => setForm({ ...form, eligibilitySummary: e.target.value })}
              className="w-full rounded-lg border border-[#C9B8D8] bg-[#FFF9FC] px-3 py-2 text-xs"
            />

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-5">
                <label className="inline-flex items-center gap-2 text-xs text-[#30213D]">
                  <input
                    type="checkbox"
                    checked={form.published}
                    onChange={(e) => setForm({ ...form, published: e.target.checked })}
                  />
                  Publish immediately
                </label>
                <label className="inline-flex items-center gap-2 text-xs text-[#30213D]/75">
                  <input
                    type="checkbox"
                    checked={form.isDemoRecord}
                    onChange={(e) => setForm({ ...form, isDemoRecord: e.target.checked })}
                  />
                  Mark as sample / preview record
                </label>
              </div>
              <button
                type="submit"
                className="rounded-lg bg-[#30213D] px-5 py-2.5 text-xs font-semibold text-[#FFF9FC]"
              >
                {editingId ? 'Save changes' : 'Save scheme'}
              </button>
            </div>
          </form>
        )}

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-[#E5C9D9] pb-3">
          {([
            { id: 'schemes', label: 'Schemes & Publishing' },
            { id: 'departments', label: 'Departments' },
            { id: 'feedback', label: 'Feedback Review' },
            { id: 'audit', label: 'Audit History' },
          ] as const).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                tab === t.id
                  ? 'bg-[#30213D] text-[#FFF9FC]'
                  : 'text-[#30213D]/70 hover:bg-[#F8E6EF]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {loading && !data ? (
          <div className="h-48 animate-pulse rounded-2xl bg-[#F8E6EF]/50" />
        ) : (
          <>
            {tab === 'schemes' && data && (
              <div className="overflow-x-auto rounded-2xl border border-[#E5C9D9] bg-[#FFF9FC]">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#E5C9D9] bg-[#F8E6EF]/40 text-[#30213D]/70">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Scheme</th>
                      <th className="px-4 py-3 font-semibold">Level</th>
                      <th className="px-4 py-3 font-semibold">Category</th>
                      <th className="px-4 py-3 font-semibold">Verified</th>
                      <th className="px-4 py-3 font-semibold">Status</th>
                      <th className="px-4 py-3 text-right font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5C9D9]/70">
                    {data.schemes.map((s) => (
                      <tr key={s.id} className="hover:bg-[#F8E6EF]/25">
                        <td className="px-4 py-3 font-medium text-[#30213D]">{s.name}</td>
                        <td className="px-4 py-3 text-[#30213D]/70">{s.governmentLevel}</td>
                        <td className="px-4 py-3 text-[#30213D]/70">{s.categorySlug}</td>
                        <td className="px-4 py-3 tabular-nums text-[#30213D]/60">
                          {s.verificationDate}
                        </td>
                        <td className="px-4 py-3 text-[#A66F91]">
                          {s.published ? 'Published' : 'Draft'}
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => startEdit(s)}
                            aria-label="Edit scheme"
                            className="mr-1.5 rounded p-1.5 text-[#30213D]/70 hover:bg-[#E9DDF3]"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => togglePublish(s)}
                            aria-label={s.published ? 'Unpublish' : 'Publish'}
                            className="mr-1.5 rounded p-1.5 text-[#30213D]/70 hover:bg-[#E9DDF3]"
                          >
                            {s.published ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteScheme(s.id)}
                            aria-label="Delete scheme"
                            className="rounded p-1.5 text-[#A66F91] hover:bg-[#F8E6EF]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {tab === 'departments' && data && (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {data.departments.map((d) => (
                  <div key={d.id} className="rounded-xl border border-[#E5C9D9] bg-[#FFF9FC] p-4">
                    <p className="text-[11px] text-[#A66F91]">{d.level}</p>
                    <p className="mt-1 font-display text-sm font-semibold text-[#30213D]">
                      {d.name}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {tab === 'feedback' && data && (
              <div className="space-y-3">
                {data.feedback.length === 0 ? (
                  <p className="text-sm text-[#30213D]/60">No citizen feedback submitted yet.</p>
                ) : (
                  data.feedback.map((fb) => (
                    <div
                      key={fb.id}
                      className="flex flex-col justify-between gap-4 rounded-xl border border-[#E5C9D9] bg-[#FFF9FC] p-5 sm:flex-row sm:items-start"
                    >
                      <div>
                        <p className="text-xs text-[#A66F91]">
                          {fb.status} · {new Date(fb.createdAt).toLocaleDateString('en-IN')}
                        </p>
                        <h3 className="font-display mt-1 text-sm font-semibold text-[#30213D]">
                          {fb.subject}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-[#30213D]/74">
                          {fb.message}
                        </p>
                      </div>
                      <select
                        value={fb.status}
                        onChange={(e) =>
                          updateFeedbackStatus(
                            fb.id,
                            e.target.value as 'open' | 'reviewed' | 'resolved'
                          )
                        }
                        className="rounded-lg border border-[#C9B8D8] bg-[#FFF9FC] px-3 py-1.5 text-xs shrink-0"
                      >
                        <option value="open">Open</option>
                        <option value="reviewed">Reviewed</option>
                        <option value="resolved">Resolved</option>
                      </select>
                    </div>
                  ))
                )}
              </div>
            )}

            {tab === 'audit' && data && (
              <div className="divide-y divide-[#E5C9D9] rounded-2xl border border-[#E5C9D9] bg-[#FFF9FC]">
                {data.auditLogs.length === 0 ? (
                  <p className="p-6 text-xs text-[#30213D]/60">
                    All scheme creations, updates, and publishing actions will appear here.
                  </p>
                ) : (
                  data.auditLogs.map((log) => (
                    <div key={log.id} className="flex flex-col gap-1 p-4 text-xs sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <span className="font-semibold text-[#30213D]">{log.summary}</span>
                        <span className="ml-2 text-[#30213D]/55">by {log.actorEmail}</span>
                      </div>
                      <span className="tabular-nums text-[#30213D]/50">
                        {new Date(log.createdAt).toLocaleString('en-IN')}
                      </span>
                    </div>
                  ))
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
