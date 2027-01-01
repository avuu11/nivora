import { eq } from 'drizzle-orm';
import { db } from './index.ts';
import { notifications, users } from './schema.ts';

const OWNER_ADMIN_EMAIL = (
  process.env['INITIAL_ADMIN_EMAIL'] ?? 'sumedha.bhasin@gmail.com'
).toLowerCase();

export function isInitialAdminEmail(email: string): boolean {
  return email.trim().toLowerCase() === OWNER_ADMIN_EMAIL;
}

export async function getOrCreateUser(uid: string, email: string, displayName = '') {
  try {
    const normalizedEmail = email.trim().toLowerCase();
    const shouldBeAdmin = isInitialAdminEmail(normalizedEmail);

    const existing = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
    if (existing.length > 0) {
      const current = existing[0];
      const nextRole = shouldBeAdmin ? 'admin' : current.role;
      const nextName = displayName || current.displayName;
      if (
        current.email !== normalizedEmail ||
        current.role !== nextRole ||
        current.displayName !== nextName
      ) {
        const [updated] = await db
          .update(users)
          .set({
            email: normalizedEmail,
            displayName: nextName,
            role: nextRole,
            updatedAt: new Date(),
          })
          .where(eq(users.id, current.id))
          .returning();
        return updated;
      }
      return current;
    }

    const [created] = await db
      .insert(users)
      .values({
        uid,
        email: normalizedEmail,
        displayName: displayName || normalizedEmail.split('@')[0] || 'Citizen',
        role: shouldBeAdmin ? 'admin' : 'citizen',
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email: normalizedEmail,
          updatedAt: new Date(),
        },
      })
      .returning();

    await db.insert(notifications).values({
      userId: created.id,
      title: 'Welcome to NIVORA',
      body: 'Start with The NIVORA Match to see preliminary schemes tailored to your journey, or save opportunities to revisit anytime.',
    });

    return created;
  } catch (error) {
    console.error('Database user upsert failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function getUserByUid(uid: string) {
  try {
    const rows = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
    return rows[0] ?? null;
  } catch (error) {
    console.error('Database user lookup failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}
