import type {
  EligibilityRules,
  SchemeDates,
  SchemeDocument,
  SchemeReference,
  SchemeTranslation,
} from './db/schema.ts';

export interface CategoryRecord {
  id: number;
  slug: string;
  name: string;
  description: string;
  imagePath: string | null;
  sortOrder: number;
}

export interface DepartmentRecord {
  id: number;
  name: string;
  level: string;
  officialUrl: string | null;
}

export interface SchemeRecord {
  id: number;
  slug: string;
  name: string;
  departmentId: number | null;
  departmentName: string;
  categorySlug: string;
  governmentLevel: 'Central' | 'State' | string;
  statesCovered: string[];
  summary: string;
  overview: string;
  benefits: string[];
  eligibilitySummary: string;
  eligibilityRules: EligibilityRules;
  documents: SchemeDocument[];
  applicationSteps: string[];
  importantDates: SchemeDates;
  officialUrl: string;
  sourceName: string;
  verificationDate: string;
  translations?: Record<string, SchemeTranslation> | null;
  published: boolean;
  isDemoRecord: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface PlatformStats {
  totalSchemes: number;
  statesCovered: number;
  departmentsCount: number;
  officialSourcesCount: number;
}

export interface UserProfile {
  id: number;
  email: string;
  displayName: string;
  role: 'citizen' | 'admin' | string;
  preferredLanguage: string;
  ageRange?: string | null;
  state?: string | null;
  district?: string | null;
  occupation?: string | null;
  education?: string | null;
  incomeRange?: string | null;
  gender?: string | null;
  specialConditions?: string[] | null;
  createdAt?: string;
}

export interface ConversationSummary {
  id: number;
  title: string;
  language: string;
  createdAt: string;
  updatedAt: string;
}

export interface ChatMessageRecord {
  id?: number;
  role: 'user' | 'assistant';
  content: string;
  references?: SchemeReference[];
  createdAt?: string;
}

export interface AssessmentRecord {
  id: number;
  profileSnapshot: Record<string, unknown>;
  potentialCount: number;
  needsInfoCount: number;
  unmatchedCount: number;
  topSchemeSlugs: string[] | null;
  createdAt: string;
}

export interface NotificationRecord {
  id: number;
  title: string;
  body: string;
  isRead: boolean;
  createdAt: string;
}

export interface RecentSearchRecord {
  id: number;
  query: string;
  filters: Record<string, string> | null;
  createdAt: string;
}

export interface FeedbackEntryRecord {
  id: number;
  userId: number | null;
  schemeId: number | null;
  subject: string;
  message: string;
  status: string;
  createdAt: string;
}

export interface AuditLogRecord {
  id: number;
  actorUid: string;
  actorEmail: string;
  action: string;
  entityType: string;
  entityId: string;
  summary: string;
  createdAt: string;
}
