import { count, eq } from 'drizzle-orm';
import { db } from './index.ts';
import { categories, departments, schemes } from './schema.ts';
import { SEED_CATEGORIES, SEED_SCHEMES } from '../shared/seedData.ts';

let seedPromise: Promise<void> | null = null;
let seededInMemory = false;

export async function runSeed(): Promise<void> {
  for (const cat of SEED_CATEGORIES) {
    await db
      .insert(categories)
      .values(cat)
      .onConflictDoUpdate({
        target: categories.slug,
        set: {
          name: cat.name,
          description: cat.description,
          imagePath: cat.imagePath,
          sortOrder: cat.sortOrder,
        },
      });
  }

  for (const s of SEED_SCHEMES) {
    await db
      .insert(departments)
      .values({
        name: s.departmentName,
        level: s.governmentLevel,
        officialUrl: s.officialUrl,
      })
      .onConflictDoNothing({ target: departments.name });

    const [dept] = await db
      .select()
      .from(departments)
      .where(eq(departments.name, s.departmentName))
      .limit(1);

    await db
      .insert(schemes)
      .values({
        slug: s.slug,
        name: s.name,
        departmentId: dept?.id ?? null,
        departmentName: s.departmentName,
        categorySlug: s.categorySlug,
        governmentLevel: s.governmentLevel,
        statesCovered: s.statesCovered,
        summary: s.summary,
        overview: s.overview,
        benefits: s.benefits,
        eligibilitySummary: s.eligibilitySummary,
        eligibilityRules: s.eligibilityRules,
        documents: s.documents,
        applicationSteps: s.applicationSteps,
        importantDates: s.importantDates,
        officialUrl: s.officialUrl,
        sourceName: s.sourceName,
        verificationDate: s.verificationDate,
        translations: s.translations ?? {},
        published: true,
        isDemoRecord: true,
      })
      .onConflictDoNothing({ target: schemes.slug });
  }
}

export async function ensureSeeded(): Promise<void> {
  if (seededInMemory) return;
  if (seedPromise) {
    await seedPromise;
    return;
  }
  seedPromise = (async () => {
    try {
      const [{ value: schemeCount }] = await db.select({ value: count() }).from(schemes);
      const [{ value: catCount }] = await db.select({ value: count() }).from(categories);
      if (schemeCount < SEED_SCHEMES.length || catCount < SEED_CATEGORIES.length) {
        await runSeed();
      }
      seededInMemory = true;
    } catch (error) {
      seedPromise = null;
      throw error;
    }
  })();
  await seedPromise;
}
