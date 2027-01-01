import { relations } from 'drizzle-orm';
import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

export interface EligibilityRules {
  minAge?: number | null;
  maxAge?: number | null;
  states?: string[]; // ['ALL'] or list of Indian States/UTs
  occupations?: string[]; // ['ALL'] or list like 'student', 'farmer', 'entrepreneur', 'salaried', 'homemaker', 'job_seeker', 'senior'
  educationLevels?: string[]; // ['ALL'] or list like 'below_10th', 'class_10', 'class_12', 'undergraduate', 'postgraduate', 'diploma'
  maxIncomeInr?: number | null; // null means no strict income cap
  genderRequirement?: 'ALL' | 'female' | 'male' | 'other';
  specialConditions?: string[]; // e.g., ['girl_child', 'small_marginal_farmer', 'rural_household', 'bpl_card', 'startup_founder', 'sc_st_obc']
  notes?: string;
}

export interface SchemeDocument {
  name: string;
  required: boolean;
  purpose: string;
  whereToObtain: string;
  guidanceUrl?: string;
}

export interface SchemeDates {
  status: 'Open' | 'Annual Cycle' | 'Rolling' | 'Check Portal';
  openDate: string;
  deadlineDate: string;
  note: string;
}

export interface SchemeTranslation {
  name?: string;
  summary?: string;
  overview?: string;
  eligibilitySummary?: string;
  benefits?: string[];
  verifiedTranslation?: boolean;
}

export interface SchemeReference {
  slug: string;
  name: string;
  department: string;
  officialUrl: string;
}

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name').notNull().default(''),
  role: text('role').notNull().default('citizen'), // 'citizen' | 'admin'
  preferredLanguage: text('preferred_language').notNull().default('en'),
  ageRange: text('age_range'),
  state: text('state'),
  district: text('district'),
  occupation: text('occupation'),
  education: text('education'),
  incomeRange: text('income_range'),
  gender: text('gender'),
  specialConditions: jsonb('special_conditions').$type<string[]>().default([]),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const categories = pgTable('categories', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  description: text('description').notNull(),
  imagePath: text('image_path'),
  sortOrder: integer('sort_order').notNull().default(0),
});

export const departments = pgTable('departments', {
  id: serial('id').primaryKey(),
  name: text('name').notNull().unique(),
  level: text('level').notNull().default('Central'),
  officialUrl: text('official_url'),
});

export const schemes = pgTable('schemes', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  departmentId: integer('department_id').references(() => departments.id),
  departmentName: text('department_name').notNull(),
  categorySlug: text('category_slug').notNull(),
  governmentLevel: text('government_level').notNull(), // 'Central' | 'State'
  statesCovered: jsonb('states_covered').$type<string[]>().notNull().default(['ALL']),
  summary: text('summary').notNull(),
  overview: text('overview').notNull(),
  benefits: jsonb('benefits').$type<string[]>().notNull().default([]),
  eligibilitySummary: text('eligibility_summary').notNull(),
  eligibilityRules: jsonb('eligibility_rules').$type<EligibilityRules>().notNull().default({}),
  documents: jsonb('documents').$type<SchemeDocument[]>().notNull().default([]),
  applicationSteps: jsonb('application_steps').$type<string[]>().notNull().default([]),
  importantDates: jsonb('important_dates').$type<SchemeDates>().notNull(),
  officialUrl: text('official_url').notNull(),
  sourceName: text('source_name').notNull(),
  verificationDate: text('verification_date').notNull(),
  translations: jsonb('translations').$type<Record<string, SchemeTranslation>>().default({}),
  published: boolean('published').notNull().default(true),
  isDemoRecord: boolean('is_demo_record').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const savedSchemes = pgTable(
  'saved_schemes',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    schemeId: integer('scheme_id')
      .references(() => schemes.id, { onDelete: 'cascade' })
      .notNull(),
    savedAt: timestamp('saved_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('saved_schemes_user_scheme_idx').on(table.userId, table.schemeId)]
);

export const recentSearches = pgTable('recent_searches', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  query: text('query').notNull(),
  filters: jsonb('filters').$type<Record<string, string>>().default({}),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const eligibilityAssessments = pgTable('eligibility_assessments', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  profileSnapshot: jsonb('profile_snapshot').$type<Record<string, unknown>>().notNull(),
  potentialCount: integer('potential_count').notNull().default(0),
  needsInfoCount: integer('needs_info_count').notNull().default(0),
  unmatchedCount: integer('unmatched_count').notNull().default(0),
  topSchemeSlugs: jsonb('top_scheme_slugs').$type<string[]>().default([]),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const novaConversations = pgTable('nova_conversations', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  title: text('title').notNull(),
  language: text('language').notNull().default('en'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const novaMessages = pgTable('nova_messages', {
  id: serial('id').primaryKey(),
  conversationId: integer('conversation_id')
    .references(() => novaConversations.id, { onDelete: 'cascade' })
    .notNull(),
  role: text('role').notNull(), // 'user' | 'assistant'
  content: text('content').notNull(),
  references: jsonb('references').$type<SchemeReference[]>().default([]),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const documentChecklists = pgTable(
  'document_checklists',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    schemeId: integer('scheme_id')
      .references(() => schemes.id, { onDelete: 'cascade' })
      .notNull(),
    checkedDocs: jsonb('checked_docs').$type<string[]>().notNull().default([]),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('doc_checklists_user_scheme_idx').on(table.userId, table.schemeId)]
);

export const feedbackEntries = pgTable('feedback_entries', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id, { onDelete: 'set null' }),
  schemeId: integer('scheme_id').references(() => schemes.id, { onDelete: 'set null' }),
  subject: text('subject').notNull(),
  message: text('message').notNull(),
  status: text('status').notNull().default('open'), // 'open' | 'reviewed' | 'resolved'
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const auditLogs = pgTable('audit_logs', {
  id: serial('id').primaryKey(),
  actorUid: text('actor_uid').notNull(),
  actorEmail: text('actor_email').notNull(),
  action: text('action').notNull(),
  entityType: text('entity_type').notNull(),
  entityId: text('entity_id').notNull(),
  summary: text('summary').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const notifications = pgTable('notifications', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  title: text('title').notNull(),
  body: text('body').notNull(),
  isRead: boolean('is_read').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const usersRelations = relations(users, ({ many }) => ({
  savedSchemes: many(savedSchemes),
  recentSearches: many(recentSearches),
  assessments: many(eligibilityAssessments),
  conversations: many(novaConversations),
  checklists: many(documentChecklists),
  notifications: many(notifications),
}));

export const schemesRelations = relations(schemes, ({ one, many }) => ({
  department: one(departments, {
    fields: [schemes.departmentId],
    references: [departments.id],
  }),
  savedBy: many(savedSchemes),
}));

export const novaConversationsRelations = relations(novaConversations, ({ one, many }) => ({
  user: one(users, {
    fields: [novaConversations.userId],
    references: [users.id],
  }),
  messages: many(novaMessages),
}));

export const novaMessagesRelations = relations(novaMessages, ({ one }) => ({
  conversation: one(novaConversations, {
    fields: [novaMessages.conversationId],
    references: [novaConversations.id],
  }),
}));
