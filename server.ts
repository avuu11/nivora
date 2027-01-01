import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { and, asc, desc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { createServer as createViteServer } from 'vite';
import { db } from './src/db/index.ts';
import {
  auditLogs,
  categories,
  departments,
  documentChecklists,
  eligibilityAssessments,
  feedbackEntries,
  notifications,
  novaConversations,
  novaMessages,
  recentSearches,
  savedSchemes,
  schemes,
  users,
} from './src/db/schema.ts';
import { ensureSeeded } from './src/db/seed.ts';
import {
  optionalAuth,
  requireAdmin,
  requireAuth,
  type AuthRequest,
} from './src/middleware/auth.ts';
import { evaluateAllSchemes, type CitizenProfile } from './src/shared/eligibility.ts';
import { generateNovaReply, retrieveRelevantSchemes } from './src/server/gemini.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '1mb' }));

function isSafeHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

const safeUrlSchema = z.string().trim().min(4).max(500).refine(isSafeHttpUrl, {
  message: 'URL must start with https:// or http://',
});

const profileSchema = z.object({
  displayName: z.string().trim().max(120).optional(),
  preferredLanguage: z.enum(['en', 'hi', 'kn', 'ta', 'te', 'ml', 'mr', 'bn']).optional(),
  ageRange: z.string().trim().max(40).nullable().optional(),
  state: z.string().trim().max(80).nullable().optional(),
  district: z.string().trim().max(80).nullable().optional(),
  occupation: z.string().trim().max(60).nullable().optional(),
  education: z.string().trim().max(60).nullable().optional(),
  incomeRange: z.string().trim().max(40).nullable().optional(),
  gender: z.string().trim().max(40).nullable().optional(),
  specialConditions: z.array(z.string().trim().max(60)).max(12).optional(),
});

const schemeUpsertSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(3)
    .max(120)
    .regex(/^[a-z0-9-]+$/, 'Slug may only contain lowercase letters, numbers, and hyphens'),
  name: z.string().trim().min(3).max(200),
  departmentName: z.string().trim().min(2).max(200),
  categorySlug: z.string().trim().min(2).max(80),
  governmentLevel: z.enum(['Central', 'State']),
  statesCovered: z.array(z.string().trim().min(1).max(80)).min(1),
  summary: z.string().trim().min(10).max(600),
  overview: z.string().trim().min(10).max(3000),
  benefits: z.array(z.string().trim().min(2).max(400)).min(1),
  eligibilitySummary: z.string().trim().min(5).max(1000),
  eligibilityRules: z.record(z.string(), z.unknown()).default({}),
  documents: z
    .array(
      z.object({
        name: z.string().trim().min(2).max(200),
        required: z.boolean(),
        purpose: z.string().trim().min(2).max(400),
        whereToObtain: z.string().trim().min(2).max(300),
        guidanceUrl: safeUrlSchema.optional(),
      })
    )
    .default([]),
  applicationSteps: z.array(z.string().trim().min(2).max(400)).default([]),
  importantDates: z.object({
    status: z.enum(['Open', 'Annual Cycle', 'Rolling', 'Check Portal']),
    openDate: z.string().trim().max(100),
    deadlineDate: z.string().trim().max(100),
    note: z.string().trim().max(300),
  }),
  officialUrl: safeUrlSchema,
  sourceName: z.string().trim().min(2).max(200),
  verificationDate: z.string().trim().min(4).max(30),
  published: z.boolean().default(true),
  isDemoRecord: z.boolean().default(false),
});

function formatDbError(res: express.Response, context: string, error: unknown) {
  console.error(`${context}:`, error);
  res.status(500).json({ error: 'Unable to process your request right now. Please try again.' });
}

// Public Catalog & Stats
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.get('/api/meta', async (_req, res) => {
  try {
    await ensureSeeded();
    const allCats = await db.select().from(categories).orderBy(asc(categories.sortOrder));
    const allDepts = await db.select().from(departments).orderBy(asc(departments.name));
    const publishedSchemes = await db
      .select({
        id: schemes.id,
        statesCovered: schemes.statesCovered,
        officialUrl: schemes.officialUrl,
      })
      .from(schemes)
      .where(eq(schemes.published, true));

    const uniqueHosts = new Set<string>();
    let coversAll = false;
    const statesSet = new Set<string>();

    for (const s of publishedSchemes) {
      try {
        uniqueHosts.add(new URL(s.officialUrl).hostname);
      } catch {
        // ignore invalid url
      }
      for (const st of s.statesCovered ?? []) {
        if (st === 'ALL') coversAll = true;
        else statesSet.add(st);
      }
    }

    res.json({
      categories: allCats,
      departments: allDepts,
      stats: {
        totalSchemes: publishedSchemes.length,
        statesCovered: coversAll ? 36 : statesSet.size,
        departmentsCount: allDepts.length,
        officialSourcesCount: uniqueHosts.size,
      },
    });
  } catch (error) {
    formatDbError(res, 'GET /api/meta failed', error);
  }
});

app.get('/api/schemes', optionalAuth, async (req: AuthRequest, res) => {
  try {
    await ensureSeeded();
    const q = typeof req.query['q'] === 'string' ? req.query['q'].trim().toLowerCase() : '';
    const category =
      typeof req.query['category'] === 'string' ? req.query['category'].trim() : '';
    const level = typeof req.query['level'] === 'string' ? req.query['level'].trim() : '';
    const state = typeof req.query['state'] === 'string' ? req.query['state'].trim() : '';
    const department =
      typeof req.query['department'] === 'string' ? req.query['department'].trim() : '';
    const status = typeof req.query['status'] === 'string' ? req.query['status'].trim() : '';
    const occupation =
      typeof req.query['occupation'] === 'string' ? req.query['occupation'].trim() : '';
    const education =
      typeof req.query['education'] === 'string' ? req.query['education'].trim() : '';
    const maxIncomeRaw =
      typeof req.query['maxIncome'] === 'string' ? Number(req.query['maxIncome']) : NaN;

    const rows = await db
      .select()
      .from(schemes)
      .where(eq(schemes.published, true))
      .orderBy(asc(schemes.name));

    const filtered = rows.filter((s) => {
      if (category && category !== 'all' && s.categorySlug !== category) return false;
      if (level && level !== 'all' && s.governmentLevel !== level) return false;
      if (department && department !== 'all' && s.departmentName !== department) return false;
      if (status && status !== 'all' && s.importantDates?.status !== status) return false;
      if (state && state !== 'all') {
        const covered = s.statesCovered ?? ['ALL'];
        if (!covered.includes('ALL') && !covered.some((st) => st.toLowerCase() === state.toLowerCase())) {
          return false;
        }
      }
      if (occupation && occupation !== 'all') {
        const occ = s.eligibilityRules?.occupations ?? ['ALL'];
        if (!occ.includes('ALL') && !occ.includes(occupation)) return false;
      }
      if (education && education !== 'all') {
        const edu = s.eligibilityRules?.educationLevels ?? ['ALL'];
        if (!edu.includes('ALL') && !edu.includes(education)) return false;
      }
      if (!Number.isNaN(maxIncomeRaw) && maxIncomeRaw > 0) {
        const cap = s.eligibilityRules?.maxIncomeInr;
        if (cap != null && cap < maxIncomeRaw) return false;
      }
      if (q) {
        const haystack = [
          s.name,
          s.departmentName,
          s.categorySlug,
          s.summary,
          s.overview,
          s.eligibilitySummary,
          (s.statesCovered ?? []).join(' '),
          (s.benefits ?? []).join(' '),
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    // Record recent search for signed-in users when non-empty query supplied
    if (req.dbUser && q.length >= 2) {
      await db.insert(recentSearches).values({
        userId: req.dbUser.id,
        query: q.slice(0, 140),
        filters: {
          ...(category ? { category } : {}),
          ...(state ? { state } : {}),
          ...(level ? { level } : {}),
        },
      });
    }

    res.json({ schemes: filtered });
  } catch (error) {
    formatDbError(res, 'GET /api/schemes failed', error);
  }
});

app.get('/api/schemes/:slug', async (req, res) => {
  try {
    await ensureSeeded();
    const slug = req.params['slug'];
    if (!slug || !/^[a-z0-9-]+$/.test(slug)) {
      res.status(400).json({ error: 'Invalid scheme identifier.' });
      return;
    }

    const [scheme] = await db
      .select()
      .from(schemes)
      .where(and(eq(schemes.slug, slug), eq(schemes.published, true)))
      .limit(1);

    if (!scheme) {
      res.status(404).json({ error: 'Scheme not found.' });
      return;
    }

    const related = await db
      .select()
      .from(schemes)
      .where(and(eq(schemes.categorySlug, scheme.categorySlug), eq(schemes.published, true)))
      .limit(4);

    res.json({
      scheme,
      related: related.filter((r) => r.slug !== scheme.slug).slice(0, 3),
    });
  } catch (error) {
    formatDbError(res, 'GET /api/schemes/:slug failed', error);
  }
});

// Eligibility Match (public evaluation + saved history for signed-in users)
app.post('/api/match', optionalAuth, async (req: AuthRequest, res) => {
  try {
    await ensureSeeded();
    const parsed = profileSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid profile details provided.' });
      return;
    }

    const profile: CitizenProfile = {
      ageRange: parsed.data.ageRange ?? null,
      state: parsed.data.state ?? null,
      district: parsed.data.district ?? null,
      occupation: parsed.data.occupation ?? null,
      education: parsed.data.education ?? null,
      incomeRange: parsed.data.incomeRange ?? null,
      gender: parsed.data.gender ?? null,
      specialConditions: parsed.data.specialConditions ?? [],
    };

    const allPublished = await db
      .select()
      .from(schemes)
      .where(eq(schemes.published, true))
      .orderBy(asc(schemes.name));

    const results = evaluateAllSchemes(profile, allPublished);

    if (req.dbUser) {
      await db
        .update(users)
        .set({
          ageRange: profile.ageRange,
          state: profile.state,
          district: profile.district,
          occupation: profile.occupation,
          education: profile.education,
          incomeRange: profile.incomeRange,
          gender: profile.gender,
          specialConditions: profile.specialConditions ?? [],
          updatedAt: new Date(),
        })
        .where(eq(users.id, req.dbUser.id));

      await db.insert(eligibilityAssessments).values({
        userId: req.dbUser.id,
        profileSnapshot: profile as Record<string, unknown>,
        potentialCount: results.potential.length,
        needsInfoCount: results.needs_info.length,
        unmatchedCount: results.unlikely.length,
        topSchemeSlugs: results.potential.slice(0, 5).map((r) => r.scheme.slug),
      });
    }

    res.json({
      preliminary: true,
      results,
    });
  } catch (error) {
    formatDbError(res, 'POST /api/match failed', error);
  }
});

// Public feedback submission
app.post('/api/feedback', optionalAuth, async (req: AuthRequest, res) => {
  try {
    const schema = z.object({
      schemeSlug: z.string().trim().max(120).optional(),
      subject: z.string().trim().min(3).max(160),
      message: z.string().trim().min(10).max(1500),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please include a clear subject and message.' });
      return;
    }

    let schemeId: number | null = null;
    if (parsed.data.schemeSlug) {
      const [found] = await db
        .select({ id: schemes.id })
        .from(schemes)
        .where(eq(schemes.slug, parsed.data.schemeSlug))
        .limit(1);
      schemeId = found?.id ?? null;
    }

    await db.insert(feedbackEntries).values({
      userId: req.dbUser?.id ?? null,
      schemeId,
      subject: parsed.data.subject,
      message: parsed.data.message,
      status: 'open',
    });

    res.status(201).json({ message: 'Thank you for sharing feedback with NIVORA.' });
  } catch (error) {
    formatDbError(res, 'POST /api/feedback failed', error);
  }
});

// Authenticated User Space
app.get('/api/me', requireAuth, async (req: AuthRequest, res) => {
  try {
    await ensureSeeded();
    const currentUser = req.dbUser!;

    const saved = await db
      .select({
        savedId: savedSchemes.id,
        savedAt: savedSchemes.savedAt,
        scheme: schemes,
      })
      .from(savedSchemes)
      .innerJoin(schemes, eq(savedSchemes.schemeId, schemes.id))
      .where(eq(savedSchemes.userId, currentUser.id))
      .orderBy(desc(savedSchemes.savedAt));

    const searches = await db
      .select()
      .from(recentSearches)
      .where(eq(recentSearches.userId, currentUser.id))
      .orderBy(desc(recentSearches.createdAt))
      .limit(8);

    const assessments = await db
      .select()
      .from(eligibilityAssessments)
      .where(eq(eligibilityAssessments.userId, currentUser.id))
      .orderBy(desc(eligibilityAssessments.createdAt))
      .limit(6);

    const conversations = await db
      .select()
      .from(novaConversations)
      .where(eq(novaConversations.userId, currentUser.id))
      .orderBy(desc(novaConversations.updatedAt))
      .limit(12);

    const userNotifications = await db
      .select()
      .from(notifications)
      .where(eq(notifications.userId, currentUser.id))
      .orderBy(desc(notifications.createdAt))
      .limit(10);

    const allPublished = await db.select().from(schemes).where(eq(schemes.published, true));
    const evalRes = evaluateAllSchemes(
      {
        ageRange: currentUser.ageRange,
        state: currentUser.state,
        district: currentUser.district,
        occupation: currentUser.occupation,
        education: currentUser.education,
        incomeRange: currentUser.incomeRange,
        gender: currentUser.gender,
        specialConditions: currentUser.specialConditions,
      },
      allPublished
    );

    res.json({
      user: {
        id: currentUser.id,
        email: currentUser.email,
        displayName: currentUser.displayName,
        role: currentUser.role,
        preferredLanguage: currentUser.preferredLanguage,
        ageRange: currentUser.ageRange,
        state: currentUser.state,
        district: currentUser.district,
        occupation: currentUser.occupation,
        education: currentUser.education,
        incomeRange: currentUser.incomeRange,
        gender: currentUser.gender,
        specialConditions: currentUser.specialConditions,
        createdAt: currentUser.createdAt,
      },
      savedSchemes: saved,
      recentSearches: searches,
      assessments,
      conversations,
      notifications: userNotifications,
      recommendations: [...evalRes.potential, ...evalRes.needs_info].slice(0, 6),
    });
  } catch (error) {
    formatDbError(res, 'GET /api/me failed', error);
  }
});

app.patch('/api/me', requireAuth, async (req: AuthRequest, res) => {
  try {
    const parsed = profileSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid profile update payload.' });
      return;
    }

    const current = req.dbUser!;
    const [updated] = await db
      .update(users)
      .set({
        displayName: parsed.data.displayName ?? current.displayName,
        preferredLanguage: parsed.data.preferredLanguage ?? current.preferredLanguage,
        ageRange: parsed.data.ageRange !== undefined ? parsed.data.ageRange : current.ageRange,
        state: parsed.data.state !== undefined ? parsed.data.state : current.state,
        district: parsed.data.district !== undefined ? parsed.data.district : current.district,
        occupation:
          parsed.data.occupation !== undefined ? parsed.data.occupation : current.occupation,
        education: parsed.data.education !== undefined ? parsed.data.education : current.education,
        incomeRange:
          parsed.data.incomeRange !== undefined ? parsed.data.incomeRange : current.incomeRange,
        gender: parsed.data.gender !== undefined ? parsed.data.gender : current.gender,
        specialConditions:
          parsed.data.specialConditions !== undefined
            ? parsed.data.specialConditions
            : current.specialConditions,
        updatedAt: new Date(),
      })
      .where(eq(users.id, current.id))
      .returning();

    res.json({
      user: {
        id: updated.id,
        email: updated.email,
        displayName: updated.displayName,
        role: updated.role,
        preferredLanguage: updated.preferredLanguage,
        ageRange: updated.ageRange,
        state: updated.state,
        district: updated.district,
        occupation: updated.occupation,
        education: updated.education,
        incomeRange: updated.incomeRange,
        gender: updated.gender,
        specialConditions: updated.specialConditions,
      },
    });
  } catch (error) {
    formatDbError(res, 'PATCH /api/me failed', error);
  }
});

// Delete user account and all personal records
app.delete('/api/account', requireAuth, async (req: AuthRequest, res) => {
  try {
    const current = req.dbUser!;
    await db.delete(users).where(eq(users.id, current.id));
    res.json({ deleted: true });
  } catch (error) {
    formatDbError(res, 'DELETE /api/account failed', error);
  }
});

// Saved schemes
app.get('/api/saved', requireAuth, async (req: AuthRequest, res) => {
  try {
    const rows = await db
      .select({
        schemeId: savedSchemes.schemeId,
        slug: schemes.slug,
      })
      .from(savedSchemes)
      .innerJoin(schemes, eq(savedSchemes.schemeId, schemes.id))
      .where(eq(savedSchemes.userId, req.dbUser!.id));
    res.json({ savedSlugs: rows.map((r) => r.slug) });
  } catch (error) {
    formatDbError(res, 'GET /api/saved failed', error);
  }
});

app.post('/api/saved/:slug', requireAuth, async (req: AuthRequest, res) => {
  try {
    const [scheme] = await db
      .select({ id: schemes.id })
      .from(schemes)
      .where(eq(schemes.slug, req.params['slug'] ?? ''))
      .limit(1);
    if (!scheme) {
      res.status(404).json({ error: 'Scheme not found.' });
      return;
    }

    await db
      .insert(savedSchemes)
      .values({ userId: req.dbUser!.id, schemeId: scheme.id })
      .onConflictDoNothing();

    res.status(201).json({ saved: true });
  } catch (error) {
    formatDbError(res, 'POST /api/saved/:slug failed', error);
  }
});

app.delete('/api/saved/:slug', requireAuth, async (req: AuthRequest, res) => {
  try {
    const [scheme] = await db
      .select({ id: schemes.id })
      .from(schemes)
      .where(eq(schemes.slug, req.params['slug'] ?? ''))
      .limit(1);
    if (scheme) {
      await db
        .delete(savedSchemes)
        .where(
          and(eq(savedSchemes.userId, req.dbUser!.id), eq(savedSchemes.schemeId, scheme.id))
        );
    }
    res.json({ saved: false });
  } catch (error) {
    formatDbError(res, 'DELETE /api/saved/:slug failed', error);
  }
});

// Document Compass checklists
app.get('/api/checklists/:slug', requireAuth, async (req: AuthRequest, res) => {
  try {
    const [scheme] = await db
      .select({ id: schemes.id })
      .from(schemes)
      .where(eq(schemes.slug, req.params['slug'] ?? ''))
      .limit(1);
    if (!scheme) {
      res.status(404).json({ error: 'Scheme not found.' });
      return;
    }

    const [row] = await db
      .select()
      .from(documentChecklists)
      .where(
        and(
          eq(documentChecklists.userId, req.dbUser!.id),
          eq(documentChecklists.schemeId, scheme.id)
        )
      )
      .limit(1);

    res.json({ checkedDocs: row?.checkedDocs ?? [] });
  } catch (error) {
    formatDbError(res, 'GET /api/checklists/:slug failed', error);
  }
});

app.put('/api/checklists/:slug', requireAuth, async (req: AuthRequest, res) => {
  try {
    const parsed = z.object({ checkedDocs: z.array(z.string().max(240)).max(50) }).safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid checklist payload.' });
      return;
    }
    const [scheme] = await db
      .select({ id: schemes.id })
      .from(schemes)
      .where(eq(schemes.slug, req.params['slug'] ?? ''))
      .limit(1);
    if (!scheme) {
      res.status(404).json({ error: 'Scheme not found.' });
      return;
    }

    await db
      .insert(documentChecklists)
      .values({
        userId: req.dbUser!.id,
        schemeId: scheme.id,
        checkedDocs: parsed.data.checkedDocs,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: [documentChecklists.userId, documentChecklists.schemeId],
        set: {
          checkedDocs: parsed.data.checkedDocs,
          updatedAt: new Date(),
        },
      });

    res.json({ checkedDocs: parsed.data.checkedDocs });
  } catch (error) {
    formatDbError(res, 'PUT /api/checklists/:slug failed', error);
  }
});

// Mark notification read
app.patch('/api/notifications/:id/read', requireAuth, async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params['id']);
    if (!Number.isInteger(id)) {
      res.status(400).json({ error: 'Invalid notification ID.' });
      return;
    }
    await db
      .update(notifications)
      .set({ isRead: true })
      .where(and(eq(notifications.id, id), eq(notifications.userId, req.dbUser!.id)));
    res.json({ read: true });
  } catch (error) {
    formatDbError(res, 'PATCH /api/notifications/:id/read failed', error);
  }
});

// NOVA AI Conversations & RAG Chat
app.get('/api/conversations', requireAuth, async (req: AuthRequest, res) => {
  try {
    const rows = await db
      .select()
      .from(novaConversations)
      .where(eq(novaConversations.userId, req.dbUser!.id))
      .orderBy(desc(novaConversations.updatedAt))
      .limit(20);
    res.json({ conversations: rows });
  } catch (error) {
    formatDbError(res, 'GET /api/conversations failed', error);
  }
});

app.get('/api/conversations/:id', requireAuth, async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params['id']);
    if (!Number.isInteger(id)) {
      res.status(400).json({ error: 'Invalid conversation ID.' });
      return;
    }
    const [conv] = await db
      .select()
      .from(novaConversations)
      .where(and(eq(novaConversations.id, id), eq(novaConversations.userId, req.dbUser!.id)))
      .limit(1);
    if (!conv) {
      res.status(404).json({ error: 'Conversation not found.' });
      return;
    }
    const msgs = await db
      .select()
      .from(novaMessages)
      .where(eq(novaMessages.conversationId, conv.id))
      .orderBy(asc(novaMessages.createdAt));

    res.json({ conversation: conv, messages: msgs });
  } catch (error) {
    formatDbError(res, 'GET /api/conversations/:id failed', error);
  }
});

app.delete('/api/conversations/:id', requireAuth, async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params['id']);
    if (!Number.isInteger(id)) {
      res.status(400).json({ error: 'Invalid conversation ID.' });
      return;
    }
    await db
      .delete(novaConversations)
      .where(and(eq(novaConversations.id, id), eq(novaConversations.userId, req.dbUser!.id)));
    res.json({ deleted: true });
  } catch (error) {
    formatDbError(res, 'DELETE /api/conversations/:id failed', error);
  }
});

app.post('/api/nova/chat', optionalAuth, async (req: AuthRequest, res) => {
  try {
    await ensureSeeded();
    const bodySchema = z.object({
      message: z.string().trim().min(1).max(1500),
      conversationId: z.number().int().positive().nullable().optional(),
      language: z.enum(['en', 'hi', 'kn', 'ta', 'te', 'ml', 'mr', 'bn']).default('en'),
      focusSlug: z.string().trim().max(120).nullable().optional(),
      history: z
        .array(
          z.object({
            role: z.enum(['user', 'assistant']),
            content: z.string().max(4000),
          })
        )
        .max(12)
        .optional(),
    });
    const parsed = bodySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please enter a valid message for NOVA.' });
      return;
    }

    const allPublished = await db
      .select()
      .from(schemes)
      .where(eq(schemes.published, true));

    const userProfile: CitizenProfile | null = req.dbUser
      ? {
          ageRange: req.dbUser.ageRange,
          state: req.dbUser.state,
          district: req.dbUser.district,
          occupation: req.dbUser.occupation,
          education: req.dbUser.education,
          incomeRange: req.dbUser.incomeRange,
          gender: req.dbUser.gender,
          specialConditions: req.dbUser.specialConditions,
        }
      : null;

    let convId: number | null = parsed.data.conversationId ?? null;
    let history = parsed.data.history ?? [];

    if (req.dbUser) {
      if (convId) {
        const [existingConv] = await db
          .select()
          .from(novaConversations)
          .where(
            and(eq(novaConversations.id, convId), eq(novaConversations.userId, req.dbUser.id))
          )
          .limit(1);
        if (!existingConv) {
          convId = null;
        } else {
          const priorMsgs = await db
            .select({ role: novaMessages.role, content: novaMessages.content })
            .from(novaMessages)
            .where(eq(novaMessages.conversationId, existingConv.id))
            .orderBy(asc(novaMessages.createdAt));
          history = priorMsgs
            .filter((m) => m.role === 'user' || m.role === 'assistant')
            .map((m) => ({
              role: m.role as 'user' | 'assistant',
              content: m.content,
            }));
        }
      }

      if (!convId) {
        const [newConv] = await db
          .insert(novaConversations)
          .values({
            userId: req.dbUser.id,
            title: parsed.data.message.slice(0, 64),
            language: parsed.data.language,
          })
          .returning();
        convId = newConv.id;
      }

      await db.insert(novaMessages).values({
        conversationId: convId,
        role: 'user',
        content: parsed.data.message,
      });
    }

    const relevant = retrieveRelevantSchemes(
      parsed.data.message,
      allPublished,
      userProfile,
      parsed.data.focusSlug ?? null,
      6
    );

    const { reply, references } = await generateNovaReply({
      question: parsed.data.message,
      history,
      retrievedSchemes: relevant,
      languageCode: parsed.data.language,
      profile: userProfile,
    });

    if (req.dbUser && convId) {
      await db.insert(novaMessages).values({
        conversationId: convId,
        role: 'assistant',
        content: reply,
        references,
      });
      await db
        .update(novaConversations)
        .set({ updatedAt: new Date(), language: parsed.data.language })
        .where(eq(novaConversations.id, convId));
    }

    res.json({
      conversationId: convId,
      reply,
      references,
    });
  } catch (error) {
    console.error('POST /api/nova/chat failed:', error);
    const msg =
      error instanceof Error && error.message.includes('API key')
        ? 'NOVA is temporarily unavailable because the AI service key is not configured.'
        : 'NOVA could not respond right now. Please try again in a moment.';
    res.status(502).json({ error: msg });
  }
});

// Admin Studio (strict RBAC)
app.get('/api/admin/overview', requireAdmin, async (_req, res) => {
  try {
    await ensureSeeded();
    const allSchemes = await db.select().from(schemes).orderBy(desc(schemes.updatedAt));
    const allCats = await db.select().from(categories).orderBy(asc(categories.sortOrder));
    const allDepts = await db.select().from(departments).orderBy(asc(departments.name));
    const allFeedback = await db
      .select()
      .from(feedbackEntries)
      .orderBy(desc(feedbackEntries.createdAt))
      .limit(50);
    const logs = await db
      .select()
      .from(auditLogs)
      .orderBy(desc(auditLogs.createdAt))
      .limit(40);
    const allUsers = await db
      .select({ id: users.id, role: users.role, createdAt: users.createdAt })
      .from(users);

    res.json({
      analytics: {
        totalSchemes: allSchemes.length,
        publishedSchemes: allSchemes.filter((s) => s.published).length,
        draftSchemes: allSchemes.filter((s) => !s.published).length,
        departmentsCount: allDepts.length,
        registeredUsers: allUsers.length,
        openFeedback: allFeedback.filter((f) => f.status === 'open').length,
      },
      schemes: allSchemes,
      categories: allCats,
      departments: allDepts,
      feedback: allFeedback,
      auditLogs: logs,
    });
  } catch (error) {
    formatDbError(res, 'GET /api/admin/overview failed', error);
  }
});

app.post('/api/admin/schemes', requireAdmin, async (req: AuthRequest, res) => {
  try {
    const parsed = schemeUpsertSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please check scheme fields and try again.' });
      return;
    }
    const d = parsed.data;

    await db
      .insert(departments)
      .values({ name: d.departmentName, level: d.governmentLevel, officialUrl: d.officialUrl })
      .onConflictDoNothing({ target: departments.name });

    const [dept] = await db
      .select()
      .from(departments)
      .where(eq(departments.name, d.departmentName))
      .limit(1);

    const [created] = await db
      .insert(schemes)
      .values({
        slug: d.slug,
        name: d.name,
        departmentId: dept?.id ?? null,
        departmentName: d.departmentName,
        categorySlug: d.categorySlug,
        governmentLevel: d.governmentLevel,
        statesCovered: d.statesCovered,
        summary: d.summary,
        overview: d.overview,
        benefits: d.benefits,
        eligibilitySummary: d.eligibilitySummary,
        eligibilityRules: d.eligibilityRules,
        documents: d.documents,
        applicationSteps: d.applicationSteps,
        importantDates: d.importantDates,
        officialUrl: d.officialUrl,
        sourceName: d.sourceName,
        verificationDate: d.verificationDate,
        published: d.published,
        isDemoRecord: d.isDemoRecord,
      })
      .returning();

    await db.insert(auditLogs).values({
      actorUid: req.dbUser!.uid,
      actorEmail: req.dbUser!.email,
      action: 'CREATE_SCHEME',
      entityType: 'scheme',
      entityId: String(created.id),
      summary: `Created scheme "${created.name}" (${created.published ? 'published' : 'draft'}).`,
    });

    res.status(201).json({ scheme: created });
  } catch (error) {
    formatDbError(res, 'POST /api/admin/schemes failed', error);
  }
});

app.put('/api/admin/schemes/:id', requireAdmin, async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params['id']);
    if (!Number.isInteger(id)) {
      res.status(400).json({ error: 'Invalid scheme ID.' });
      return;
    }
    const parsed = schemeUpsertSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please check scheme fields and try again.' });
      return;
    }
    const d = parsed.data;

    await db
      .insert(departments)
      .values({ name: d.departmentName, level: d.governmentLevel, officialUrl: d.officialUrl })
      .onConflictDoNothing({ target: departments.name });

    const [dept] = await db
      .select()
      .from(departments)
      .where(eq(departments.name, d.departmentName))
      .limit(1);

    const [updated] = await db
      .update(schemes)
      .set({
        slug: d.slug,
        name: d.name,
        departmentId: dept?.id ?? null,
        departmentName: d.departmentName,
        categorySlug: d.categorySlug,
        governmentLevel: d.governmentLevel,
        statesCovered: d.statesCovered,
        summary: d.summary,
        overview: d.overview,
        benefits: d.benefits,
        eligibilitySummary: d.eligibilitySummary,
        eligibilityRules: d.eligibilityRules,
        documents: d.documents,
        applicationSteps: d.applicationSteps,
        importantDates: d.importantDates,
        officialUrl: d.officialUrl,
        sourceName: d.sourceName,
        verificationDate: d.verificationDate,
        published: d.published,
        isDemoRecord: d.isDemoRecord,
        updatedAt: new Date(),
      })
      .where(eq(schemes.id, id))
      .returning();

    if (!updated) {
      res.status(404).json({ error: 'Scheme not found.' });
      return;
    }

    await db.insert(auditLogs).values({
      actorUid: req.dbUser!.uid,
      actorEmail: req.dbUser!.email,
      action: 'UPDATE_SCHEME',
      entityType: 'scheme',
      entityId: String(updated.id),
      summary: `Updated scheme "${updated.name}" (${updated.published ? 'published' : 'draft'}).`,
    });

    res.json({ scheme: updated });
  } catch (error) {
    formatDbError(res, 'PUT /api/admin/schemes/:id failed', error);
  }
});

app.patch('/api/admin/schemes/:id/publish', requireAdmin, async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params['id']);
    const parsed = z.object({ published: z.boolean() }).safeParse(req.body);
    if (!Number.isInteger(id) || !parsed.success) {
      res.status(400).json({ error: 'Invalid publish request.' });
      return;
    }
    const [updated] = await db
      .update(schemes)
      .set({ published: parsed.data.published, updatedAt: new Date() })
      .where(eq(schemes.id, id))
      .returning();
    if (!updated) {
      res.status(404).json({ error: 'Scheme not found.' });
      return;
    }

    await db.insert(auditLogs).values({
      actorUid: req.dbUser!.uid,
      actorEmail: req.dbUser!.email,
      action: parsed.data.published ? 'PUBLISH_SCHEME' : 'UNPUBLISH_SCHEME',
      entityType: 'scheme',
      entityId: String(updated.id),
      summary: `${parsed.data.published ? 'Published' : 'Unpublished'} "${updated.name}".`,
    });
    res.json({ scheme: updated });
  } catch (error) {
    formatDbError(res, 'PATCH /api/admin/schemes/:id/publish failed', error);
  }
});

app.delete('/api/admin/schemes/:id', requireAdmin, async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params['id']);
    if (!Number.isInteger(id)) {
      res.status(400).json({ error: 'Invalid scheme ID.' });
      return;
    }
    const [deleted] = await db.delete(schemes).where(eq(schemes.id, id)).returning();
    if (!deleted) {
      res.status(404).json({ error: 'Scheme not found.' });
      return;
    }
    await db.insert(auditLogs).values({
      actorUid: req.dbUser!.uid,
      actorEmail: req.dbUser!.email,
      action: 'DELETE_SCHEME',
      entityType: 'scheme',
      entityId: String(id),
      summary: `Deleted scheme "${deleted.name}".`,
    });
    res.json({ deleted: true });
  } catch (error) {
    formatDbError(res, 'DELETE /api/admin/schemes/:id failed', error);
  }
});

app.patch('/api/admin/feedback/:id', requireAdmin, async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params['id']);
    const parsed = z.object({ status: z.enum(['open', 'reviewed', 'resolved']) }).safeParse(req.body);
    if (!Number.isInteger(id) || !parsed.success) {
      res.status(400).json({ error: 'Invalid feedback update.' });
      return;
    }
    const [updated] = await db
      .update(feedbackEntries)
      .set({ status: parsed.data.status })
      .where(eq(feedbackEntries.id, id))
      .returning();
    if (!updated) {
      res.status(404).json({ error: 'Feedback entry not found.' });
      return;
    }

    await db.insert(auditLogs).values({
      actorUid: req.dbUser!.uid,
      actorEmail: req.dbUser!.email,
      action: 'UPDATE_FEEDBACK',
      entityType: 'feedback',
      entityId: String(id),
      summary: `Marked feedback #${id} as ${parsed.data.status}.`,
    });
    res.json({ feedback: updated });
  } catch (error) {
    formatDbError(res, 'PATCH /api/admin/feedback/:id failed', error);
  }
});

async function startServer() {
  const isProd = process.env['NODE_ENV'] === 'production';
  const port = Number(process.env['PORT'] || 3000);

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`NIVORA server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start NIVORA server:', err);
  process.exit(1);
});
