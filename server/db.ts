import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { Pool } from "pg";

export interface DbUser {
  id: string;
  email: string;
  phone: string;
  emailVerified: boolean;
  passwordHash: string | null;
  googleLinked: boolean;
  isAdmin: boolean;
  createdAt: number;
}

export interface DbProfile {
  id: string;
  ownerId: string;
  fullName: string;
  displayName: string;
  initials: string;
  age: number;
  gender: string;
  height: string;
  maritalStatus: string;
  onBehalfOf: string;
  createdBy: string;
  nationality: string;
  motherTongue: string;
  caste: string;
  city: string;
  state: string;
  country: string;
  profession: string;
  education: string;
  income: string;
  sect: string;
  religiousLevel: string;
  maslak: string;
  maslakOther: string;
  sectAndPractice: string;
  prayerHabit: string;
  quranLevel: string;
  hijabBeard: string;
  nikahTimeline: string;
  openToRelocate: boolean;
  waliRelation: string;
  waliName: string;
  waliActive: boolean;
  tier: "BLUE" | "GREEN" | "GOLD";
  trustScore: number;
  bio: string;
  partnerPreference: string;
  familySummary: string;
  fatherName: string;
  motherName: string;
  brothersCount: number;
  sistersCount: number;
  fatherOccupation: string;
  fatherOccupationOther: string;
  photoKey: string | null;
  photoGallery: string[];
  photoPrivacy: string;
  membershipTier: string;
  contactVisibility: string;
  role: string;
  active: boolean;
  featured: boolean;
  idStatus: string;
  idDeferred: boolean;
  contactEmail: string;
  contactPhone: string;
  isSeededDemo: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface DbPrivateContact {
  userId: string;
  email: string;
  phone: string;
  waliName: string;
  waliPhone: string;
  waliRelation: string;
  includeWaliFromStart: boolean;
  selectedPlan: string;
  membershipStatus: string;
  updatedAt: number;
}

export interface DbProposal {
  id: string;
  fromUid: string;
  fromName: string;
  toUid: string;
  toName: string;
  participantUids: string[];
  note: string;
  status: "PENDING" | "ACCEPTED" | "DECLINED";
  createdAt: number;
  updatedAt: number;
}

export interface DbPhotoRequest {
  id: string;
  requesterUid: string;
  requesterName: string;
  requesterGender: string;
  targetUid: string;
  targetName: string;
  participantUids: string[];
  status: "PENDING" | "ACCEPTED" | "DECLINED" | "REVOKED";
  createdAt: number;
  updatedAt: number;
}

export interface DbMatch {
  id: string;
  participantUids: string[];
  waliChaperoneEnabled: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface DbChatMessage {
  id: string;
  matchId: string;
  senderUid: string;
  senderName: string;
  text: string;
  waliVisible: boolean;
  createdAt: number;
}

export interface DbVerificationRequest {
  id: string;
  userId: string;
  profileId: string;
  memberName: string;
  city: string;
  documentType: string;
  waliContactStatus: string;
  submittedAt: string;
  targetTier: "BLUE" | "GREEN" | "GOLD";
  decision: "PENDING" | "APPROVED" | "REJECTED";
  lastFourDigits: string;
  dpdpConsent: boolean;
  rejectionReason: string;
  hasFrontFile: boolean;
  hasBackFile: boolean;
  guardianDocSubmitted: boolean;
  frontDocId: string;
  backDocId: string;
  guardianDocId: string;
  createdAt: number;
  updatedAt: number;
}

export interface DbPrivateIdDoc {
  id: string;
  ownerUid: string;
  docType: string;
  lastFourDigits: string;
  fileName: string;
  mimeType: string;
  encodedDataUri: string;
  side: "front" | "back" | "guardian";
  createdAt: number;
}

export interface DbReport {
  id: string;
  reporterUid: string;
  reporterName: string;
  reportedProfileId: string;
  reportedMemberName: string;
  reason: string;
  details: string;
  status: "OPEN" | "REVIEWED" | "DISMISSED";
  createdAt: number;
  updatedAt: number;
}

export interface DbStory {
  id: string;
  coupleNames: string;
  title: string;
  quote: string;
  story: string;
  city: string;
  country: string;
  marriedAt: string;
  featured: boolean;
  approved: boolean;
  imageKey: string | null;
  createdAt: number;
}

export interface DbUnlimitedLead {
  id: string;
  userId: string;
  profileId: string;
  memberName: string;
  mobileNumber: string;
  email: string;
  stage: "VISITOR" | "INTERESTED" | "PURCHASED";
  planId: string;
  planName: string;
  planPriceInr: number;
  membershipValidity: string;
  followUpStatus: "PENDING" | "CALLED" | "CONVERTED" | "NOT_INTERESTED";
  followUpNotes: string;
  activityAt: string;
  createdAt: number;
  updatedAt: number;
}

export interface DbProfileView {
  id: string;
  viewerUid: string;
  viewedUid: string;
  viewerName: string;
  viewerCity: string;
  viewerGender: string;
  viewerTier: "BLUE" | "GREEN" | "GOLD";
  viewedAt: string;
  createdAt: number;
}

export interface DbCrmRecord {
  profileId: string;
  crmCode: string;
  stage: string;
  accountStatus: string;
  assignedCounselor: string;
  lastContactedAt: string;
  nextFollowUpDate: string;
  notes: string;
  updatedAt: number;
}

interface OtpChallengeRecord {
  phone: string;
  codeHash: string;
  expiresAt: number;
  attempts: number;
  locked: boolean;
  lastSentAt: number;
  sendHistory: number[];
}

interface LockoutRecord {
  key: string;
  failedCount: number;
  windowStart: number;
  lockedUntil: number;
}

interface StoreSnapshot {
  users: DbUser[];
  profiles: DbProfile[];
  privateContacts: DbPrivateContact[];
  blocked: Array<{ ownerUid: string; targetUid: string }>;
  shortlists: Array<{ ownerUid: string; targetUid: string }>;
  unlockedContacts: Array<{ ownerUid: string; targetUid: string }>;
  proposals: DbProposal[];
  photoRequests: DbPhotoRequest[];
  matches: DbMatch[];
  chatMessages: DbChatMessage[];
  verifications: DbVerificationRequest[];
  privateIdDocs: DbPrivateIdDoc[];
  reports: DbReport[];
  stories: DbStory[];
  unlimitedLeads: DbUnlimitedLead[];
  profileViews: DbProfileView[];
  crmRecords: DbCrmRecord[];
  otpChallenges: OtpChallengeRecord[];
  authLockouts: LockoutRecord[];
}

const EPHEMERAL_SESSION_SECRET = crypto.randomBytes(32).toString("hex");
function getSessionSecret(): string {
  return process.env.SESSION_SECRET?.trim() || EPHEMERAL_SESSION_SECRET;
}

export function signSessionToken(payload: { uid: string; exp: number }): string {
  const body = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto.createHmac("sha256", getSessionSecret()).update(body).digest("base64url");
  return `${body}.${sig}`;
}

export function verifySessionToken(token: string | undefined): { uid: string } | null {
  if (!token || !token.includes(".")) return null;
  const [body, sig] = token.split(".", 2);
  if (!body || !sig) return null;
  const expected = crypto.createHmac("sha256", getSessionSecret()).update(body).digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
    if (typeof parsed.uid === "string" && typeof parsed.exp === "number" && parsed.exp > Date.now()) {
      return { uid: parsed.uid };
    }
  } catch {
    return null;
  }
  return null;
}

const PBKDF2_ITERATIONS = 120_000;
const PBKDF2_PREFIX = "$pbkdf2-sha256$";

export function hashPassword(rawPassword: string): string {
  const salt = crypto.randomBytes(16).toString("base64");
  const derived = crypto.pbkdf2Sync(rawPassword, Buffer.from(salt, "base64"), PBKDF2_ITERATIONS, 32, "sha256");
  return `${PBKDF2_PREFIX}${PBKDF2_ITERATIONS}$${salt}$${derived.toString("base64")}`;
}

export function verifyPasswordHash(rawPassword: string, encoded: string | null): boolean {
  if (!encoded || !encoded.startsWith(PBKDF2_PREFIX)) return false;
  const parts = encoded.split("$");
  // ["", "pbkdf2-sha256", iterations, salt, hash]
  if (parts.length !== 5) return false;
  const iterations = Number(parts[2]);
  const salt = parts[3];
  const expected = parts[4];
  if (!Number.isFinite(iterations) || iterations < 10_000 || !salt || !expected) return false;
  const derived = crypto.pbkdf2Sync(rawPassword, Buffer.from(salt, "base64"), iterations, 32, "sha256");
  const expectedBuf = Buffer.from(expected, "base64");
  return derived.length === expectedBuf.length && crypto.timingSafeEqual(derived, expectedBuf);
}

export function evaluatePasswordStrength(raw: string): { score: number; label: string; progress: number } {
  let score = 0;
  if (raw.length >= 8) score++;
  if (/[A-Za-z]/.test(raw) && /\d/.test(raw)) score++;
  if (raw.length >= 12 || /[^A-Za-z0-9]/.test(raw)) score++;
  const label = score === 0 ? "Too weak" : score === 1 ? "Weak" : score === 2 ? "Good" : "Strong";
  return { score, label, progress: Math.min(1, score / 3) };
}

function buildSeedProfiles(): DbProfile[] {
  const now = Date.now();
  const raw: Array<Partial<DbProfile> & { id: string; fullName: string; displayName: string; gender: "MALE" | "FEMALE" }> = [
    {
      id: "seed_f1",
      fullName: "Ayesha Siddiqui",
      displayName: "Ayesha S.",
      initials: "AS",
      age: 26,
      gender: "FEMALE",
      height: "5 ft 4 in",
      maritalStatus: "Never Married",
      onBehalfOf: "self",
      createdBy: "SELF",
      city: "Mumbai",
      state: "Maharashtra",
      country: "India",
      motherTongue: "Urdu",
      caste: "Siddiqui",
      profession: "Architect",
      education: "B.Arch, JJ College of Architecture",
      income: "₹12–15 LPA",
      sect: "Sunni",
      religiousLevel: "Very Practicing",
      maslak: "Deobandi",
      prayerHabit: "5 times daily",
      quranLevel: "Reads with Tajweed",
      hijabBeard: "Yes, always",
      nikahTimeline: "Within 6–12 months",
      openToRelocate: true,
      waliRelation: "Father",
      waliName: "Tariq Siddiqui",
      waliActive: true,
      tier: "GOLD",
      trustScore: 92,
      bio: "Architect by profession, grounded in faith by choice. I design sustainable mosques and homes and spend weekends reading Seerah and baking sourdough for my parents.",
      partnerPreference: "Seeking a practicing, emotionally mature groom aged 26–32 who values deen, kindness, and family respect. Mumbai-based preferred — though I can relocate for the right person, insha'Allah.",
      familySummary: "Father is a retired bank manager, mother a school teacher. One elder brother (married, in Dubai) and a younger sister in college. We are a religious, educated, close-knit family from a respected Mumbai family.",
      fatherOccupation: "Retired Bank Manager",
      brothersCount: 1,
      sistersCount: 1,
      photoKey: "profile_f1",
      membershipTier: "Gold",
      contactEmail: "ayesha@demo.qabiltoo.in",
      contactPhone: "+919820012345",
      featured: true,
    },
    {
      id: "seed_f2",
      fullName: "Zoya Khan",
      displayName: "Zoya K.",
      initials: "ZK",
      age: 24,
      gender: "FEMALE",
      height: "5 ft 5 in",
      maritalStatus: "Never Married",
      onBehalfOf: "self",
      createdBy: "SELF",
      city: "New Delhi",
      state: "Delhi",
      country: "India",
      motherTongue: "Urdu",
      caste: "Khan",
      profession: "Junior Advocate, Delhi High Court",
      education: "BA LLB (Hons), National Law University",
      income: "₹9–12 LPA",
      sect: "Sunni",
      religiousLevel: "Moderate",
      maslak: "Prefer not to say",
      prayerHabit: "Regularly",
      quranLevel: "Reads regularly",
      hijabBeard: "Yes, mostly",
      nikahTimeline: "Within 6–12 months",
      openToRelocate: false,
      waliRelation: "Father",
      waliName: "Justice (Retd.) Ameer Khan",
      waliActive: true,
      tier: "GOLD",
      trustScore: 88,
      bio: "I argue for a living and argue with love at home — my Abba says I was born with a lawyer's tongue and a poet's heart. I enjoy qawwali nights at Nizamuddin Dargah and mentoring first-generation law students.",
      partnerPreference: "A groom aged 24–30 with progressive thinking and rooted values. Should respect my career — I intend to keep practicing. Delhi/NCR preferred.",
      familySummary: "Father is a chartered accountant, mother a homemaker. Two younger brothers — one studying engineering, one in school.",
      fatherOccupation: "Chartered Accountant",
      brothersCount: 2,
      sistersCount: 0,
      photoKey: "profile_f2",
      membershipTier: "Free",
      contactEmail: "zoya@demo.qabiltoo.in",
      contactPhone: "+919910045677",
      featured: true,
    },
    {
      id: "seed_f3",
      fullName: "Fatima Rizvi",
      displayName: "Fatima R.",
      initials: "FR",
      age: 28,
      gender: "FEMALE",
      height: "5 ft 2 in",
      maritalStatus: "Never Married",
      onBehalfOf: "family",
      createdBy: "PARENT",
      city: "Hyderabad",
      state: "Telangana",
      country: "India",
      motherTongue: "Urdu",
      caste: "Rizvi",
      profession: "Paediatrician",
      education: "MBBS, MD (Paediatrics), Osmania",
      income: "₹18–24 LPA",
      sect: "Shia",
      religiousLevel: "Very Practicing",
      maslak: "Ahle Tashayyu (Shia)",
      prayerHabit: "5 times daily",
      quranLevel: "Reads with Tajweed",
      hijabBeard: "Yes, always",
      nikahTimeline: "Within 3–6 months",
      openToRelocate: false,
      waliRelation: "Father",
      waliName: "Dr. Abbas Rizvi",
      waliActive: true,
      tier: "GOLD",
      trustScore: 94,
      bio: "Children call me Dr. Fatu and give me drawings of me as a superhero — best salary supplement ever! I'm a Hyderabad doctor with Lucknowi roots, majalis-attending and biryani-defending.",
      partnerPreference: "Seeking a professional groom aged 27–33 (medicine preferred but not required), Shia, practicing, family-oriented.",
      familySummary: "Father is a senior paediatrician, mother a homemaker with a green thumb. Well-known medical family of Old City Hyderabad.",
      fatherOccupation: "Doctor / Surgeon",
      brothersCount: 1,
      sistersCount: 0,
      photoKey: "profile_f3",
      membershipTier: "Silver",
      contactEmail: "fatima@demo.qabiltoo.in",
      contactPhone: "+919000033445",
      featured: true,
    },
    {
      id: "seed_f4",
      fullName: "Maryam Ansari",
      displayName: "Maryam A.",
      initials: "MA",
      age: 25,
      gender: "FEMALE",
      height: "5 ft 4 in",
      maritalStatus: "Never Married",
      onBehalfOf: "family",
      createdBy: "PARENT",
      city: "Lucknow",
      state: "Uttar Pradesh",
      country: "India",
      motherTongue: "Urdu",
      caste: "Ansari",
      profession: "Lecturer",
      education: "MA English Literature, AMU",
      income: "₹6–9 LPA",
      sect: "Sunni",
      religiousLevel: "Very Practicing",
      maslak: "Barelvi",
      prayerHabit: "5 times daily",
      quranLevel: "Reads with Tajweed",
      hijabBeard: "Yes, always",
      nikahTimeline: "Within 6–12 months",
      openToRelocate: true,
      waliRelation: "Father",
      waliName: "Iqbal Ansari",
      waliActive: true,
      tier: "GREEN",
      trustScore: 82,
      bio: "A Lucknowi girl who believes adab is the real luxury. I teach English literature and keep my daily tilawat. Family is everything to us — three generations under one roof, Alhamdulillah.",
      partnerPreference: "A groom 25–31, rooted in faith and family values, ideally from UP or nearby. Must respect elders — tehzeeb is non-negotiable.",
      familySummary: "Grandfather was a noted Urdu poet; father runs a publishing house; mother teaches at a girls' school.",
      fatherOccupation: "Publishing Business",
      brothersCount: 1,
      sistersCount: 1,
      photoKey: "profile_f4",
      membershipTier: "Free",
      contactEmail: "maryam@demo.qabiltoo.in",
      contactPhone: "+919415022110",
      featured: true,
    },
    {
      id: "seed_f5",
      fullName: "Khadija Farooqui",
      displayName: "Khadija F.",
      initials: "KF",
      age: 27,
      gender: "FEMALE",
      height: "5 ft 6 in",
      maritalStatus: "Never Married",
      onBehalfOf: "self",
      createdBy: "SELF",
      city: "Bengaluru",
      state: "Karnataka",
      country: "India",
      motherTongue: "Urdu",
      caste: "Farooqui",
      profession: "Software Engineer",
      education: "B.Tech Computer Science, VTU",
      income: "₹15–25 LPA",
      sect: "Sunni",
      religiousLevel: "Moderate",
      maslak: "Deobandi",
      prayerHabit: "Regularly",
      quranLevel: "Reads regularly",
      hijabBeard: "Yes, mostly",
      nikahTimeline: "Within 6–12 months",
      openToRelocate: false,
      waliRelation: "Father",
      waliName: "Farooqui Ahmed",
      waliActive: true,
      tier: "GREEN",
      trustScore: 78,
      bio: "Code by day, crochet by night. I take my deen seriously but quietly — jummah, Ramadan, charity — and believe a good marriage is built on kindness and shared laughter.",
      partnerPreference: "A professional aged 26–33 who is grounded, prayerful and family-oriented. Bengaluru or willing to relocate here.",
      familySummary: "Father is a civil engineer in Hyderabad; mother a homemaker. One younger sister studying design.",
      fatherOccupation: "Civil Engineer",
      brothersCount: 0,
      sistersCount: 1,
      photoKey: "profile_f5",
      membershipTier: "Free",
      contactEmail: "khadija@demo.qabiltoo.in",
      contactPhone: "+919845077889",
      featured: false,
    },
    {
      id: "seed_f6",
      fullName: "Sana Malik",
      displayName: "Sana M.",
      initials: "SM",
      age: 23,
      gender: "FEMALE",
      height: "5 ft 3 in",
      maritalStatus: "Never Married",
      onBehalfOf: "self",
      createdBy: "SELF",
      city: "Pune",
      state: "Maharashtra",
      country: "India",
      motherTongue: "Urdu",
      caste: "Malik",
      profession: "Boutique Owner",
      education: "BBA, Symbiosis",
      income: "₹5–10 LPA",
      sect: "Sunni",
      religiousLevel: "Moderate",
      maslak: "Tablighi Jamaat",
      prayerHabit: "Occasionally",
      quranLevel: "Learning",
      hijabBeard: "Yes, mostly",
      nikahTimeline: "Within 1–2 years",
      openToRelocate: true,
      waliRelation: "Father",
      waliName: "Rafiq Malik",
      waliActive: true,
      tier: "BLUE",
      trustScore: 64,
      bio: "I run a small modest-fashion boutique in Pune — stitching dreams one dupatta at a time. Growing in my deen at my own pace and would love a partner who grows with me.",
      partnerPreference: "A kind, patient groom aged 24–30, preferably in business or a stable job. Pune/Mumbai preferred.",
      familySummary: "Father owns a hardware business; mother a homemaker. Three elder siblings — all married and settled.",
      fatherOccupation: "Business Owner",
      brothersCount: 2,
      sistersCount: 1,
      photoKey: "profile_f6",
      membershipTier: "Free",
      contactEmail: "sana@demo.qabiltoo.in",
      contactPhone: "+919765011223",
      featured: false,
    },
    {
      id: "seed_f7",
      fullName: "Rumana Haque",
      displayName: "Rumana H.",
      initials: "RH",
      age: 29,
      gender: "FEMALE",
      height: "5 ft 2 in",
      maritalStatus: "Divorced",
      onBehalfOf: "family",
      createdBy: "RELATIVE",
      city: "Kolkata",
      state: "West Bengal",
      country: "India",
      motherTongue: "Bengali",
      caste: "Sheikh",
      profession: "Assistant Professor",
      education: "PhD Urdu Literature, Calcutta University",
      income: "₹9–12 LPA",
      sect: "Sunni",
      religiousLevel: "Very Practicing",
      maslak: "Deobandi",
      prayerHabit: "5 times daily",
      quranLevel: "Hafiz",
      hijabBeard: "Yes, always",
      nikahTimeline: "Within 6–12 months",
      openToRelocate: false,
      waliRelation: "Brother",
      waliName: "Adeel Haque",
      waliActive: true,
      tier: "GOLD",
      trustScore: 91,
      bio: "A Hafiza, a professor, and a survivor of a brief early marriage that taught me sabr. No children. Teaching my students that faith and intellect are friends.",
      partnerPreference: "A mature, kind man aged 30–40 who values companionship over superficiality. Widowers and divorcees welcome. Kolkata preferred.",
      familySummary: "Mother is a retired headmistress; father passed away in 2019, rahimahullah. One elder brother in Kolkata.",
      fatherOccupation: "Late (Retired Educator)",
      brothersCount: 1,
      sistersCount: 0,
      photoKey: "profile_f7",
      membershipTier: "Silver",
      contactEmail: "rumana@demo.qabiltoo.in",
      contactPhone: "+919830055221",
      featured: true,
    },
    {
      id: "seed_f8",
      fullName: "Hafsa Sheikh",
      displayName: "Hafsa S.",
      initials: "HS",
      age: 24,
      gender: "FEMALE",
      height: "5 ft 4 in",
      maritalStatus: "Never Married",
      onBehalfOf: "self",
      createdBy: "SELF",
      city: "Ahmedabad",
      state: "Gujarat",
      country: "India",
      motherTongue: "Gujarati",
      caste: "Sheikh",
      profession: "Dentist",
      education: "BDS, Gujarat University",
      income: "₹9–12 LPA",
      sect: "Sunni",
      religiousLevel: "Very Practicing",
      maslak: "Salafi",
      prayerHabit: "Regularly",
      quranLevel: "Reads with Tajweed",
      hijabBeard: "Yes, always",
      nikahTimeline: "Within 6–12 months",
      openToRelocate: true,
      waliRelation: "Father",
      waliName: "Iqbal Sheikh",
      waliActive: true,
      tier: "GREEN",
      trustScore: 85,
      bio: "I make people smile for a living — literally. A dentist in Ahmedabad who loves sunnah fasting on Mondays and Thursdays and organising community dental camps.",
      partnerPreference: "A groom aged 25–31, established or in a respected profession, who prays and keeps good company. Gujarat-based preferred.",
      familySummary: "Father is a jeweller; mother a homemaker. One elder sister married in Surat, one younger brother in commerce.",
      fatherOccupation: "Jewellery Business",
      brothersCount: 1,
      sistersCount: 1,
      photoKey: "profile_f8",
      membershipTier: "Free",
      contactEmail: "hafsa@demo.qabiltoo.in",
      contactPhone: "+919825088334",
      featured: true,
    },
    {
      id: "seed_f9",
      fullName: "Amira Rahman",
      displayName: "Amira R.",
      initials: "AR",
      age: 26,
      gender: "FEMALE",
      height: "5 ft 6 in",
      maritalStatus: "Never Married",
      onBehalfOf: "self",
      createdBy: "SELF",
      city: "Dubai",
      state: "Dubai",
      country: "United Arab Emirates",
      motherTongue: "Tamil",
      caste: "Sheikh",
      profession: "Brand Manager",
      education: "MBA Marketing, University of Wollongong Dubai",
      income: "AED 25–30k/month",
      sect: "Just Muslim",
      religiousLevel: "Moderate",
      maslak: "Prefer not to say",
      prayerHabit: "Regularly",
      quranLevel: "Reads regularly",
      hijabBeard: "Yes, mostly",
      nikahTimeline: "Within 6–12 months",
      openToRelocate: false,
      waliRelation: "Father",
      waliName: "Capt. Kabir Rahman",
      waliActive: true,
      tier: "GOLD",
      trustScore: 89,
      bio: "Born in Chennai, raised in Dubai — I'm a third-culture kid who makes the meanest sambar and the best marketing decks. I pray, keep my fasts, and video-call Ammi every single day.",
      partnerPreference: "A groom aged 26–33, based in UAE or willing to relocate there, professionally established. Deen-conscious with a global outlook.",
      familySummary: "Father is a retired merchant navy captain; mother a homemaker in Chennai. One younger brother studying in Canada.",
      fatherOccupation: "Retired Merchant Navy Captain",
      brothersCount: 1,
      sistersCount: 0,
      photoKey: "profile_f9",
      membershipTier: "Gold",
      contactEmail: "amira@demo.qabiltoo.in",
      contactPhone: "+971501234567",
      featured: true,
    },
    {
      id: "seed_f10",
      fullName: "Lubna Qureshi",
      displayName: "Lubna Q.",
      initials: "LQ",
      age: 31,
      gender: "FEMALE",
      height: "5 ft 5 in",
      maritalStatus: "Never Married",
      onBehalfOf: "self",
      createdBy: "SELF",
      city: "London",
      state: "Greater London",
      country: "United Kingdom",
      motherTongue: "Gujarati",
      caste: "Qureshi",
      profession: "Pharmacist (NHS)",
      education: "MPharm, UCL School of Pharmacy",
      income: "£48–55k/year",
      sect: "Sunni",
      religiousLevel: "Moderate",
      maslak: "Deobandi",
      prayerHabit: "Regularly",
      quranLevel: "Reads regularly",
      hijabBeard: "Yes, always",
      nikahTimeline: "Within 6–12 months",
      openToRelocate: false,
      waliRelation: "Father",
      waliName: "Yusuf Qureshi",
      waliActive: true,
      tier: "GREEN",
      trustScore: 80,
      bio: "A Londoner with Gujarati roots and a deep love for both Earl Grey and masala chai. I work for the NHS, volunteer at our local food bank, and keep faith central.",
      partnerPreference: "A groom aged 29–36 based in the UK, professionally settled, who is kind, prayerful and family-inclusive.",
      familySummary: "Parents migrated from Gujarat in the 80s; father ran a textile shop, now retired. One married sister in Leicester.",
      fatherOccupation: "Retired Textile Merchant",
      brothersCount: 0,
      sistersCount: 1,
      photoKey: "profile_f10",
      membershipTier: "Assisted",
      contactEmail: "lubna@demo.qabiltoo.in",
      contactPhone: "+447700900123",
      featured: false,
    },
    {
      id: "seed_m1",
      fullName: "Zaid Ahmed",
      displayName: "Zaid A.",
      initials: "ZA",
      age: 28,
      gender: "MALE",
      height: "5 ft 10 in",
      maritalStatus: "Never Married",
      onBehalfOf: "self",
      createdBy: "SELF",
      city: "Mumbai",
      state: "Maharashtra",
      country: "India",
      motherTongue: "Urdu",
      caste: "Sheikh",
      profession: "Senior Software Engineer",
      education: "M.Tech, IIT Bombay",
      income: "₹25–50 LPA",
      sect: "Sunni",
      religiousLevel: "Very Practicing",
      maslak: "Deobandi",
      prayerHabit: "5 times daily",
      quranLevel: "Reads with Tajweed",
      hijabBeard: "Yes, always",
      nikahTimeline: "Within 6–12 months",
      openToRelocate: true,
      waliRelation: "Father",
      waliName: "Family Coordinated",
      waliActive: true,
      tier: "GOLD",
      trustScore: 93,
      bio: "I lead a small halaqah at our local masjid on Fridays, play cricket badly on Sundays, and cook a genuinely good nihari. Caring for my parents is a joy, not a duty.",
      partnerPreference: "A bride aged 23–29 who values deen and family, education preferred but character above all. Mumbai-based or willing to make it home.",
      familySummary: "Father is a retired railways officer; mother a homemaker. One younger sister studying medicine.",
      fatherOccupation: "Retired Railways Officer",
      brothersCount: 0,
      sistersCount: 1,
      photoKey: "profile_m1",
      membershipTier: "Gold",
      contactEmail: "zaid@demo.qabiltoo.in",
      contactPhone: "+919820199881",
      featured: true,
    },
    {
      id: "seed_m2",
      fullName: "Imran Siddique",
      displayName: "Imran S.",
      initials: "IS",
      age: 30,
      gender: "MALE",
      height: "5 ft 8 in",
      maritalStatus: "Never Married",
      onBehalfOf: "self",
      createdBy: "SELF",
      city: "New Delhi",
      state: "Delhi",
      country: "India",
      motherTongue: "Urdu",
      caste: "Siddiqui",
      profession: "Chartered Accountant (Own Practice)",
      education: "CA, ICAI",
      income: "₹18–24 LPA",
      sect: "Sunni",
      religiousLevel: "Very Practicing",
      maslak: "Deobandi",
      prayerHabit: "5 times daily",
      quranLevel: "Reads regularly",
      hijabBeard: "Yes, always",
      nikahTimeline: "Within 6–12 months",
      openToRelocate: false,
      waliRelation: "Father",
      waliName: "Family Coordinated",
      waliActive: false,
      tier: "GREEN",
      trustScore: 86,
      bio: "I run my own CA practice in Delhi — numbers by profession, nihari by passion. I teach accounts to madrasa students who dream of commerce degrees.",
      partnerPreference: "A bride aged 23–29, educated and grounded in deen, from a respectable family. Delhi/NCR preferred.",
      familySummary: "Father is a retired government school principal; mother a homemaker. Two younger sisters, both married.",
      fatherOccupation: "Retired School Principal",
      brothersCount: 0,
      sistersCount: 2,
      photoKey: "profile_m2",
      membershipTier: "Silver",
      contactEmail: "imran@demo.qabiltoo.in",
      contactPhone: "+919811223344",
      featured: true,
    },
    {
      id: "seed_m3",
      fullName: "Arman Hussain",
      displayName: "Arman H.",
      initials: "AH",
      age: 27,
      gender: "MALE",
      height: "5 ft 10 in",
      maritalStatus: "Never Married",
      onBehalfOf: "self",
      createdBy: "SELF",
      city: "Hyderabad",
      state: "Telangana",
      country: "India",
      motherTongue: "Telugu",
      caste: "Sheikh",
      profession: "Cardiology Resident",
      education: "MBBS, MD (Cardiology, pursuing)",
      income: "₹12–15 LPA",
      sect: "Shia",
      religiousLevel: "Very Practicing",
      maslak: "Ahle Tashayyu (Shia)",
      prayerHabit: "5 times daily",
      quranLevel: "Reads with Tajweed",
      hijabBeard: "Yes, mostly",
      nikahTimeline: "Within 6–12 months",
      openToRelocate: true,
      waliRelation: "Father",
      waliName: "Family Coordinated",
      waliActive: false,
      tier: "GREEN",
      trustScore: 83,
      bio: "Third-generation doctor finishing cardiology residency in Hyderabad. I attend majalis regularly, play football to decompress, and make Ammi's shammi kebabs.",
      partnerPreference: "A bride aged 24–29, Shia, educated, family-oriented. Hyderabad or open to moving for the right match.",
      familySummary: "Father is an orthopaedic surgeon; mother a gynaecologist. One elder sister married in Bengaluru.",
      fatherOccupation: "Orthopaedic Surgeon",
      brothersCount: 0,
      sistersCount: 1,
      photoKey: "profile_m3",
      membershipTier: "Free",
      contactEmail: "arman@demo.qabiltoo.in",
      contactPhone: "+919849011223",
      featured: false,
    },
    {
      id: "seed_m4",
      fullName: "Yusuf Patel",
      displayName: "Yusuf P.",
      initials: "YP",
      age: 26,
      gender: "MALE",
      height: "5 ft 7 in",
      maritalStatus: "Never Married",
      onBehalfOf: "self",
      createdBy: "SELF",
      city: "Bengaluru",
      state: "Karnataka",
      country: "India",
      motherTongue: "Gujarati",
      caste: "Patel",
      profession: "Product Manager",
      education: "B.Tech, NIT Surathkal",
      income: "₹15–25 LPA",
      sect: "Just Muslim",
      religiousLevel: "Moderate",
      maslak: "Prefer not to say",
      prayerHabit: "Regularly",
      quranLevel: "Reads regularly",
      hijabBeard: "Sometimes",
      nikahTimeline: "Within 6–12 months",
      openToRelocate: false,
      waliRelation: "Father",
      waliName: "Family Coordinated",
      waliActive: false,
      tier: "BLUE",
      trustScore: 71,
      bio: "I build products by day and rebuild my intention by night. Love long cycling rides, historical fiction, and my mother's dhokla.",
      partnerPreference: "A bride aged 23–28, kind-hearted and open-minded, with a personal relationship with her faith. Bengaluru preferred.",
      familySummary: "Father is a businessman in Ahmedabad; mother a homemaker. One elder brother married with kids.",
      fatherOccupation: "Business Owner",
      brothersCount: 1,
      sistersCount: 0,
      photoKey: "profile_m4",
      membershipTier: "Free",
      contactEmail: "yusuf@demo.qabiltoo.in",
      contactPhone: "+919880044556",
      featured: false,
    },
    {
      id: "seed_m5",
      fullName: "Bilal Mirza",
      displayName: "Bilal M.",
      initials: "BM",
      age: 32,
      gender: "MALE",
      height: "5 ft 8 in",
      maritalStatus: "Never Married",
      onBehalfOf: "family",
      createdBy: "PARENT",
      city: "Lucknow",
      state: "Uttar Pradesh",
      country: "India",
      motherTongue: "Urdu",
      caste: "Mirza",
      profession: "Textile Business Owner",
      education: "B.Com, Lucknow University",
      income: "₹25–50 LPA",
      sect: "Sunni",
      religiousLevel: "Very Practicing",
      maslak: "Barelvi",
      prayerHabit: "5 times daily",
      quranLevel: "Hafiz",
      hijabBeard: "Yes, always",
      nikahTimeline: "Within 3–6 months",
      openToRelocate: false,
      waliRelation: "Father",
      waliName: "Mirza Family Patriarch",
      waliActive: true,
      tier: "GOLD",
      trustScore: 90,
      bio: "A Hafiz-e-Quran who runs our family's 60-year-old textile house in Lucknow. Business is in my blood; deen is my backbone.",
      partnerPreference: "A bride aged 24–29, Hafiza or deeply connected to the Quran preferred, from a family of good akhlaq. Lucknow/UP preferred.",
      familySummary: "The Mirzas of Chowk — a well-known textile family. Father is the patriarch; mother manages the home.",
      fatherOccupation: "Textile Business Patriarch",
      brothersCount: 2,
      sistersCount: 2,
      photoKey: "profile_m5",
      membershipTier: "Unlimited",
      contactEmail: "bilal@demo.qabiltoo.in",
      contactPhone: "+919839066778",
      featured: true,
    },
    {
      id: "seed_m6",
      fullName: "Omar Faruqi",
      displayName: "Omar F.",
      initials: "OF",
      age: 29,
      gender: "MALE",
      height: "5 ft 9 in",
      maritalStatus: "Never Married",
      onBehalfOf: "self",
      createdBy: "SELF",
      city: "Chennai",
      state: "Tamil Nadu",
      country: "India",
      motherTongue: "Tamil",
      caste: "Farooqui",
      profession: "Research Scientist",
      education: "PhD Data Science, IIT Madras",
      income: "₹15–25 LPA",
      sect: "Sunni",
      religiousLevel: "Very Practicing",
      maslak: "Sufi",
      prayerHabit: "Regularly",
      quranLevel: "Reads with Tajweed",
      hijabBeard: "Yes, mostly",
      nikahTimeline: "Within 6–12 months",
      openToRelocate: true,
      waliRelation: "Father",
      waliName: "Family Coordinated",
      waliActive: false,
      tier: "GREEN",
      trustScore: 84,
      bio: "I study climate data at a research lab in Chennai. Tamil Muslim roots, Sufi-leaning heart, and a bookshelf overflowing into two rooms.",
      partnerPreference: "A bride aged 24–30, educated, reflective and kind. Chennai preferred or open to it.",
      familySummary: "Father is a retired professor of Arabic; mother teaches Quran to children in our neighbourhood.",
      fatherOccupation: "Retired Professor of Arabic",
      brothersCount: 0,
      sistersCount: 1,
      photoKey: "profile_m6",
      membershipTier: "Free",
      contactEmail: "omar@demo.qabiltoo.in",
      contactPhone: "+919840033221",
      featured: false,
    },
    {
      id: "seed_m7",
      fullName: "Hamza Ali",
      displayName: "Hamza A.",
      initials: "HA",
      age: 25,
      gender: "MALE",
      height: "5 ft 6 in",
      maritalStatus: "Never Married",
      onBehalfOf: "self",
      createdBy: "SELF",
      city: "Pune",
      state: "Maharashtra",
      country: "India",
      motherTongue: "Marathi",
      caste: "Sheikh",
      profession: "Bank Officer",
      education: "B.Com, Pune University",
      income: "₹5–10 LPA",
      sect: "Sunni",
      religiousLevel: "Moderate",
      maslak: "Tablighi Jamaat",
      prayerHabit: "Occasionally",
      quranLevel: "Learning",
      hijabBeard: "Yes, mostly",
      nikahTimeline: "Within 1–2 years",
      openToRelocate: false,
      waliRelation: "Father",
      waliName: "Family Coordinated",
      waliActive: false,
      tier: "BLUE",
      trustScore: 58,
      bio: "A banker by job and a footballer by heart. Getting better in my deen each Ramadan, Alhamdulillah. Want a wife who's my teammate toward Jannah.",
      partnerPreference: "A bride aged 22–27, simple, cheerful and patient. Pune-based preferred.",
      familySummary: "Father is a retired bus conductor; mother stitches clothes for neighbours. Two younger sisters.",
      fatherOccupation: "Retired Transport Employee",
      brothersCount: 0,
      sistersCount: 2,
      photoKey: "profile_m7",
      membershipTier: "Free",
      contactEmail: "hamza@demo.qabiltoo.in",
      contactPhone: "+919764099887",
      featured: false,
    },
    {
      id: "seed_m8",
      fullName: "Tariq Mahmood",
      displayName: "Tariq M.",
      initials: "TM",
      age: 31,
      gender: "MALE",
      height: "5 ft 11 in",
      maritalStatus: "Never Married",
      onBehalfOf: "self",
      createdBy: "SELF",
      city: "Dubai",
      state: "Dubai",
      country: "United Arab Emirates",
      motherTongue: "Urdu",
      caste: "Sheikh",
      profession: "Aerospace Engineer",
      education: "B.Tech Aerospace, Anna University",
      income: "AED 35–40k/month",
      sect: "Sunni",
      religiousLevel: "Moderate",
      maslak: "Ahle Hadees",
      prayerHabit: "Regularly",
      quranLevel: "Reads regularly",
      hijabBeard: "Yes, always",
      nikahTimeline: "Within 6–12 months",
      openToRelocate: false,
      waliRelation: "Father",
      waliName: "Family Coordinated",
      waliActive: false,
      tier: "GREEN",
      trustScore: 77,
      bio: "I help build aircraft that connect the world, and believe marriage is the connection that matters most. Dubai has been home for eight years; Hyderabad is home-home.",
      partnerPreference: "A bride aged 24–30, educated, adaptable and warm. Must be comfortable in the UAE or open to moving here.",
      familySummary: "Parents live in Hyderabad; father a retired BHEL engineer. One elder sister in Saudi Arabia.",
      fatherOccupation: "Retired BHEL Engineer",
      brothersCount: 0,
      sistersCount: 1,
      photoKey: "profile_m8",
      membershipTier: "Gold",
      contactEmail: "tariq@demo.qabiltoo.in",
      contactPhone: "+971509876543",
      featured: false,
    },
    {
      id: "seed_m9",
      fullName: "Nabeel Aslam",
      displayName: "Nabeel A.",
      initials: "NA",
      age: 33,
      gender: "MALE",
      height: "5 ft 9 in",
      maritalStatus: "Widowed",
      onBehalfOf: "self",
      createdBy: "SELF",
      city: "Toronto",
      state: "Ontario",
      country: "Canada",
      motherTongue: "Kannada",
      caste: "Sheikh",
      profession: "Finance Manager",
      education: "CPA, Canada",
      income: "CAD 110–130k/year",
      sect: "Just Muslim",
      religiousLevel: "Moderate",
      maslak: "Prefer not to say",
      prayerHabit: "Regularly",
      quranLevel: "Learning",
      hijabBeard: "Sometimes",
      nikahTimeline: "Within 6–12 months",
      openToRelocate: false,
      waliRelation: "Father",
      waliName: "Family Coordinated",
      waliActive: false,
      tier: "BLUE",
      trustScore: 69,
      bio: "Grief taught me what matters: deen, family, kindness. No children. Rebuilt quietly in Toronto with a small home and a heart ready for a gentle second chance.",
      partnerPreference: "A sister aged 27–35, kind and family-oriented; widows and divorcees are most welcome. Must be open to life in Canada.",
      familySummary: "Parents in Bengaluru; father a retired professor. One younger sister married in Dubai.",
      fatherOccupation: "Retired Professor",
      brothersCount: 0,
      sistersCount: 1,
      photoKey: "profile_m9",
      membershipTier: "Silver",
      contactEmail: "nabeel@demo.qabiltoo.in",
      contactPhone: "+14165550192",
      featured: false,
    },
    {
      id: "seed_m10",
      fullName: "Sameer Khan",
      displayName: "Sameer K.",
      initials: "SK",
      age: 27,
      gender: "MALE",
      height: "5 ft 8 in",
      maritalStatus: "Never Married",
      onBehalfOf: "self",
      createdBy: "SELF",
      city: "New Delhi",
      state: "Delhi",
      country: "India",
      motherTongue: "Hindi",
      caste: "Khan",
      profession: "Marketing Lead",
      education: "MBA, Jamia Millia Islamia",
      income: "₹10–15 LPA",
      sect: "Shia",
      religiousLevel: "Moderate",
      maslak: "Ahle Tashayyu (Shia)",
      prayerHabit: "Regularly",
      quranLevel: "Reads regularly",
      hijabBeard: "Sometimes",
      nikahTimeline: "Within 6–12 months",
      openToRelocate: true,
      waliRelation: "Father",
      waliName: "Family Coordinated",
      waliActive: false,
      tier: "BLUE",
      trustScore: 66,
      bio: "Marketing lead at a D2C brand, shayari enthusiast, and the guy who cries at every nikah. Looking for my barakah partner — someone dua-strong and drama-light.",
      partnerPreference: "A bride aged 23–29, Shia or open to it, warm and faith-filled. Delhi/NCR preferred.",
      familySummary: "Father is a travel agency owner; mother a homemaker. A fun, food-loving Delhi family.",
      fatherOccupation: "Travel Agency Owner",
      brothersCount: 0,
      sistersCount: 0,
      photoKey: "profile_m10",
      membershipTier: "Free",
      contactEmail: "sameer@demo.qabiltoo.in",
      contactPhone: "+919811445566",
      featured: false,
    },
    {
      id: "seed_admin_owais",
      fullName: "Owais Khan",
      displayName: "Owais K.",
      initials: "OK",
      age: 34,
      gender: "MALE",
      height: "5 ft 9 in",
      maritalStatus: "Never Married",
      onBehalfOf: "self",
      createdBy: "SELF",
      city: "New Delhi",
      state: "Delhi",
      country: "India",
      motherTongue: "Urdu",
      caste: "Khan",
      profession: "Platform Operations Lead",
      education: "BTech, Jamia Millia Islamia",
      income: "",
      sect: "Sunni",
      religiousLevel: "Very Practicing",
      maslak: "Deobandi",
      prayerHabit: "5 times daily",
      quranLevel: "Reads regularly",
      hijabBeard: "Yes, always",
      nikahTimeline: "Operations",
      openToRelocate: false,
      waliRelation: "Operations",
      waliName: "Qabiltoo Review Team",
      waliActive: true,
      tier: "GOLD",
      trustScore: 100,
      bio: "Operations account for the Qabiltoo review team. We verify profiles, review reports and keep this space safe and dignified for every family.",
      partnerPreference: "",
      familySummary: "Qabiltoo Trust & Safety Moderation Team.",
      fatherOccupation: "Operations",
      brothersCount: 0,
      sistersCount: 0,
      photoKey: null,
      membershipTier: "Unlimited",
      contactEmail: "admin@demo.qabiltoo.in",
      contactPhone: "+919810000001",
      role: "admin",
      featured: false,
    },
  ];

  const publicDemoIds = new Set([
    "seed_f1",
    "seed_f3",
    "seed_f5",
    "seed_f7",
    "seed_f9",
    "seed_m1",
    "seed_m3",
    "seed_m5",
    "seed_m7",
    "seed_m9",
  ]);

  return raw.map((item) => ({
    id: item.id,
    ownerId: item.id,
    fullName: item.fullName,
    displayName: item.displayName,
    initials: item.initials || item.displayName.slice(0, 2).toUpperCase(),
    age: item.age || 26,
    gender: item.gender,
    height: item.height || "5 ft 6 in",
    maritalStatus: item.maritalStatus || "Never Married",
    onBehalfOf: item.onBehalfOf || "self",
    createdBy: item.createdBy || "SELF",
    nationality:
      item.country === "United Kingdom"
        ? "British"
        : item.country === "Canada"
          ? "Canadian"
          : item.country === "United Arab Emirates"
            ? "Emirati / NRI"
            : "Indian",
    motherTongue: item.motherTongue || "Urdu",
    caste: item.caste || "Sheikh",
    city: item.city || "Mumbai",
    state: item.state || "Maharashtra",
    country: item.country || "India",
    profession: item.profession || "Professional",
    education: item.education || "Graduate",
    income: item.income || "",
    sect: item.sect || "Sunni",
    religiousLevel: item.religiousLevel || "Practicing",
    maslak: item.maslak || "",
    maslakOther: "",
    sectAndPractice: `${item.sect || "Sunni"} • ${item.religiousLevel || "Practicing"}`,
    prayerHabit: item.prayerHabit || "5 times daily",
    quranLevel: item.quranLevel || "Reads regularly",
    hijabBeard: item.hijabBeard || "Yes, mostly",
    nikahTimeline: item.nikahTimeline || "Within 6–12 months",
    openToRelocate: item.openToRelocate ?? true,
    waliRelation: item.waliRelation || "Father",
    waliName: item.waliName || "Family Coordinated",
    waliActive: item.waliActive ?? false,
    tier: item.tier || "BLUE",
    trustScore: item.trustScore || 75,
    bio: item.bio || "",
    partnerPreference: item.partnerPreference || "",
    familySummary: item.familySummary || "",
    fatherName: "",
    motherName: "",
    brothersCount: item.brothersCount ?? 0,
    sistersCount: item.sistersCount ?? 0,
    fatherOccupation: item.fatherOccupation || "",
    fatherOccupationOther: "",
    photoKey: item.photoKey ?? null,
    photoGallery: [],
    photoPrivacy: publicDemoIds.has(item.id) ? "all_verified" : "private",
    membershipTier: item.membershipTier || "Free",
    contactVisibility: "after_accept",
    role: item.role || "member",
    active: true,
    featured: Boolean(item.featured),
    idStatus: "APPROVED",
    idDeferred: false,
    contactEmail: item.contactEmail || "",
    contactPhone: item.contactPhone || "",
    isSeededDemo: true,
    createdAt: now,
    updatedAt: now,
  }));
}

function buildSeedStories(): DbStory[] {
  const now = Date.now();
  return [
    {
      id: "story_mariam_junaid",
      coupleNames: "Mariam & Junaid",
      title: "Two Families, One Bismillah",
      quote: "Our fathers spoke on the very second day after matching — Qabiltoo kept everything dignified.",
      story:
        "We matched through Qabiltoo after our families aligned on deen and family values. Within two weeks our parents met over tea, and our nikah took place in winter with barakah.",
      city: "Hyderabad",
      country: "India",
      marriedAt: "December 2025",
      featured: true,
      approved: true,
      imageKey: "success_couple_1",
      createdAt: now - 100000,
    },
    {
      id: "story_sara_imran",
      coupleNames: "Sara & Imran",
      title: "Privacy First Built Real Trust",
      quote: "Knowing photos stayed private until mutual acceptance gave my family complete peace of mind.",
      story:
        "Sara's wali reviewed our conversation from day one using Qabiltoo's Guardian-Aware Mode. Every step felt respectful, purposeful, and free from endless swiping.",
      city: "Mumbai",
      country: "India",
      marriedAt: "January 2026",
      featured: true,
      approved: true,
      imageKey: "success_couple_2",
      createdAt: now - 90000,
    },
    {
      id: "story_zara_fahad",
      coupleNames: "Zara & Fahad",
      title: "Connected Across Dubai & Delhi",
      quote: "AI Rishta recommended our profiles based on values and relocation openness — MashaAllah!",
      story:
        "Living in different countries made searching tough, but Qabiltoo's verified badges and Matchmaker AI brought our families together seamlessly.",
      city: "Dubai",
      country: "United Arab Emirates",
      marriedAt: "February 2026",
      featured: true,
      approved: true,
      imageKey: "success_couple_3",
      createdAt: now - 80000,
    },
    {
      id: "story_aisha_rehan",
      coupleNames: "Aisha & Rehan",
      title: "From Simple Biodata to Nikah",
      quote: "Clear expectations on deen, family, and timeline saved months of guesswork.",
      story:
        "Both of our parents appreciated the transparent verification tiers and structured biodata. We held a simple masjid nikah surrounded by family.",
      city: "Bengaluru",
      country: "India",
      marriedAt: "March 2026",
      featured: true,
      approved: true,
      imageKey: "success_couple_4",
      createdAt: now - 70000,
    },
    {
      id: "story_nikhat_adnan",
      coupleNames: "Nikhat & Adnan",
      title: "A Second Chance Filled With Sabr",
      quote: "Qabiltoo welcomed my journey with warmth, privacy, and zero judgement.",
      story:
        "Finding a compassionate partner after divorce felt daunting until we met on Qabiltoo. Both our families are grateful every day.",
      city: "Lucknow",
      country: "India",
      marriedAt: "April 2026",
      featured: true,
      approved: true,
      imageKey: "success_couple_5",
      createdAt: now - 60000,
    },
  ];
}

function buildInitialStore(): StoreSnapshot {
  const now = Date.now();
  const profiles = buildSeedProfiles();
  return {
    users: [
      {
        id: "seed_admin_owais",
        email: "admin@demo.qabiltoo.in",
        phone: "+919810000001",
        emailVerified: true,
        passwordHash: null,
        googleLinked: false,
        isAdmin: true,
        createdAt: now,
      },
    ],
    profiles,
    privateContacts: [],
    blocked: [],
    shortlists: [],
    unlockedContacts: [],
    proposals: [],
    photoRequests: [],
    matches: [],
    chatMessages: [],
    verifications: [
      {
        id: "ver_demo_1",
        userId: "seed_f2",
        profileId: "seed_f2",
        memberName: "Zoya Khan",
        city: "New Delhi",
        documentType: "Passport",
        waliContactStatus: "Father: Justice (Retd.) Ameer Khan",
        submittedAt: "2 hours ago",
        targetTier: "GOLD",
        decision: "PENDING",
        lastFourDigits: "4821",
        dpdpConsent: true,
        rejectionReason: "",
        hasFrontFile: true,
        hasBackFile: false,
        guardianDocSubmitted: true,
        frontDocId: "",
        backDocId: "",
        guardianDocId: "",
        createdAt: now - 7200_000,
        updatedAt: now - 7200_000,
      },
      {
        id: "ver_demo_2",
        userId: "seed_m4",
        profileId: "seed_m4",
        memberName: "Yusuf Patel",
        city: "Bengaluru",
        documentType: "Aadhaar",
        waliContactStatus: "Father: Family Coordinated",
        submittedAt: "Yesterday",
        targetTier: "GREEN",
        decision: "PENDING",
        lastFourDigits: "9104",
        dpdpConsent: true,
        rejectionReason: "",
        hasFrontFile: true,
        hasBackFile: true,
        guardianDocSubmitted: false,
        frontDocId: "",
        backDocId: "",
        guardianDocId: "",
        createdAt: now - 86400_000,
        updatedAt: now - 86400_000,
      },
    ],
    privateIdDocs: [],
    reports: [
      {
        id: "rep_demo_1",
        reporterUid: "seed_f1",
        reporterName: "Ayesha S.",
        reportedProfileId: "seed_m7",
        reportedMemberName: "Hamza A.",
        reason: "Unresponsive after family intro",
        details: "Requested clarification on nikah timeline.",
        status: "OPEN",
        createdAt: now - 3600_000,
        updatedAt: now - 3600_000,
      },
    ],
    stories: buildSeedStories(),
    unlimitedLeads: [
      {
        id: "lead_demo_1",
        userId: "seed_f2",
        profileId: "seed_f2",
        memberName: "Zoya Khan",
        mobileNumber: "+91 99100 45677",
        email: "zoya@demo.qabiltoo.in",
        stage: "VISITOR",
        planId: "",
        planName: "",
        planPriceInr: 0,
        membershipValidity: "",
        followUpStatus: "PENDING",
        followUpNotes: "Viewed Membership Plans from View Contact popup.",
        activityAt: "Today, 10:15 AM",
        createdAt: now - 5400_000,
        updatedAt: now - 5400_000,
      },
      {
        id: "lead_demo_2",
        userId: "seed_m8",
        profileId: "seed_m8",
        memberName: "Tariq Mahmood",
        mobileNumber: "+971 50 987 6543",
        email: "tariq@demo.qabiltoo.in",
        stage: "INTERESTED",
        planId: "gold-3m",
        planName: "Gold (3 Months)",
        planPriceInr: 2599,
        membershipValidity: "3 Months",
        followUpStatus: "CALLED",
        followUpNotes: "Clicked Unlimited Plan from Dubai; follow-up scheduled.",
        activityAt: "Yesterday",
        createdAt: now - 90000_000,
        updatedAt: now - 40000_000,
      },
      {
        id: "lead_demo_3",
        userId: "seed_m5",
        profileId: "seed_m5",
        memberName: "Bilal Mirza",
        mobileNumber: "+91 98390 66778",
        email: "bilal@demo.qabiltoo.in",
        stage: "PURCHASED",
        planId: "unlimited",
        planName: "Unlimited Nikah Concierge",
        planPriceInr: 9999,
        membershipValidity: "Until Nikah",
        followUpStatus: "CONVERTED",
        followUpNotes: "Active Assisted & Unlimited plan member.",
        activityAt: "3 days ago",
        createdAt: now - 259200_000,
        updatedAt: now - 259200_000,
      },
    ],
    profileViews: [],
    crmRecords: profiles.map((p, idx) => ({
      profileId: p.id,
      crmCode: `QB-${String(1001 + idx)}`,
      stage: p.membershipTier !== "Free" ? "ASSISTED_COUNSELING" : "ACTIVE_MATCHMAKING",
      accountStatus: p.active ? "ACTIVE" : "SUSPENDED",
      assignedCounselor: "Owais Khan",
      lastContactedAt: "Today",
      nextFollowUpDate: "In 3 days",
      notes: "",
      updatedAt: now,
    })),
    otpChallenges: [],
    authLockouts: [],
  };
}

class QabiltooDataStore {
  private pool: Pool | null = null;
  private pgReady = false;
  private readonly filePath = "/tmp/qabiltoo-dev-db.json";
  private memoryStore: StoreSnapshot | null = null;

  constructor() {
    const dbUrl = process.env.DATABASE_URL?.trim();
    if (dbUrl) {
      this.pool = new Pool({
        connectionString: dbUrl,
        ssl: dbUrl.includes("localhost") || dbUrl.includes("127.0.0.1") ? false : { rejectUnauthorized: false },
      });
    }
  }

  public isPostgresEnabled(): boolean {
    return Boolean(this.pool);
  }

  private async ensurePgSchema(): Promise<void> {
    if (!this.pool || this.pgReady) return;
    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS qabiltoo_kv_state (
        id TEXT PRIMARY KEY,
        payload JSONB NOT NULL,
        updated_at BIGINT NOT NULL
      );
    `);
    const { rows } = await this.pool.query("SELECT payload FROM qabiltoo_kv_state WHERE id = $1", ["main"]);
    if (rows.length === 0) {
      const seed = buildInitialStore();
      await this.pool.query(
        "INSERT INTO qabiltoo_kv_state (id, payload, updated_at) VALUES ($1, $2::jsonb, $3) ON CONFLICT (id) DO NOTHING",
        ["main", JSON.stringify(seed), Date.now()],
      );
    }
    this.pgReady = true;
  }

  public async readStore(): Promise<StoreSnapshot> {
    if (this.pool) {
      await this.ensurePgSchema();
      const { rows } = await this.pool.query("SELECT payload FROM qabiltoo_kv_state WHERE id = $1", ["main"]);
      if (rows[0]?.payload) return rows[0].payload as StoreSnapshot;
    }
    if (this.memoryStore) return this.memoryStore;
    try {
      if (fs.existsSync(this.filePath)) {
        const raw = fs.readFileSync(this.filePath, "utf8");
        const parsed = JSON.parse(raw) as StoreSnapshot;
        this.memoryStore = parsed;
        return parsed;
      }
    } catch {
      // Fallback to fresh seed store
    }
    const fresh = buildInitialStore();
    await this.writeStore(fresh);
    return fresh;
  }

  public async writeStore(snapshot: StoreSnapshot): Promise<void> {
    this.memoryStore = snapshot;
    if (this.pool) {
      await this.ensurePgSchema();
      await this.pool.query(
        `INSERT INTO qabiltoo_kv_state (id, payload, updated_at)
         VALUES ($1, $2::jsonb, $3)
         ON CONFLICT (id) DO UPDATE SET payload = EXCLUDED.payload, updated_at = EXCLUDED.updated_at`,
        ["main", JSON.stringify(snapshot), Date.now()],
      );
      return;
    }
    try {
      fs.writeFileSync(this.filePath, JSON.stringify(snapshot), "utf8");
    } catch {
      // Ephemeral memory fallback stays active if /tmp write is restricted
    }
  }

  public async mutate<T>(fn: (store: StoreSnapshot) => T | Promise<T>): Promise<T> {
    const store = await this.readStore();
    const result = await fn(store);
    await this.writeStore(store);
    return result;
  }
}

export const db = new QabiltooDataStore();

export function isAdminEmail(email: string): boolean {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return false;
  if (normalized === "admin@demo.qabiltoo.in") return true;
  const allowlist = (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return allowlist.includes(normalized);
}

export function formatRelativeTime(ts: number): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return "Just now";
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  return `${Math.floor(diffSec / 86400)}d ago`;
}

export function generateSecurePassword(length = 16): string {
  const upper = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const lower = "abcdefghijkmnopqrstuvwxyz";
  const digits = "23456789";
  const symbols = "!@#$%&*?";
  const all = upper + lower + digits + symbols;
  const chars = [
    upper[crypto.randomInt(upper.length)],
    lower[crypto.randomInt(lower.length)],
    digits[crypto.randomInt(digits.length)],
    symbols[crypto.randomInt(symbols.length)],
  ];
  while (chars.length < length) {
    chars.push(all[crypto.randomInt(all.length)]);
  }
  for (let i = chars.length - 1; i > 0; i--) {
    const j = crypto.randomInt(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join("");
}

export function checkLockout(store: StoreSnapshot, identifier: string): {
  allowed: boolean;
  error?: string;
} {
  const key = identifier.trim().toLowerCase().replace(/\s+/g, "");
  const now = Date.now();
  const rec = store.authLockouts.find((l) => l.key === key);
  if (!rec) return { allowed: true };
  if (rec.lockedUntil > now) {
    const mins = Math.max(1, Math.ceil((rec.lockedUntil - now) / 60000));
    return {
      allowed: false,
      error: `Too many failed attempts (5/5). Locked for ${mins} minute(s) — use Forgot Password or try later.`,
    };
  }
  if (now - rec.windowStart > 15 * 60 * 1000) {
    store.authLockouts = store.authLockouts.filter((l) => l.key !== key);
  }
  return { allowed: true };
}

export function recordFailedAuth(store: StoreSnapshot, identifier: string): string {
  const key = identifier.trim().toLowerCase().replace(/\s+/g, "");
  const now = Date.now();
  let rec = store.authLockouts.find((l) => l.key === key);
  if (!rec || now - rec.windowStart > 15 * 60 * 1000) {
    rec = { key, failedCount: 0, windowStart: now, lockedUntil: 0 };
    store.authLockouts = store.authLockouts.filter((l) => l.key !== key);
    store.authLockouts.push(rec);
  }
  rec.failedCount += 1;
  if (rec.failedCount >= 5) {
    rec.lockedUntil = now + 15 * 60 * 1000;
    return "Too many failed attempts (5/5). Locked for 15 minutes — use Forgot Password or try later.";
  }
  const rem = 5 - rec.failedCount;
  return `Incorrect password. ${rem} attempt(s) remaining before temporary lockout.`;
}

export function resetAuthLockout(store: StoreSnapshot, identifier: string): void {
  const key = identifier.trim().toLowerCase().replace(/\s+/g, "");
  store.authLockouts = store.authLockouts.filter((l) => l.key !== key);
}

export function createOtpChallenge(store: StoreSnapshot, phone: string): {
  ok: boolean;
  code?: string;
  error?: string;
} {
  const now = Date.now();
  const windowMs = 15 * 60 * 1000;
  let rec = store.otpChallenges.find((c) => c.phone === phone);
  if (rec) {
    rec.sendHistory = rec.sendHistory.filter((t) => now - t <= windowMs);
    if (now - rec.lastSentAt < 60_000) {
      const waitSec = Math.ceil((60_000 - (now - rec.lastSentAt)) / 1000);
      return { ok: false, error: `Please wait ${waitSec}s before resending OTP.` };
    }
    if (rec.sendHistory.length >= 3) {
      return { ok: false, error: "Too many OTP requests for this number. Try again in 15 minutes." };
    }
  }
  const code = String(crypto.randomInt(100000, 999999));
  const codeHash = crypto.createHmac("sha256", getSessionSecret()).update(`${phone}:${code}`).digest("hex");
  const nextRec: OtpChallengeRecord = {
    phone,
    codeHash,
    expiresAt: now + 5 * 60 * 1000,
    attempts: 0,
    locked: false,
    lastSentAt: now,
    sendHistory: [...(rec?.sendHistory || []), now],
  };
  store.otpChallenges = store.otpChallenges.filter((c) => c.phone !== phone);
  store.otpChallenges.push(nextRec);
  return { ok: true, code };
}

export function verifyOtpChallenge(store: StoreSnapshot, phone: string, code: string): {
  ok: boolean;
  error?: string;
} {
  const now = Date.now();
  const rec = store.otpChallenges.find((c) => c.phone === phone);
  if (!rec) return { ok: false, error: "Please request a 6-digit OTP first." };
  if (now > rec.expiresAt) return { ok: false, error: "Your 5-minute OTP has expired. Request a new OTP." };
  if (rec.locked || rec.attempts >= 3) {
    return { ok: false, error: "Maximum 3 OTP attempts reached. Request a new OTP to continue." };
  }
  const candidate = crypto.createHmac("sha256", getSessionSecret()).update(`${phone}:${code.trim()}`).digest("hex");
  const match =
    candidate.length === rec.codeHash.length &&
    crypto.timingSafeEqual(Buffer.from(candidate), Buffer.from(rec.codeHash));
  if (!match) {
    rec.attempts += 1;
    if (rec.attempts >= 3) rec.locked = true;
    const rem = Math.max(0, 3 - rec.attempts);
    return {
      ok: false,
      error: rem > 0 ? `Invalid OTP. ${rem} attempt(s) remaining.` : "Maximum 3 OTP attempts reached. Request a new OTP.",
    };
  }
  store.otpChallenges = store.otpChallenges.filter((c) => c.phone !== phone);
  return { ok: true };
}
