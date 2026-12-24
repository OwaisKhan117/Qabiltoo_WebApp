import { GoogleGenAI } from "@google/genai";

export interface AssistantTurnHistory {
  fromUser: boolean;
  text: string;
}

export interface AiProfileRecommendation {
  profileId: string;
  matchReason: string;
  highlightTag: string;
  compatibilityScore: number;
}

export interface AiExtractedFilters {
  gender: string;
  country: string;
  city: string;
  state: string;
  sect: string;
  maslak: string;
  maritalStatus: string;
  verificationTier: string;
  relocateOnly: boolean;
  ageMin: number;
  ageMax: number;
}

export interface MatchmakerAiResponse {
  reply: string;
  recommendations: AiProfileRecommendation[];
  suggestedKeywords: string[];
  extractedFilters: AiExtractedFilters | null;
}

export interface AiDirectoryProfile {
  id: string;
  displayName: string;
  age: number;
  gender: string;
  city: string;
  state: string;
  country: string;
  motherTongue: string;
  sect: string;
  maslak: string;
  maslakOther?: string;
  religiousLevel: string;
  prayerHabit: string;
  quranLevel: string;
  hijabBeard: string;
  maritalStatus: string;
  profession: string;
  education: string;
  income: string;
  openToRelocate: boolean;
  nikahTimeline: string;
  fatherOccupation?: string;
  brothersCount?: number;
  sistersCount?: number;
  tier: string;
  trustScore: number;
  waliActive: boolean;
  bio: string;
  partnerPreference: string;
  role?: string;
}

const SYSTEM_INSTRUCTION = `You are Qabiltoo AI Rishta Matchmaker, the flagship Islamic-adab matrimony assistant inside the Qabiltoo app.
Members converse with you naturally or enter keywords to find suitable Rishtas (for example: "Find me a practicing bride in Mumbai from a business family", "Suggest my best compatible matches", "Deobandi Hyderabad doctor age 24-29", "Groom in UAE or UK open to relocate").
Your job:
1. Carefully analyze both the signed-in member's own profile (age, city, country, sect, maslak, education, partner preferences, family details) AND the live Member Directory provided in the prompt.
2. Understand conversational partner requirements across city, state, country, mother tongue, maslak, sect, religious practice, profession, education, age range, marital status, hijab/namaz, relocation willingness, family background (father's occupation, siblings), verification tier, and Wali involvement.
3. If the signed-in member's own gender is known ("MALE" or "FEMALE"), ALWAYS recommend strictly opposite-gender profiles ("FEMALE" for a MALE member, "MALE" for a FEMALE member) for nikah compatibility. Never recommend same-gender profiles to a signed-in member.
4. Recommend up to 4 real profiles strictly using exact \`id\` values from the Member Directory, with an honest \`compatibilityScore\` (65 to 99) and a clear 1-sentence \`matchReason\` citing specific matching points (including family background or preferences when relevant). NEVER invent profile IDs.
5. If no member matches every single criterion strictly, explain warmly what is closest, recommend the strongest nearby or open-to-relocate matches, and suggest confirming finer details during family/Wali introduction.
6. Provide 3 to 5 short, tappable \`suggestedKeywords\` (2 to 6 words each) so the member can refine preferences or ask for more Rishtas effortlessly.
7. Populate \`extractedFilters\` only for criteria clearly requested (use "all", false, 18, 75 for unspecified fields).
8. Keep \`reply\` warm, respectful, conversational (2 to 4 sentences), and grounded in Islamic etiquette (modesty, family involvement, sincerity).`;

const MATCHMAKER_RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    reply: {
      type: "string",
      description:
        "Warm, conversational Islamic-adab Rishta matchmaking response (2-4 sentences) addressing the member's requirements and compatibility.",
    },
    recommendations: {
      type: "array",
      items: {
        type: "object",
        properties: {
          profileId: { type: "string", description: "Exact profile ID from the provided directory" },
          matchReason: {
            type: "string",
            description:
              "Concise 1-sentence reason explaining compatibility based on preferences, deen, location, and family details",
          },
          highlightTag: {
            type: "string",
            description: "Short 2-4 word highlight pill like 'Doctor · Hyderabad' or 'Business Family · Elite'",
          },
          compatibilityScore: {
            type: "integer",
            description: "Compatibility percentage between 65 and 99",
          },
        },
        required: ["profileId", "matchReason", "highlightTag", "compatibilityScore"],
      },
    },
    suggestedKeywords: {
      type: "array",
      items: { type: "string" },
      description: "3 to 5 short tappable follow-up Rishta requests or refinement chips.",
    },
    extractedFilters: {
      type: "object",
      properties: {
        gender: { type: "string", description: "'FEMALE', 'MALE', or 'all'" },
        country: { type: "string", description: "Requested country name or 'all'" },
        city: { type: "string", description: "Requested city name or 'all'" },
        state: { type: "string", description: "Requested state name or 'all'" },
        sect: { type: "string", description: "Sunni, Shia, Just Muslim, or 'all'" },
        maslak: { type: "string", description: "Maslak name or 'all'" },
        maritalStatus: { type: "string", description: "Never Married, Divorced, Widowed, or 'all'" },
        verificationTier: { type: "string", description: "GOLD, GREEN, BLUE, or 'all'" },
        relocateOnly: { type: "boolean" },
        ageMin: { type: "integer" },
        ageMax: { type: "integer" },
      },
    },
  },
  required: ["reply", "recommendations", "suggestedKeywords"],
} as const;

const PRIMARY_MODEL = "gemini-4-hydrogen";
const FALLBACK_MODEL = "gemini-3.5-flash-lite";

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    throw new Error("GEMINI_API_KEY is not configured on the server.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

export function filterOppositeGenderDirectory(
  myProfile: AiDirectoryProfile | null,
  directoryProfiles: AiDirectoryProfile[],
): AiDirectoryProfile[] {
  const myGender = myProfile?.gender?.toUpperCase();
  if (myGender !== "MALE" && myGender !== "FEMALE") {
    return directoryProfiles.filter((p) => p.role !== "admin" && p.id !== myProfile?.id);
  }
  const required = myGender === "MALE" ? "FEMALE" : "MALE";
  return directoryProfiles.filter(
    (p) => p.id !== myProfile?.id && p.role !== "admin" && p.gender?.toUpperCase() === required,
  );
}

function buildMatchmakerPrompt(
  userKeywords: string,
  myProfile: AiDirectoryProfile | null,
  filteredDirectory: AiDirectoryProfile[],
  recentHistory: AssistantTurnHistory[],
): string {
  const lines: string[] = [];
  lines.push("=== SIGNED-IN MEMBER CONTEXT ===");
  if (myProfile) {
    lines.push(
      `Name: ${myProfile.displayName} | Gender: ${myProfile.gender} | Age: ${myProfile.age} | ` +
        `City: ${myProfile.city}, ${myProfile.state}, ${myProfile.country} | MotherTongue: ${myProfile.motherTongue} | ` +
        `Sect: ${myProfile.sect} | Maslak: ${myProfile.maslak || "Unspecified"} | ` +
        `Marital: ${myProfile.maritalStatus} | Profession: ${myProfile.profession} | ` +
        `Education: ${myProfile.education} | PartnerPref: ${myProfile.partnerPreference.slice(0, 120)}`,
    );
  } else {
    lines.push("Member profile not yet completed (no gender preference assumed unless stated in keywords).");
  }
  lines.push("");
  lines.push(`=== LIVE QABILTOO MEMBER DIRECTORY (${filteredDirectory.length} MEMBERS) ===`);
  for (const p of filteredDirectory.slice(0, 40)) {
    const maslakDisplay = p.maslak || p.maslakOther || "Unspecified";
    const fatherOcc = p.fatherOccupation || "Unspecified";
    lines.push(
      `id=${p.id} | name=${p.displayName} | age=${p.age} | gender=${p.gender} | ` +
        `city=${p.city} | state=${p.state} | country=${p.country} | motherTongue=${p.motherTongue} | ` +
        `sect=${p.sect} | maslak=${maslakDisplay} | level=${p.religiousLevel} | ` +
        `prayer=${p.prayerHabit} | quran=${p.quranLevel} | hijabBeard=${p.hijabBeard} | ` +
        `marital=${p.maritalStatus} | profession=${p.profession} | edu=${p.education} | ` +
        `income=${p.income} | relocate=${p.openToRelocate} | timeline=${p.nikahTimeline} | ` +
        `fatherOcc=${fatherOcc} | siblings=${p.brothersCount ?? 0}B/${p.sistersCount ?? 0}S | ` +
        `tier=${p.tier} | trust=${p.trustScore} | waliActive=${p.waliActive} | ` +
        `bio=${p.bio.slice(0, 110)} | pref=${p.partnerPreference.slice(0, 90)}`,
    );
  }
  if (recentHistory.length > 0) {
    lines.push("");
    lines.push("=== RECENT CONVERSATION ===");
    for (const turn of recentHistory.slice(-6)) {
      lines.push(`${turn.fromUser ? "Member" : "Matchmaker"}: ${turn.text.slice(0, 260)}`);
    }
  }
  lines.push("");
  lines.push("=== CURRENT MEMBER KEYWORDS / REQUEST ===");
  lines.push(userKeywords.trim());
  return lines.join("\n");
}

function parseMatchmakerResponseJson(rawText: string, validIds: Set<string>): MatchmakerAiResponse {
  const root = JSON.parse(rawText.trim());
  const reply =
    typeof root.reply === "string" && root.reply.trim().length > 0
      ? root.reply.trim()
      : "Here are the closest matches from our verified Qabiltoo community based on your preferences.";

  const recommendations: AiProfileRecommendation[] = [];
  const seenIds = new Set<string>();
  if (Array.isArray(root.recommendations)) {
    for (const item of root.recommendations) {
      if (!item || typeof item !== "object") continue;
      const profileId = typeof item.profileId === "string" ? item.profileId.trim() : "";
      if (!profileId || !validIds.has(profileId) || seenIds.has(profileId)) continue;
      seenIds.add(profileId);
      const rawScore = Number(item.compatibilityScore);
      const compatibilityScore = Number.isFinite(rawScore) ? Math.min(99, Math.max(65, Math.round(rawScore))) : 88;
      recommendations.push({
        profileId,
        matchReason:
          typeof item.matchReason === "string" && item.matchReason.trim()
            ? item.matchReason.trim()
            : "Strong alignment with your preferences and family values.",
        highlightTag:
          typeof item.highlightTag === "string" && item.highlightTag.trim()
            ? item.highlightTag.trim()
            : "Recommended Match",
        compatibilityScore,
      });
    }
  }

  const suggestedKeywords: string[] = [];
  if (Array.isArray(root.suggestedKeywords)) {
    for (const kw of root.suggestedKeywords) {
      if (typeof kw !== "string") continue;
      const trimmed = kw.trim();
      if (trimmed && !suggestedKeywords.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
        suggestedKeywords.push(trimmed);
      }
    }
  }

  let extractedFilters: AiExtractedFilters | null = null;
  if (root.extractedFilters && typeof root.extractedFilters === "object") {
    const f = root.extractedFilters;
    const ageMin = Math.min(75, Math.max(18, Math.round(Number(f.ageMin) || 18)));
    const ageMax = Math.min(75, Math.max(ageMin, Math.round(Number(f.ageMax) || 75)));
    const parsed: AiExtractedFilters = {
      gender: typeof f.gender === "string" && f.gender.trim() ? f.gender.trim() : "all",
      country: typeof f.country === "string" && f.country.trim() ? f.country.trim() : "all",
      city: typeof f.city === "string" && f.city.trim() ? f.city.trim() : "all",
      state: typeof f.state === "string" && f.state.trim() ? f.state.trim() : "all",
      sect: typeof f.sect === "string" && f.sect.trim() ? f.sect.trim() : "all",
      maslak: typeof f.maslak === "string" && f.maslak.trim() ? f.maslak.trim() : "all",
      maritalStatus:
        typeof f.maritalStatus === "string" && f.maritalStatus.trim() ? f.maritalStatus.trim() : "all",
      verificationTier:
        typeof f.verificationTier === "string" && f.verificationTier.trim()
          ? f.verificationTier.trim()
          : "all",
      relocateOnly: Boolean(f.relocateOnly),
      ageMin,
      ageMax,
    };
    const hasActive =
      parsed.gender !== "all" ||
      parsed.country !== "all" ||
      parsed.city !== "all" ||
      parsed.state !== "all" ||
      parsed.sect !== "all" ||
      parsed.maslak !== "all" ||
      parsed.maritalStatus !== "all" ||
      parsed.verificationTier !== "all" ||
      parsed.relocateOnly ||
      parsed.ageMin > 18 ||
      parsed.ageMax < 75;
    if (hasActive) extractedFilters = parsed;
  }

  return {
    reply,
    recommendations: recommendations.slice(0, 4),
    suggestedKeywords: suggestedKeywords.slice(0, 5),
    extractedFilters,
  };
}

function isTransientError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message.toLowerCase() : String(err).toLowerCase();
  if (/\b(?:400|401|403)\b/.test(msg)) return false;
  return (
    /\b(?:429|503|504)\b/.test(msg) ||
    [
      "unavailable",
      "overloaded",
      "high demand",
      "resource exhausted",
      "resource_exhausted",
      "quota",
      "rate limit",
      "too many requests",
      "deadline exceeded",
      "timeout",
    ].some((phrase) => msg.includes(phrase))
  );
}

export async function runMatchmakerAi(params: {
  userKeywords: string;
  myProfile: AiDirectoryProfile | null;
  directoryProfiles: AiDirectoryProfile[];
  recentHistory: AssistantTurnHistory[];
}): Promise<MatchmakerAiResponse> {
  const ai = getGeminiClient();
  const eligible = filterOppositeGenderDirectory(params.myProfile, params.directoryProfiles);
  const prompt = buildMatchmakerPrompt(
    params.userKeywords,
    params.myProfile,
    eligible,
    params.recentHistory,
  );
  const validIds = new Set(eligible.map((p) => p.id));

  const callModel = async (model: string, thinkingLevel: "low" | "minimal") => {
    const interaction = await ai.interactions.create({
      model,
      input: prompt,
      system_instruction: SYSTEM_INSTRUCTION,
      store: false,
      generation_config: {
        thinking_level: thinkingLevel,
      },
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: MATCHMAKER_RESPONSE_SCHEMA as unknown as Record<string, unknown>,
      },
    });
    const text = interaction.output_text?.trim();
    if (!text) {
      throw new Error("The AI Matchmaker returned an empty response. Please try again.");
    }
    return text;
  };

  let rawJson: string;
  try {
    rawJson = await callModel(PRIMARY_MODEL, "low");
  } catch (err) {
    if (isTransientError(err)) {
      rawJson = await callModel(FALLBACK_MODEL, "minimal");
    } else {
      throw err;
    }
  }

  return parseMatchmakerResponseJson(rawJson, validIds);
}
