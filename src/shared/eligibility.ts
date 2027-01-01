import { AGE_RANGES, INCOME_RANGES } from './constants.ts';
import type { EligibilityRules } from '../db/schema.ts';

export interface CitizenProfile {
  ageRange?: string | null;
  state?: string | null;
  district?: string | null;
  occupation?: string | null;
  education?: string | null;
  incomeRange?: string | null;
  gender?: string | null;
  specialConditions?: string[] | null;
}

export interface MatchableScheme {
  id: number;
  slug: string;
  name: string;
  departmentName: string;
  categorySlug: string;
  governmentLevel: string;
  statesCovered: string[];
  summary: string;
  benefits: string[];
  eligibilitySummary: string;
  eligibilityRules: EligibilityRules;
  documents: Array<{
    name: string;
    required: boolean;
    purpose: string;
    whereToObtain: string;
    guidanceUrl?: string;
  }>;
  officialUrl: string;
  verificationDate: string;
  importantDates: {
    status: string;
    openDate: string;
    deadlineDate: string;
    note: string;
  };
}

export type MatchGroup = 'potential' | 'needs_info' | 'unlikely';

export interface SchemeMatchEvaluation {
  scheme: MatchableScheme;
  group: MatchGroup;
  matchedCriteria: string[];
  unconfirmedCriteria: string[];
  unmatchedCriteria: string[];
}

const EDUCATION_RANK: Record<string, number> = {
  below_10th: 1,
  class_10: 2,
  class_12: 3,
  diploma: 3,
  undergraduate: 4,
  postgraduate: 5,
};

function formatInr(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function evaluateSchemeMatch(
  profile: CitizenProfile,
  scheme: MatchableScheme
): SchemeMatchEvaluation {
  const rules = scheme.eligibilityRules ?? {};
  const matchedCriteria: string[] = [];
  const unconfirmedCriteria: string[] = [];
  const unmatchedCriteria: string[] = [];

  // 1. State coverage
  const statesRule =
    rules.states && rules.states.length > 0 ? rules.states : scheme.statesCovered ?? ['ALL'];
  if (statesRule.includes('ALL')) {
    matchedCriteria.push('Open nationwide across all States and Union Territories');
  } else if (!profile.state) {
    unconfirmedCriteria.push(`Confirm residence in ${statesRule.join(', ')}`);
  } else if (statesRule.some((s) => s.toLowerCase() === profile.state?.toLowerCase())) {
    matchedCriteria.push(`Available in ${profile.state}`);
  } else {
    unmatchedCriteria.push(`Limited to ${statesRule.join(', ')} (your state: ${profile.state})`);
  }

  // 2. Age range
  if (rules.minAge != null || rules.maxAge != null) {
    const selectedAge = AGE_RANGES.find((a) => a.value === profile.ageRange);
    if (!selectedAge) {
      unconfirmedCriteria.push(
        `Age requirement: ${rules.minAge ?? 0}–${rules.maxAge ?? 'any'} years`
      );
    } else {
      const tooYoung = rules.minAge != null && selectedAge.max < rules.minAge;
      const tooOld = rules.maxAge != null && selectedAge.min > rules.maxAge;
      if (tooYoung || tooOld) {
        unmatchedCriteria.push(
          `Age requirement (${rules.minAge ?? 0}–${rules.maxAge ?? 'any'} yrs) may fall outside ${selectedAge.label}`
        );
      } else {
        matchedCriteria.push(`Age range (${selectedAge.label}) aligns with guideline`);
      }
    }
  }

  // 3. Occupation
  if (rules.occupations && rules.occupations.length > 0 && !rules.occupations.includes('ALL')) {
    if (!profile.occupation) {
      unconfirmedCriteria.push(
        `Confirm primary profile: ${rules.occupations.join(' / ').replaceAll('_', ' ')}`
      );
    } else if (rules.occupations.includes(profile.occupation)) {
      matchedCriteria.push(`Matches occupation focus (${profile.occupation.replaceAll('_', ' ')})`);
    } else {
      unmatchedCriteria.push(
        `Designed primarily for ${rules.occupations.join(', ').replaceAll('_', ' ')}`
      );
    }
  }

  // 4. Education level
  if (
    rules.educationLevels &&
    rules.educationLevels.length > 0 &&
    !rules.educationLevels.includes('ALL')
  ) {
    if (!profile.education) {
      unconfirmedCriteria.push(
        `Confirm education stage: ${rules.educationLevels.join(', ').replaceAll('_', ' ')}`
      );
    } else if (rules.educationLevels.includes(profile.education)) {
      matchedCriteria.push(`Education stage aligns (${profile.education.replaceAll('_', ' ')})`);
    } else {
      const userRank = EDUCATION_RANK[profile.education] ?? 0;
      const minRuleRank = Math.min(...rules.educationLevels.map((l) => EDUCATION_RANK[l] ?? 1));
      if (userRank >= minRuleRank) {
        unconfirmedCriteria.push(
          `Check exact education cut-off (${rules.educationLevels.join(', ').replaceAll('_', ' ')})`
        );
      } else {
        unmatchedCriteria.push(
          `Typically requires ${rules.educationLevels.join(' or ').replaceAll('_', ' ')}`
        );
      }
    }
  }

  // 5. Annual family income
  if (rules.maxIncomeInr != null) {
    const selectedIncome = INCOME_RANGES.find((i) => i.value === profile.incomeRange);
    if (!selectedIncome) {
      unconfirmedCriteria.push(`Confirm annual family income is within ${formatInr(rules.maxIncomeInr)}`);
    } else if (selectedIncome.value === 'above_8l' && rules.maxIncomeInr < 800000) {
      unmatchedCriteria.push(
        `Income threshold (${formatInr(rules.maxIncomeInr)}) is below selected bracket`
      );
    } else if (selectedIncome.maxInr <= rules.maxIncomeInr) {
      matchedCriteria.push(`Income bracket is within ${formatInr(rules.maxIncomeInr)} ceiling`);
    } else {
      unconfirmedCriteria.push(
        `Confirm exact income falls below ${formatInr(rules.maxIncomeInr)}`
      );
    }
  }

  // 6. Gender requirement
  if (rules.genderRequirement && rules.genderRequirement !== 'ALL') {
    if (!profile.gender || profile.gender === 'prefer_not_to_say') {
      unconfirmedCriteria.push(`Confirm eligibility for ${rules.genderRequirement} applicants`);
    } else if (profile.gender === rules.genderRequirement) {
      matchedCriteria.push(`Matches applicant category (${rules.genderRequirement})`);
    } else {
      unmatchedCriteria.push(`Focused on ${rules.genderRequirement} applicants`);
    }
  }

  // 7. Special conditions
  if (rules.specialConditions && rules.specialConditions.length > 0) {
    const userConds = profile.specialConditions ?? [];
    const matchedSpecial = rules.specialConditions.filter((c) => userConds.includes(c));
    if (matchedSpecial.length > 0) {
      matchedCriteria.push(
        `Meets noted criteria: ${matchedSpecial.join(', ').replaceAll('_', ' ')}`
      );
    } else {
      unconfirmedCriteria.push(
        `Confirm if applicable: ${rules.specialConditions.join(' or ').replaceAll('_', ' ')}`
      );
    }
  }

  let group: MatchGroup = 'potential';
  if (unmatchedCriteria.length > 0) {
    group = 'unlikely';
  } else if (unconfirmedCriteria.length > 0) {
    group = 'needs_info';
  }

  return {
    scheme,
    group,
    matchedCriteria,
    unconfirmedCriteria,
    unmatchedCriteria,
  };
}

export function evaluateAllSchemes(profile: CitizenProfile, list: MatchableScheme[]) {
  const evaluated = list.map((s) => evaluateSchemeMatch(profile, s));
  return {
    potential: evaluated.filter((e) => e.group === 'potential'),
    needs_info: evaluated.filter((e) => e.group === 'needs_info'),
    unlikely: evaluated.filter((e) => e.group === 'unlikely'),
  };
}
