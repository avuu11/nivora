import { GoogleGenAI } from '@google/genai';
import type { SchemeReference } from '../db/schema.ts';
import type { CitizenProfile } from '../shared/eligibility.ts';
import { SUPPORTED_LANGUAGES } from '../shared/constants.ts';

let client: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  const apiKey = process.env['GEMINI_API_KEY'];
  if (!apiKey) {
    throw new Error('Gemini API key is not configured on the server.');
  }
  if (!client) {
    client = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
  }
  return client;
}

export interface RetrievedSchemeContext {
  slug: string;
  name: string;
  departmentName: string;
  categorySlug: string;
  governmentLevel: string;
  statesCovered: string[];
  summary: string;
  overview: string;
  benefits: string[];
  eligibilitySummary: string;
  documents: Array<{ name: string; required: boolean; purpose: string; whereToObtain: string }>;
  applicationSteps: string[];
  importantDates: { status: string; openDate: string; deadlineDate: string; note: string };
  officialUrl: string;
  verificationDate: string;
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2);
}

export function retrieveRelevantSchemes(
  query: string,
  allSchemes: RetrievedSchemeContext[],
  profile?: CitizenProfile | null,
  focusSlug?: string | null,
  limit = 6
): RetrievedSchemeContext[] {
  const tokens = tokenize(query);

  const scored = allSchemes.map((s) => {
    let score = 0;
    const haystack = [
      s.name,
      s.departmentName,
      s.categorySlug,
      s.governmentLevel,
      s.statesCovered.join(' '),
      s.summary,
      s.overview,
      s.eligibilitySummary,
      s.benefits.join(' '),
      s.documents.map((d) => d.name).join(' '),
    ]
      .join(' ')
      .toLowerCase();

    if (focusSlug && s.slug === focusSlug) score += 100;

    for (const t of tokens) {
      if (s.name.toLowerCase().includes(t)) score += 8;
      else if (s.categorySlug.toLowerCase().includes(t)) score += 6;
      else if (s.statesCovered.some((st) => st.toLowerCase().includes(t))) score += 7;
      else if (haystack.includes(t)) score += 2;
    }

    // Gentle contextual intent synonyms
    if (/scholar|study|college|student|education|degree|tuition/i.test(query) && s.categorySlug === 'education') score += 9;
    if (/women|girl|mother|maternity|female|daughter|mahila/i.test(query) && s.categorySlug === 'women-child') score += 9;
    if (/farm|agri|crop|kisan|irrigation|rural/i.test(query) && s.categorySlug === 'agriculture') score += 9;
    if (/business|startup|entrepreneur|loan|msme|mudra|enterprise/i.test(query) && s.categorySlug === 'business') score += 9;
    if (/job|career|skill|employ|unemploy|youth|training/i.test(query) && s.categorySlug === 'employment') score += 9;
    if (/house|home|housing|flat|awas/i.test(query) && s.categorySlug === 'housing') score += 9;
    if (/health|hospital|medical|insurance|doctor/i.test(query) && s.categorySlug === 'healthcare') score += 9;
    if (/pension|senior|retire|security/i.test(query) && s.categorySlug === 'social-security') score += 9;

    // Gentle profile boost
    if (profile?.state && s.statesCovered.some((st) => st.toLowerCase() === profile.state?.toLowerCase())) {
      score += 5;
    }
    if (profile?.occupation && haystack.includes(profile.occupation.replace('_', ' '))) {
      score += 2;
    }

    return { scheme: s, score };
  });

  scored.sort((a, b) => b.score - a.score);
  const top = scored.filter((item) => item.score > 0).slice(0, limit);
  if (top.length > 0) return top.map((i) => i.scheme);
  return allSchemes.slice(0, Math.min(limit, 5));
}

export interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

export async function generateNovaReply(params: {
  question: string;
  history: ChatTurn[];
  retrievedSchemes: RetrievedSchemeContext[];
  languageCode: string;
  profile?: CitizenProfile | null;
}): Promise<{ reply: string; references: SchemeReference[] }> {
  const ai = getAiClient();
  const langMeta =
    SUPPORTED_LANGUAGES.find((l) => l.code === params.languageCode) ?? SUPPORTED_LANGUAGES[0];

  const contextBlock = params.retrievedSchemes
    .map(
      (s, idx) =>
        `[${idx + 1}] ${s.name} (slug: ${s.slug})\n` +
        `Level: ${s.governmentLevel} | States: ${s.statesCovered.join(', ')} | Department: ${s.departmentName}\n` +
        `Summary: ${s.summary}\n` +
        `Benefits: ${s.benefits.join('; ')}\n` +
        `Eligibility: ${s.eligibilitySummary}\n` +
        `Documents: ${s.documents.map((d) => `${d.name} (${d.required ? 'required' : 'optional'}): ${d.purpose}`).join('; ')}\n` +
        `Steps: ${s.applicationSteps.join(' -> ')}\n` +
        `Dates: ${s.importantDates.status} — ${s.importantDates.note}\n` +
        `Official URL: ${s.officialUrl} (Last checked: ${s.verificationDate})`
    )
    .join('\n\n');

  const profileNote =
    params.profile && Object.values(params.profile).some(Boolean)
      ? `Voluntarily shared citizen context (treat as preliminary only): State=${params.profile.state || 'not provided'}, Age=${params.profile.ageRange || 'not provided'}, Occupation=${params.profile.occupation || 'not provided'}, Education=${params.profile.education || 'not provided'}, Income=${params.profile.incomeRange || 'not provided'}.`
      : 'No personal profile provided yet.';

  const systemInstruction = `You are NOVA, the AI opportunity companion inside NIVORA — an independent Indian government scheme discovery platform.
Respond warmly, clearly, and concisely in ${langMeta.label} (${langMeta.native}). Keep scheme names recognizable (include official English names when helpful).

Strict accuracy rules:
1. Base all scheme facts ONLY on the VERIFIED RETRIEVED RECORDS below. Do NOT invent scheme names, rupee amounts, deadlines, percentages, phone numbers, or official URLs.
2. If the user asks about a scheme or detail not covered in the retrieved records, say clearly that it is not yet verified in NIVORA's indexed directory and advise checking the relevant official government portal.
3. Always describe eligibility guidance as preliminary — final eligibility and approval belong solely to the concerned government authority.
4. Structure answers cleanly with short paragraphs or concise bullet points so they are effortless to scan. Reference the official scheme names and portal domains when relevant.
5. ${profileNote}

VERIFIED RETRIEVED RECORDS:
${contextBlock || 'No matching records found in the current directory.'}`;

  const inputBlocks = [
    ...params.history.slice(-8).map((turn) => ({
      type: turn.role === 'user' ? ('user_input' as const) : ('model_output' as const),
      content: [{ type: 'text' as const, text: turn.content }],
    })),
    {
      type: 'user_input' as const,
      content: [{ type: 'text' as const, text: params.question }],
    },
  ];

  const interaction = await ai.interactions.create({
    model: 'gemini-helium',
    system_instruction: systemInstruction,
    input: inputBlocks,
    generation_config: { thinking_level: 'low' },
    store: false,
  });

  const replyText =
    interaction.output_text?.trim() ||
    "I couldn't generate a complete answer right now. Please try rephrasing your question or explore the Discover page directly.";

  const references: SchemeReference[] = params.retrievedSchemes.slice(0, 4).map((s) => ({
    slug: s.slug,
    name: s.name,
    department: s.departmentName,
    officialUrl: s.officialUrl,
  }));

  return { reply: replyText, references };
}
