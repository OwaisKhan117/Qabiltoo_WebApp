import crypto from "node:crypto";
import fs from "node:fs";
import { Pool } from "pg";

export type StaffRole = "SUPER_ADMIN" | "ADMIN" | "SUPPORT" | "SALES" | "VIEWER";
export type ApprovalStatus = "PENDING" | "APPROVED" | "REJECTED" | "DISCARDED" | "AUTO_CLOSED";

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
  memberCode: string;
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
  completionPercent: number;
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
  photoHash: string;
  idNumberHash: string;
  membershipTier: string;
  contactVisibility: string;
  role: string;
  active: boolean;
  featured: boolean;
  idStatus: string;
  idDeferred: boolean;
  approvalStatus: ApprovalStatus;
  otpVerified: boolean;
  blockedContact: boolean;
  assistedOptIn: boolean;
  assistedPredictionScore: number;
  rejectedReason: string;
  autoCloseReason: string;
  deletedAt: number | null;
  autoClosedAt: number | null;
  approvedByStaffId: string | null;
  approvedByName: string | null;
  approvedAt: number | null;
  lastLoginAt: number;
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
  assignedStaffId?: string | null;
  eName?: string;
  resolution?: string;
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
  status: "PENDING" | "APPROVED" | "REJECTED";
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

export interface DbStaffUser {
  id: string;
  staffId: string;
  email: string;
  employeeName: string;
  role: StaffRole;
  passwordHash: string;
  active: boolean;
  isDemo: boolean;
  twoFactorSecret: string | null;
  twoFactorEnabled: boolean;
  lastLoginAt: number | null;
  createdAt: number;
  updatedAt: number;
}

export interface DbCallBackRequest {
  id: string;
  memberId: string;
  type: "Plan Page" | "suspicious" | "Support";
  status: "OPEN" | "IN_PROGRESS" | "DONE";
  assignedStaffId: string | null;
  eName: string;
  notes: string;
  seen: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface DbPlanVisit {
  id: string;
  memberId: string;
  device: "Android" | "iOS" | "Web";
  seen: boolean;
  seenByStaffId: string | null;
  eName: string;
  visitedAt: number;
}

export interface DbPaymentOrder {
  id: string;
  orderCode: string;
  memberId: string;
  plan: string;
  amount: number;
  currency: "INR" | "SAR";
  gateway: string;
  gatewayOrderId: string | null;
  gatewayPaymentId: string | null;
  status:
    | "pending razorpay_checkout"
    | "paid details"
    | "paid razorpay_checkout"
    | "failed details"
    | "pending details";
  type: "Direct" | "Live Discount" | "QR Code" | "Admin";
  couponCode: string | null;
  staffId: string | null;
  eName: string;
  notes: string;
  seen: boolean;
  percentSnapshot: number;
  createdAt: number;
  updatedAt: number;
}

export interface DbSupportMessage {
  id: string;
  memberId: string;
  staffId: string | null;
  eName: string;
  body: string;
  direction: "INBOUND" | "OUTBOUND";
  starred: boolean;
  isHelpMsg: boolean;
  readAt: number | null;
  createdAt: number;
}

export interface DbAiScreening {
  id: string;
  memberId: string;
  result: "ACCEPTED" | "PENDING";
  score: number;
  reason: string;
  overriddenBy: string | null;
  modelUsed: string;
  createdAt: number;
  updatedAt: number;
}

export interface DbAssistedPlan {
  id: string;
  memberId: string;
  staffId: string | null;
  eName: string;
  planName: string;
  status: "ACTIVE" | "EXPIRED";
  startsAt: number;
  expiresAt: number;
  preScheduledProfileIds: string[];
  createdAt: number;
  updatedAt: number;
}

export interface DbAssistedLog {
  id: string;
  assistedPlanId: string | null;
  memberId: string;
  staffId: string | null;
  eName: string;
  action: string;
  notes: string;
  createdAt: number;
}

export interface DbProfileShare {
  id: string;
  memberId: string;
  sharedProfileId: string;
  recipient: string;
  recipientType: "Member" | "Guardian";
  channel: "wa.me" | "wati_api";
  sentBy: string | null;
  eName: string;
  templateName: string;
  messagePreview: string;
  status: "SENT" | "QUEUED" | "FAILED";
  createdAt: number;
}

export interface DbCallLog {
  id: string;
  memberId: string;
  staffId: string | null;
  eName: string;
  direction: "INBOUND" | "OUTBOUND";
  channel: "tel" | "whatsapp" | "provider";
  durationSec: number;
  outcome: string;
  qualityScore: number | null;
  notes: string;
  reviewedByStaffId: string | null;
  createdAt: number;
}

export interface DbAccessLog {
  id: string;
  staffId: string | null;
  staffName: string;
  role: string;
  action: string;
  resource: string;
  targetId: string;
  ip: string;
  userAgent: string;
  details: string;
  createdAt: number;
}

export interface DbDuplicateDecision {
  id: string;
  memberAId: string;
  memberBId: string;
  reason: string;
  confidence: number;
  status: "OPEN" | "MERGED" | "KEPT_BOTH" | "BLOCKED";
  resolvedByStaffId: string | null;
  createdAt: number;
  updatedAt: number;
}

export interface DbSocialComment {
  id: string;
  author: string;
  city: string;
  body: string;
  status: "PENDING" | "APPROVED" | "HIDDEN";
  createdAt: number;
}

export interface DbCouponCode {
  id: string;
  code: string;
  discountPercent: number;
  currency: "ALL" | "INR" | "SAR";
  active: boolean;
  createdAt: number;
}

export interface DbAdminSettings {
  frontendPages: {
    heroBannerText: string;
    aboutSummary: string;
    faqSummary: string;
    contactSummary: string;
    privacySummary: string;
    termsSummary: string;
  };
  payments: {
    inrEnabled: boolean;
    sarEnabled: boolean;
    sarRateNote: string;
    unlimitedInrPrice: number;
    unlimitedSarPrice: number;
    gold3mInrPrice: number;
    gold3mSarPrice: number;
    assisted6mInrPrice: number;
    assisted6mSarPrice: number;
  };
  aiModel: {
    modelName: string;
    aiApprovalEnabled: boolean;
    aiRishtaEnabled: boolean;
    autoApproveThreshold: number;
    duplicateSensitivity: number;
  };
  autoCloseRules: {
    inactiveDays: number;
    expiredPlanMinPercent: number;
    enabled: boolean;
  };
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

export interface StoreSnapshot {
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
  // Admin Console Entities
  staffUsers: DbStaffUser[];
  callBackRequests: DbCallBackRequest[];
  planVisits: DbPlanVisit[];
  paymentOrders: DbPaymentOrder[];
  supportMessages: DbSupportMessage[];
  aiScreenings: DbAiScreening[];
  assistedPlans: DbAssistedPlan[];
  assistedLogs: DbAssistedLog[];
  profileShares: DbProfileShare[];
  callLogs: DbCallLog[];
  accessLogs: DbAccessLog[];
  duplicateDecisions: DbDuplicateDecision[];
  socialComments: DbSocialComment[];
  couponCodes: DbCouponCode[];
  adminSettings: DbAdminSettings;
  memberNotes: Array<{ id: string; memberId: string; staffId: string; eName: string; note: string; createdAt: number }>;
  watiTemplates: Array<{ id: string; name: string; body: string }>;
}

const EPHEMERAL_SESSION_SECRET = crypto.randomBytes(32).toString("hex");
export function getSessionSecret(): string {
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

export function calculateProfileCompletionPercent(p: Partial<DbProfile>): number {
  let score = 10; // account created
  if ((p.fullName || "").trim().length >= 2) score += 10;
  if ((p.city || "").trim() && (p.country || "").trim()) score += 10;
  if ((p.profession || "").trim() && (p.education || "").trim()) score += 15;
  if ((p.sect || "").trim() && (p.prayerHabit || "").trim()) score += 10;
  if ((p.waliName || "").trim() || (p.familySummary || "").trim()) score += 10;
  if ((p.bio || "").trim().length >= 25) score += 15;
  if ((p.partnerPreference || "").trim().length >= 15) score += 5;
  if (p.photoKey || (p.photoGallery && p.photoGallery.length > 0)) score += 10;
  if (p.idStatus === "APPROVED" || p.idStatus === "PENDING") score += 5;
  return Math.min(100, Math.max(10, score));
}

function buildSeedProfiles(): DbProfile[] {
  const now = Date.now();
  const raw: Array<
    Partial<DbProfile> & { id: string; fullName: string; displayName: string; gender: "MALE" | "FEMALE" }
  > = [
    {
      id: "seed_f1",
      fullName: "Amina Sample Siddiqui",
      displayName: "Amina S.",
      initials: "AS",
      age: 26,
      gender: "FEMALE",
      height: "5 ft 4 in",
      maritalStatus: "Never Married",
      createdBy: "SELF",
      city: "Mumbai",
      state: "Maharashtra",
      country: "India",
      motherTongue: "Urdu",
      caste: "Siddiqui",
      profession: "Architect",
      education: "B.Arch",
      income: "₹12–15 LPA",
      sect: "Sunni",
      religiousLevel: "Very Practicing",
      maslak: "Deobandi",
      prayerHabit: "5 times daily",
      quranLevel: "Reads with Tajweed",
      hijabBeard: "Yes, always",
      waliRelation: "Father",
      waliName: "Tariq Siddiqui (Sample)",
      waliActive: true,
      tier: "GOLD",
      trustScore: 92,
      bio: "Architect grounded in faith. Designs community centres and reads Seerah on weekends.",
      partnerPreference: "Practising groom aged 26–32 valuing deen and family adab.",
      familySummary: "Close-knit academic and banking household in Mumbai.",
      fatherOccupation: "Retired Bank Officer",
      brothersCount: 1,
      sistersCount: 1,
      photoKey: "profile_f1",
      membershipTier: "Gold",
      contactEmail: "amina.sample01@example.test",
      contactPhone: "+919000010001",
      featured: true,
      approvalStatus: "APPROVED",
      otpVerified: true,
      approvedByStaffId: "staff_admin_sample",
      approvedByName: "Sana Staff",
    },
    {
      id: "seed_f2",
      fullName: "Zoya Sample Khan",
      displayName: "Zoya K.",
      initials: "ZK",
      age: 24,
      gender: "FEMALE",
      height: "5 ft 5 in",
      maritalStatus: "Never Married",
      createdBy: "SELF",
      city: "New Delhi",
      state: "Delhi",
      country: "India",
      motherTongue: "Urdu",
      caste: "Khan",
      profession: "Junior Advocate",
      education: "BA LLB (Hons)",
      income: "₹9–12 LPA",
      sect: "Sunni",
      religiousLevel: "Moderate",
      maslak: "Prefer not to say",
      prayerHabit: "Regularly",
      waliRelation: "Father",
      waliName: "Ameer Khan (Sample)",
      waliActive: true,
      tier: "GOLD",
      trustScore: 88,
      bio: "Delhi advocate mentoring law students and cherishing family adab.",
      partnerPreference: "Rooted values and respect for education.",
      familySummary: "Father is a chartered accountant; two younger brothers.",
      fatherOccupation: "Chartered Accountant",
      brothersCount: 2,
      photoKey: "profile_f2",
      membershipTier: "Free",
      contactEmail: "zoya.sample02@example.test",
      contactPhone: "+919000010002",
      featured: true,
      approvalStatus: "PENDING",
      otpVerified: true,
      idStatus: "PENDING",
    },
    {
      id: "seed_f3",
      fullName: "Fatima Sample Rizvi",
      displayName: "Fatima R.",
      initials: "FR",
      age: 28,
      gender: "FEMALE",
      height: "5 ft 2 in",
      maritalStatus: "Never Married",
      createdBy: "PARENT",
      city: "Hyderabad",
      state: "Telangana",
      country: "India",
      motherTongue: "Urdu",
      profession: "Paediatrician",
      education: "MBBS, MD",
      income: "₹18–24 LPA",
      sect: "Shia",
      religiousLevel: "Very Practicing",
      maslak: "Ahle Tashayyu (Shia)",
      prayerHabit: "5 times daily",
      waliRelation: "Father",
      waliName: "Dr. Abbas Rizvi (Sample)",
      waliActive: true,
      tier: "GOLD",
      trustScore: 94,
      bio: "Hyderabad paediatrician from a medical family focused on service and deen.",
      partnerPreference: "Practicing professional aged 27–33.",
      familySummary: "Medical household in Hyderabad.",
      fatherOccupation: "Physician",
      brothersCount: 1,
      photoKey: "profile_f3",
      membershipTier: "Unlimited",
      contactEmail: "fatima.sample03@example.test",
      contactPhone: "+919000010003",
      featured: true,
      approvalStatus: "APPROVED",
      otpVerified: true,
      assistedOptIn: true,
      assistedPredictionScore: 88,
    },
    {
      id: "seed_f4",
      fullName: "Maryam Sample Ansari",
      displayName: "Maryam A.",
      initials: "MA",
      age: 25,
      gender: "FEMALE",
      city: "Lucknow",
      state: "Uttar Pradesh",
      country: "India",
      motherTongue: "Urdu",
      profession: "Lecturer",
      education: "MA English",
      sect: "Sunni",
      maslak: "Barelvi",
      tier: "GREEN",
      trustScore: 82,
      bio: "Lucknowi literature lecturer keeping daily tilawat.",
      partnerPreference: "Family-oriented groom from UP or nearby.",
      familySummary: "Educator family in Lucknow.",
      photoKey: "profile_f4",
      membershipTier: "Free",
      contactEmail: "maryam.sample04@example.test",
      contactPhone: "+919000010004",
      featured: true,
      approvalStatus: "APPROVED",
      otpVerified: true,
    },
    {
      id: "seed_f5",
      fullName: "Khadija Sample Farooqui",
      displayName: "Khadija F.",
      initials: "KF",
      age: 27,
      gender: "FEMALE",
      city: "Bengaluru",
      state: "Karnataka",
      country: "India",
      motherTongue: "Urdu",
      profession: "Software Engineer",
      education: "B.Tech",
      sect: "Sunni",
      maslak: "Deobandi",
      tier: "GREEN",
      trustScore: 78,
      bio: "Backend engineer in Bengaluru who enjoys community volunteering.",
      partnerPreference: "Prayerful, kind professional.",
      familySummary: "Father is a civil engineer.",
      photoKey: "profile_f5",
      membershipTier: "Free",
      contactEmail: "khadija.sample05@example.test",
      contactPhone: "+919000010005",
      approvalStatus: "APPROVED",
      otpVerified: true,
    },
    {
      id: "seed_f6",
      fullName: "Sana Sample Malik",
      displayName: "Sana M.",
      initials: "SM",
      age: 23,
      gender: "FEMALE",
      city: "Pune",
      state: "Maharashtra",
      country: "India",
      motherTongue: "Urdu",
      profession: "Modest Boutique Owner",
      education: "BBA",
      tier: "BLUE",
      trustScore: 64,
      bio: "",
      partnerPreference: "",
      familySummary: "",
      photoKey: "profile_f6",
      membershipTier: "Free",
      contactEmail: "sana.sample06@example.test",
      contactPhone: "+919000010006",
      approvalStatus: "PENDING",
      otpVerified: false,
      completionPercent: 32,
      idStatus: "NOT_SUBMITTED",
    },
    {
      id: "seed_f7",
      fullName: "Rumana Sample Haque",
      displayName: "Rumana H.",
      initials: "RH",
      age: 29,
      gender: "FEMALE",
      maritalStatus: "Divorced",
      createdBy: "RELATIVE",
      city: "Kolkata",
      state: "West Bengal",
      country: "India",
      motherTongue: "Bengali",
      profession: "Assistant Professor",
      education: "PhD Urdu Literature",
      tier: "GOLD",
      trustScore: 91,
      bio: "Hafiza and university professor looking for sincere nikah companionship.",
      partnerPreference: "Kind, mature companion aged 30–40.",
      familySummary: "Academic household in Kolkata.",
      photoKey: "profile_f7",
      membershipTier: "Unlimited",
      contactEmail: "rumana.sample07@example.test",
      contactPhone: "+919000010007",
      featured: true,
      approvalStatus: "APPROVED",
      otpVerified: true,
      assistedOptIn: true,
      assistedPredictionScore: 90,
    },
    {
      id: "seed_f8",
      fullName: "Hafsa Sample Sheikh",
      displayName: "Hafsa S.",
      initials: "HS",
      age: 24,
      gender: "FEMALE",
      city: "Riyadh",
      state: "Riyadh",
      country: "Saudi Arabia",
      motherTongue: "Gujarati",
      profession: "Dentist",
      education: "BDS",
      tier: "GREEN",
      trustScore: 85,
      bio: "Dentist organizing community clinics and observing sunnah fasts.",
      partnerPreference: "Established, prayerful groom.",
      familySummary: "Close-knit household.",
      photoKey: "profile_f8",
      membershipTier: "Free",
      contactEmail: "hafsa.sample08@example.test",
      contactPhone: "+966500001008",
      featured: true,
      approvalStatus: "PENDING",
      otpVerified: true,
      completionPercent: 36,
    },
    {
      id: "seed_f9",
      fullName: "Amira Sample Rahman",
      displayName: "Amira R.",
      initials: "AR",
      age: 26,
      gender: "FEMALE",
      city: "Dubai",
      state: "Dubai",
      country: "United Arab Emirates",
      motherTongue: "Tamil",
      profession: "Brand Manager",
      education: "MBA",
      tier: "GOLD",
      trustScore: 89,
      bio: "Chennai roots, working in Dubai with deep respect for family.",
      partnerPreference: "UAE-based or open to relocating.",
      familySummary: "Retired marine engineer father.",
      photoKey: "profile_f9",
      membershipTier: "Gold",
      contactEmail: "amira.sample09@example.test",
      contactPhone: "+971500001009",
      featured: true,
      approvalStatus: "APPROVED",
      otpVerified: true,
    },
    {
      id: "seed_f10",
      fullName: "Lubna Sample Qureshi",
      displayName: "Lubna Q.",
      initials: "LQ",
      age: 31,
      gender: "FEMALE",
      city: "London",
      state: "Greater London",
      country: "United Kingdom",
      motherTongue: "Gujarati",
      profession: "Pharmacist",
      education: "MPharm",
      tier: "GREEN",
      trustScore: 80,
      bio: "Clinical pharmacist volunteering at community food banks.",
      partnerPreference: "UK-based family-inclusive groom.",
      familySummary: "Parents settled in West London.",
      photoKey: "profile_f10",
      membershipTier: "Assisted",
      contactEmail: "lubna.sample10@example.test",
      contactPhone: "+447700900010",
      approvalStatus: "APPROVED",
      otpVerified: true,
      assistedOptIn: true,
      assistedPredictionScore: 93,
    },
    {
      id: "seed_m1",
      fullName: "Zayd Sample Ahmed",
      displayName: "Zayd A.",
      initials: "ZA",
      age: 28,
      gender: "MALE",
      height: "5 ft 10 in",
      city: "Mumbai",
      state: "Maharashtra",
      country: "India",
      motherTongue: "Urdu",
      profession: "Senior Software Engineer",
      education: "M.Tech",
      income: "₹25–50 LPA",
      sect: "Sunni",
      religiousLevel: "Very Practicing",
      maslak: "Deobandi",
      tier: "GOLD",
      trustScore: 93,
      bio: "Community halaqah volunteer and senior engineer caring for parents in Mumbai.",
      partnerPreference: "Deen-conscious bride aged 23–29.",
      familySummary: "Father retired officer; one younger sister.",
      photoKey: "profile_m1",
      membershipTier: "Unlimited",
      contactEmail: "zayd.sample11@example.test",
      contactPhone: "+919000010011",
      featured: true,
      approvalStatus: "APPROVED",
      otpVerified: true,
      assistedOptIn: true,
      assistedPredictionScore: 89,
    },
    {
      id: "seed_m2",
      fullName: "Imran Sample Siddique",
      displayName: "Imran S.",
      initials: "IS",
      age: 30,
      gender: "MALE",
      city: "New Delhi",
      state: "Delhi",
      country: "India",
      motherTongue: "Urdu",
      profession: "Chartered Accountant",
      education: "CA",
      income: "₹18–24 LPA",
      tier: "GREEN",
      trustScore: 86,
      bio: "Independent CA practice owner mentoring commerce students.",
      partnerPreference: "Educated bride from a grounded family.",
      familySummary: "Retired school principal father.",
      photoKey: "profile_m2",
      membershipTier: "Silver",
      contactEmail: "imran.sample12@example.test",
      contactPhone: "+919000010012",
      featured: true,
      approvalStatus: "APPROVED",
      otpVerified: true,
    },
    {
      id: "seed_m3",
      fullName: "Arman Sample Hussain",
      displayName: "Arman H.",
      initials: "AH",
      age: 27,
      gender: "MALE",
      city: "Hyderabad",
      state: "Telangana",
      country: "India",
      motherTongue: "Telugu",
      profession: "Cardiology Resident",
      education: "MBBS, MD",
      sect: "Shia",
      maslak: "Ahle Tashayyu (Shia)",
      tier: "GREEN",
      trustScore: 83,
      bio: "Physician finishing cardiology residency in Hyderabad.",
      partnerPreference: "Educated, family-oriented bride.",
      familySummary: "Doctors household in Hyderabad.",
      photoKey: "profile_m3",
      membershipTier: "Free",
      contactEmail: "arman.sample13@example.test",
      contactPhone: "+919000010013",
      approvalStatus: "APPROVED",
      otpVerified: true,
    },
    {
      id: "seed_m4",
      fullName: "Yusuf Sample Patel",
      displayName: "Yusuf P.",
      initials: "YP",
      age: 26,
      gender: "MALE",
      city: "Bengaluru",
      state: "Karnataka",
      country: "India",
      motherTongue: "Gujarati",
      profession: "Product Manager",
      education: "B.Tech",
      tier: "BLUE",
      trustScore: 71,
      bio: "Product builder in Bengaluru seeking purposeful companionship.",
      partnerPreference: "Kind-hearted bride.",
      familySummary: "Business household in Gujarat.",
      photoKey: "profile_m4",
      membershipTier: "Free",
      contactEmail: "yusuf.sample14@example.test",
      contactPhone: "+919000010014",
      approvalStatus: "PENDING",
      otpVerified: true,
      idStatus: "PENDING",
    },
    {
      id: "seed_m5",
      fullName: "Bilal Sample Mirza",
      displayName: "Bilal M.",
      initials: "BM",
      age: 32,
      gender: "MALE",
      createdBy: "PARENT",
      city: "Lucknow",
      state: "Uttar Pradesh",
      country: "India",
      motherTongue: "Urdu",
      profession: "Textile Business Owner",
      education: "B.Com",
      income: "₹25–50 LPA",
      quranLevel: "Hafiz",
      tier: "GOLD",
      trustScore: 90,
      bio: "Hafiz-e-Quran managing multi-generation textile house in Lucknow.",
      partnerPreference: "Grounded family with good akhlaq.",
      familySummary: "Established Lucknow trading family.",
      photoKey: "profile_m5",
      membershipTier: "Unlimited",
      contactEmail: "bilal.sample15@example.test",
      contactPhone: "+919000010015",
      featured: true,
      approvalStatus: "APPROVED",
      otpVerified: true,
      assistedOptIn: true,
      assistedPredictionScore: 95,
    },
    {
      id: "seed_m6",
      fullName: "Omar Sample Faruqi",
      displayName: "Omar F.",
      initials: "OF",
      age: 29,
      gender: "MALE",
      city: "Chennai",
      state: "Tamil Nadu",
      country: "India",
      motherTongue: "Tamil",
      profession: "Research Scientist",
      education: "PhD",
      tier: "GREEN",
      trustScore: 84,
      bio: "Climate scientist in Chennai with Arabic literary interests.",
      partnerPreference: "Reflective, educated partner.",
      familySummary: "Retired professor father.",
      photoKey: "profile_m6",
      membershipTier: "Free",
      contactEmail: "omar.sample16@example.test",
      contactPhone: "+919000010016",
      approvalStatus: "APPROVED",
      otpVerified: true,
    },
    {
      id: "seed_m7",
      fullName: "Hamza Sample Ali",
      displayName: "Hamza A.",
      initials: "HA",
      age: 25,
      gender: "MALE",
      city: "Pune",
      state: "Maharashtra",
      country: "India",
      motherTongue: "Marathi",
      profession: "Bank Officer",
      education: "B.Com",
      tier: "BLUE",
      trustScore: 58,
      bio: "Pune bank officer building steady career and deen.",
      partnerPreference: "Simple, cheerful bride.",
      familySummary: "Working-class supportive household.",
      photoKey: "profile_m7",
      membershipTier: "Free",
      contactEmail: "hamza.sample17@example.test",
      contactPhone: "+919000010017",
      blockedContact: true,
      approvalStatus: "APPROVED",
      otpVerified: true,
      completionPercent: 38,
    },
    {
      id: "seed_m8",
      fullName: "Tariq Sample Mahmood",
      displayName: "Tariq M.",
      initials: "TM",
      age: 31,
      gender: "MALE",
      city: "Dubai",
      state: "Dubai",
      country: "United Arab Emirates",
      motherTongue: "Urdu",
      profession: "Aerospace Engineer",
      education: "B.Tech",
      tier: "GREEN",
      trustScore: 77,
      bio: "Aerospace engineer in Dubai with Hyderabadi family roots.",
      partnerPreference: "Adaptable, kind partner.",
      familySummary: "Retired engineer father in Hyderabad.",
      photoKey: "profile_m8",
      membershipTier: "Gold",
      contactEmail: "tariq.sample18@example.test",
      contactPhone: "+971500001018",
      approvalStatus: "APPROVED",
      otpVerified: true,
    },
    {
      id: "seed_m9",
      fullName: "Nabeel Sample Aslam",
      displayName: "Nabeel A.",
      initials: "NA",
      age: 33,
      gender: "MALE",
      maritalStatus: "Widowed",
      city: "Toronto",
      state: "Ontario",
      country: "Canada",
      motherTongue: "Kannada",
      profession: "Finance Manager",
      education: "CPA",
      tier: "BLUE",
      trustScore: 69,
      bio: "Finance manager in Toronto ready for a serene, halal second start.",
      partnerPreference: "Kind, family-oriented sister.",
      familySummary: "Parents in Bengaluru.",
      photoKey: "profile_m9",
      membershipTier: "Silver",
      contactEmail: "nabeel.sample19@example.test",
      contactPhone: "+14165550119",
      approvalStatus: "APPROVED",
      otpVerified: true,
    },
    {
      id: "seed_m10",
      fullName: "Sameer Sample Qazi",
      displayName: "Sameer Q.",
      initials: "SQ",
      age: 27,
      gender: "MALE",
      city: "New Delhi",
      state: "Delhi",
      country: "India",
      motherTongue: "Hindi",
      profession: "Marketing Lead",
      education: "MBA",
      sect: "Shia",
      tier: "BLUE",
      trustScore: 66,
      bio: "Marketing lead in Delhi seeking a barakah-centered partner.",
      partnerPreference: "Warm, grounded partner.",
      familySummary: "Small business household.",
      photoKey: "profile_m10",
      membershipTier: "Free",
      contactEmail: "sameer.sample20@example.test",
      contactPhone: "+919000010020",
      approvalStatus: "DISCARDED",
      otpVerified: false,
      completionPercent: 28,
    },
    // Extra synthetic profiles covering Rejected, Deleted, Auto-Closed, and Duplicate detection pairs
    {
      id: "seed_m11_dup",
      fullName: "Yusuf Sample Patel",
      displayName: "Yusuf P. (Alt)",
      initials: "YP",
      age: 26,
      gender: "MALE",
      city: "Bengaluru",
      state: "Karnataka",
      country: "India",
      motherTongue: "Gujarati",
      profession: "Product Manager",
      education: "B.Tech",
      tier: "BLUE",
      trustScore: 55,
      bio: "",
      photoKey: "profile_m4",
      photoHash: "phash_yusuf_01",
      idNumberHash: "idhash_yusuf_9104",
      membershipTier: "Free",
      contactEmail: "yusuf.alt14@example.test",
      contactPhone: "+919000010014", // duplicate phone of seed_m4!
      approvalStatus: "PENDING",
      otpVerified: false,
      completionPercent: 35,
    },
    {
      id: "seed_f11_rej",
      fullName: "Nadia Sample Begum",
      displayName: "Nadia B.",
      initials: "NB",
      age: 25,
      gender: "FEMALE",
      city: "Jaipur",
      state: "Rajasthan",
      country: "India",
      motherTongue: "Urdu",
      profession: "Designer",
      education: "B.Des",
      tier: "BLUE",
      trustScore: 48,
      bio: "External link text flagged during manual check.",
      photoKey: null,
      membershipTier: "Free",
      contactEmail: "nadia.sample22@example.test",
      contactPhone: "+919000010022",
      approvalStatus: "REJECTED",
      rejectedReason: "Contact details shared in bio text — violates modesty policy.",
      otpVerified: true,
      active: false,
      completionPercent: 38,
    },
    {
      id: "seed_m12_del",
      fullName: "Farhan Sample Mirza",
      displayName: "Farhan M.",
      initials: "FM",
      age: 30,
      gender: "MALE",
      city: "Bhopal",
      state: "Madhya Pradesh",
      country: "India",
      motherTongue: "Urdu",
      profession: "Civil Engineer",
      education: "B.E.",
      tier: "GREEN",
      trustScore: 76,
      bio: "Profile closed by user after family nikah engagement.",
      photoKey: null,
      membershipTier: "Free",
      contactEmail: "farhan.sample23@example.test",
      contactPhone: "+919000010023",
      approvalStatus: "AUTO_CLOSED",
      autoCloseReason: "Inactive > 180 days",
      deletedAt: now - 86400_000 * 15,
      autoClosedAt: now - 86400_000 * 15,
      active: false,
      otpVerified: true,
      completionPercent: 60,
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

  return raw.map((item, idx) => {
    const profile: DbProfile = {
      id: item.id,
      ownerId: item.id,
      memberCode: `QB${1001 + idx}`,
      fullName: item.fullName,
      displayName: item.displayName,
      initials: item.initials || item.displayName.slice(0, 2).toUpperCase(),
      age: item.age || 26,
      gender: item.gender,
      height: item.height || "5 ft 6 in",
      maritalStatus: item.maritalStatus || "Never Married",
      onBehalfOf: item.createdBy && item.createdBy !== "SELF" ? "family" : "self",
      createdBy: item.createdBy || "SELF",
      nationality:
        item.country === "United Kingdom"
          ? "British"
          : item.country === "Canada"
            ? "Canadian"
            : item.country === "United Arab Emirates"
              ? "UAE Resident"
              : item.country === "Saudi Arabia"
                ? "Saudi Resident"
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
      completionPercent: 0,
      bio: item.bio ?? "",
      partnerPreference: item.partnerPreference ?? "",
      familySummary: item.familySummary ?? "",
      fatherName: "",
      motherName: "",
      brothersCount: item.brothersCount ?? 0,
      sistersCount: item.sistersCount ?? 0,
      fatherOccupation: item.fatherOccupation || "",
      fatherOccupationOther: "",
      photoKey: item.photoKey ?? null,
      photoGallery: [],
      photoPrivacy: publicDemoIds.has(item.id) ? "all_verified" : "private",
      photoHash: item.photoHash || (item.id === "seed_m4" ? "phash_yusuf_01" : `phash_${item.id}`),
      idNumberHash: item.idNumberHash || (item.id === "seed_m4" ? "idhash_yusuf_9104" : `idhash_${item.id}`),
      membershipTier: item.membershipTier || "Free",
      contactVisibility: "after_accept",
      role: "member",
      active: item.active ?? item.approvalStatus === "APPROVED",
      featured: Boolean(item.featured),
      idStatus: item.idStatus || (item.approvalStatus === "APPROVED" ? "APPROVED" : "PENDING"),
      idDeferred: false,
      approvalStatus: item.approvalStatus || "APPROVED",
      otpVerified: item.otpVerified ?? true,
      blockedContact: Boolean(item.blockedContact),
      assistedOptIn: Boolean(item.assistedOptIn),
      assistedPredictionScore: item.assistedPredictionScore ?? (item.membershipTier === "Unlimited" ? 85 : 42),
      rejectedReason: item.rejectedReason || "",
      autoCloseReason: item.autoCloseReason || "",
      deletedAt: item.deletedAt ?? null,
      autoClosedAt: item.autoClosedAt ?? null,
      approvedByStaffId: item.approvalStatus === "APPROVED" ? item.approvedByStaffId || "staff_admin_sample" : null,
      approvedByName: item.approvalStatus === "APPROVED" ? item.approvedByName || "Sana Staff" : null,
      approvedAt: item.approvalStatus === "APPROVED" ? now - 86400_000 * (idx + 1) : null,
      lastLoginAt: item.id === "seed_m12_del" ? now - 86400_000 * 210 : now - idx * 3600_000,
      contactEmail: item.contactEmail || `${item.id}@example.test`,
      contactPhone: item.contactPhone || `+919000010${String(idx).padStart(3, "0")}`,
      isSeededDemo: true,
      createdAt: now - 86400_000 * (25 - (idx % 20)),
      updatedAt: now - 3600_000 * idx,
    };
    profile.completionPercent = item.completionPercent ?? calculateProfileCompletionPercent(profile);
    return profile;
  });
}

function buildSeedStories(): DbStory[] {
  const now = Date.now();
  return [
    {
      id: "story_mariam_junaid",
      coupleNames: "Mariam & Junaid (Sample)",
      title: "Two Families, One Bismillah",
      quote: "Our fathers spoke on the very second day after matching — Qabiltoo kept everything dignified.",
      story:
        "We matched through Qabiltoo after our families aligned on deen and family values. Within two weeks our parents met over tea.",
      city: "Hyderabad",
      country: "India",
      marriedAt: "December 2025",
      featured: true,
      approved: true,
      status: "APPROVED",
      imageKey: "success_couple_1",
      createdAt: now - 100000,
    },
    {
      id: "story_sara_imran",
      coupleNames: "Sara & Imran (Sample)",
      title: "Privacy First Built Real Trust",
      quote: "Knowing photos stayed private until mutual acceptance gave my family complete peace of mind.",
      story:
        "Guardian-Aware Mode allowed both families to coordinate respectfully from day one without casual swiping.",
      city: "Mumbai",
      country: "India",
      marriedAt: "January 2026",
      featured: true,
      approved: true,
      status: "APPROVED",
      imageKey: "success_couple_2",
      createdAt: now - 90000,
    },
    {
      id: "story_zara_fahad",
      coupleNames: "Zara & Fahad (Sample)",
      title: "Connected Across Dubai & Delhi",
      quote: "AI Rishta recommended our profiles based on values and relocation openness — MashaAllah!",
      story: "Verified badges and clear expectations brought both households together across borders.",
      city: "Dubai",
      country: "United Arab Emirates",
      marriedAt: "February 2026",
      featured: true,
      approved: true,
      status: "APPROVED",
      imageKey: "success_couple_3",
      createdAt: now - 80000,
    },
    {
      id: "story_pending_sample",
      coupleNames: "Noor & Tariq (Sample)",
      title: "Awaiting Story Moderation",
      quote: "Grateful for Wali-first introductions.",
      story: "Submitted by a newly married couple awaiting staff moderation.",
      city: "Lucknow",
      country: "India",
      marriedAt: "May 2026",
      featured: false,
      approved: false,
      status: "PENDING",
      imageKey: "success_couple_4",
      createdAt: now - 10000,
    },
  ];
}

function buildSeedStaffUsers(): DbStaffUser[] {
  const now = Date.now();
  // Never ship an active default password in production; non-demo staff records start with an unreachable placeholder hash
  // until created or reset by a Super Admin via bootstrap or Staff Management.
  const unreachableHash = `$pbkdf2-sha256$120000$${crypto.randomBytes(16).toString("base64")}$${crypto.randomBytes(32).toString("base64")}`;
  const list: DbStaffUser[] = [
    {
      id: "staff_admin_sample",
      staffId: "sana.admin",
      email: "sana.staff@example.test",
      employeeName: "Sana Staff",
      role: "ADMIN",
      passwordHash: unreachableHash,
      active: true,
      isDemo: false,
      twoFactorSecret: null,
      twoFactorEnabled: false,
      lastLoginAt: now - 7200_000,
      createdAt: now - 86400_000 * 30,
      updatedAt: now - 7200_000,
    },
    {
      id: "staff_support_sample",
      staffId: "hamza.support",
      email: "hamza.staff@example.test",
      employeeName: "Hamza Support",
      role: "SUPPORT",
      passwordHash: unreachableHash,
      active: true,
      isDemo: false,
      twoFactorSecret: null,
      twoFactorEnabled: false,
      lastLoginAt: now - 3600_000,
      createdAt: now - 86400_000 * 20,
      updatedAt: now - 3600_000,
    },
    {
      id: "staff_sales_sample",
      staffId: "zainab.sales",
      email: "zainab.staff@example.test",
      employeeName: "Zainab Sales",
      role: "SALES",
      passwordHash: unreachableHash,
      active: true,
      isDemo: false,
      twoFactorSecret: null,
      twoFactorEnabled: false,
      lastLoginAt: now - 5400_000,
      createdAt: now - 86400_000 * 20,
      updatedAt: now - 5400_000,
    },
  ];
  if (process.env.DEMO_MODE === "true") {
    list.push({
      id: "staff_demo_viewer",
      staffId: "demo.admin",
      email: "demo.admin@example.test",
      employeeName: "Demo Reviewer",
      role: "VIEWER",
      passwordHash: hashPassword("Demo@12345"),
      active: true,
      isDemo: true,
      twoFactorSecret: null,
      twoFactorEnabled: false,
      lastLoginAt: null,
      createdAt: now,
      updatedAt: now,
    });
  }
  return list;
}

export function buildInitialStore(): StoreSnapshot {
  const now = Date.now();
  const profiles = buildSeedProfiles();
  const staffUsers = buildSeedStaffUsers();

  return {
    users: profiles.map((p) => ({
      id: p.id,
      email: p.contactEmail,
      phone: p.contactPhone,
      emailVerified: p.otpVerified,
      passwordHash: null,
      googleLinked: false,
      isAdmin: false,
      createdAt: p.createdAt,
    })),
    profiles,
    privateContacts: [],
    blocked: [],
    shortlists: [{ ownerUid: "seed_f1", targetUid: "seed_m1" }],
    unlockedContacts: [],
    proposals: [
      {
        id: "prop_seed_1",
        fromUid: "seed_m1",
        fromName: "Zayd A.",
        toUid: "seed_f1",
        toName: "Amina S.",
        participantUids: ["seed_m1", "seed_f1"],
        note: "Assalamu Alaikum, our families share similar deen values and Mumbai roots.",
        status: "ACCEPTED",
        createdAt: now - 86400_000 * 3,
        updatedAt: now - 86400_000 * 2,
      },
      {
        id: "prop_seed_2",
        fromUid: "seed_m3",
        fromName: "Arman H.",
        toUid: "seed_f3",
        toName: "Fatima R.",
        participantUids: ["seed_m3", "seed_f3"],
        note: "Respected family medical background in Hyderabad; would be honored to speak with Wali.",
        status: "PENDING",
        createdAt: now - 3600_000 * 5,
        updatedAt: now - 3600_000 * 5,
      },
    ],
    photoRequests: [],
    matches: [],
    chatMessages: [],
    verifications: [
      {
        id: "ver_demo_1",
        userId: "seed_f2",
        profileId: "seed_f2",
        memberName: "Zoya Sample Khan",
        city: "New Delhi",
        documentType: "Passport",
        waliContactStatus: "Father: Ameer Khan (Sample)",
        submittedAt: "2 hours ago",
        targetTier: "GOLD",
        decision: "PENDING",
        lastFourDigits: "4821",
        dpdpConsent: true,
        rejectionReason: "",
        hasFrontFile: true,
        hasBackFile: false,
        guardianDocSubmitted: true,
        frontDocId: "iddoc_sample_1",
        backDocId: "",
        guardianDocId: "",
        createdAt: now - 7200_000,
        updatedAt: now - 7200_000,
      },
      {
        id: "ver_demo_2",
        userId: "seed_m4",
        profileId: "seed_m4",
        memberName: "Yusuf Sample Patel",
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
        frontDocId: "iddoc_sample_2",
        backDocId: "",
        guardianDocId: "",
        createdAt: now - 86400_000,
        updatedAt: now - 86400_000,
      },
    ],
    privateIdDocs: [
      {
        id: "iddoc_sample_1",
        ownerUid: "seed_f2",
        docType: "Passport",
        lastFourDigits: "4821",
        fileName: "sample-passport-masked.svg",
        mimeType: "image/svg+xml",
        encodedDataUri:
          "data:image/svg+xml;utf8," +
          encodeURIComponent(
            `<svg xmlns="http://www.w3.org/2000/svg" width="420" height="240"><rect width="100%" height="100%" fill="#0B5345"/><rect x="16" y="16" width="388" height="208" rx="14" fill="#FBF7F0" stroke="#D4AF37" stroke-width="3"/><text x="36" y="64" font-family="sans-serif" font-size="18" font-weight="bold" fill="#0B5345">SAMPLE VERIFICATION DOC</text><text x="36" y="108" font-family="sans-serif" font-size="14" fill="#333">Holder: Zoya Sample Khan (QB1002)</text><text x="36" y="138" font-family="sans-serif" font-size="14" fill="#333">Document: Passport •••• 4821</text><text x="36" y="176" font-family="sans-serif" font-size="12" fill="#0B5345">Synthetic test image only</text></svg>`,
          ),
        side: "front",
        createdAt: now - 7200_000,
      },
      {
        id: "iddoc_sample_2",
        ownerUid: "seed_m4",
        docType: "Aadhaar",
        lastFourDigits: "9104",
        fileName: "sample-aadhaar-masked.svg",
        mimeType: "image/svg+xml",
        encodedDataUri:
          "data:image/svg+xml;utf8," +
          encodeURIComponent(
            `<svg xmlns="http://www.w3.org/2000/svg" width="420" height="240"><rect width="100%" height="100%" fill="#1E293B"/><rect x="16" y="16" width="388" height="208" rx="14" fill="#FFFFFF" stroke="#0B5345" stroke-width="3"/><text x="36" y="64" font-family="sans-serif" font-size="18" font-weight="bold" fill="#0B5345">SAMPLE VERIFICATION DOC</text><text x="36" y="108" font-family="sans-serif" font-size="14" fill="#333">Holder: Yusuf Sample Patel (QB1014)</text><text x="36" y="138" font-family="sans-serif" font-size="14" fill="#333">Document: Aadhaar •••• 9104</text><text x="36" y="176" font-family="sans-serif" font-size="12" fill="#64748B">Synthetic test image only</text></svg>`,
          ),
        side: "front",
        createdAt: now - 86400_000,
      },
    ],
    reports: [
      {
        id: "rep_demo_1",
        reporterUid: "seed_f1",
        reporterName: "Amina S.",
        reportedProfileId: "seed_m7",
        reportedMemberName: "Hamza A.",
        reason: "Unresponsive after family intro",
        details: "Requested clarification on nikah timeline.",
        status: "OPEN",
        assignedStaffId: "staff_support_sample",
        eName: "Hamza Support",
        resolution: "",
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
        memberName: "Zoya Sample Khan",
        mobileNumber: "+919000010002",
        email: "zoya.sample02@example.test",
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
        memberName: "Tariq Sample Mahmood",
        mobileNumber: "+971500001018",
        email: "tariq.sample18@example.test",
        stage: "INTERESTED",
        planId: "gold-3m",
        planName: "Gold Plan - 3 Months",
        planPriceInr: 2599,
        membershipValidity: "3 Months",
        followUpStatus: "CALLED",
        followUpNotes: "Clicked Unlimited Plan; follow-up scheduled.",
        activityAt: "Yesterday",
        createdAt: now - 90000_000,
        updatedAt: now - 40000_000,
      },
      {
        id: "lead_demo_3",
        userId: "seed_m5",
        profileId: "seed_m5",
        memberName: "Bilal Sample Mirza",
        mobileNumber: "+919000010015",
        email: "bilal.sample15@example.test",
        stage: "PURCHASED",
        planId: "unlimited",
        planName: "Unlimited Plan - Until You Marry",
        planPriceInr: 6999,
        membershipValidity: "Until You Marry",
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
      crmCode: p.memberCode || `QB${1001 + idx}`,
      stage: p.membershipTier !== "Free" ? "ASSISTED_COUNSELING" : "ACTIVE_MATCHMAKING",
      accountStatus: p.active ? "ACTIVE" : "SUSPENDED",
      assignedCounselor: idx % 2 === 0 ? "Sana Staff" : "Zainab Sales",
      lastContactedAt: "Today",
      nextFollowUpDate: "In 3 days",
      notes: "",
      updatedAt: now,
    })),
    otpChallenges: [],
    authLockouts: [],
    staffUsers,
    callBackRequests: [
      {
        id: "cb_1",
        memberId: "seed_f2",
        type: "Plan Page",
        status: "OPEN",
        assignedStaffId: null,
        eName: "",
        notes: "Asked for family consultation on Unlimited Plan.",
        seen: false,
        createdAt: now - 1800_000,
        updatedAt: now - 1800_000,
      },
      {
        id: "cb_2",
        memberId: "seed_f6",
        type: "suspicious",
        status: "IN_PROGRESS",
        assignedStaffId: "staff_support_sample",
        eName: "Hamza Support",
        notes: "Unverified duplicate OTP attempts triggered callback review.",
        seen: true,
        createdAt: now - 7200_000,
        updatedAt: now - 3600_000,
      },
    ],
    planVisits: [
      {
        id: "pv_1",
        memberId: "seed_f2",
        device: "Android",
        seen: false,
        seenByStaffId: null,
        eName: "",
        visitedAt: now - 1200_000,
      },
      {
        id: "pv_2",
        memberId: "seed_f8",
        device: "iOS",
        seen: false,
        seenByStaffId: null,
        eName: "",
        visitedAt: now - 3600_000,
      },
      {
        id: "pv_3",
        memberId: "seed_m4",
        device: "Web",
        seen: true,
        seenByStaffId: "staff_sales_sample",
        eName: "Zainab Sales",
        visitedAt: now - 86400_000,
      },
    ],
    paymentOrders: [
      {
        id: "pay_1",
        orderCode: "ORD-QB-9001",
        memberId: "seed_m5",
        plan: "Unlimited Plan - Until You Marry",
        amount: 6999,
        currency: "INR",
        gateway: "razorpay",
        gatewayOrderId: "order_sample_9001",
        gatewayPaymentId: "pay_sample_9001",
        status: "paid razorpay_checkout",
        type: "Direct",
        couponCode: null,
        staffId: "staff_sales_sample",
        eName: "Zainab Sales",
        notes: "Verified Razorpay checkout.",
        seen: true,
        percentSnapshot: 92,
        createdAt: now - 86400_000 * 3,
        updatedAt: now - 86400_000 * 3,
      },
      {
        id: "pay_2",
        orderCode: "ORD-QB-9002",
        memberId: "seed_f8",
        plan: "Basic Plan - 3 Months",
        amount: 64,
        currency: "SAR",
        gateway: "razorpay",
        gatewayOrderId: "order_sample_9002",
        gatewayPaymentId: null,
        status: "pending razorpay_checkout",
        type: "Live Discount",
        couponCode: "NIKAH10",
        staffId: null,
        eName: "",
        notes: "",
        seen: false,
        percentSnapshot: 36,
        createdAt: now - 5400_000,
        updatedAt: now - 5400_000,
      },
      {
        id: "pay_3",
        orderCode: "ORD-QB-9003",
        memberId: "seed_f6",
        plan: "Gold Plan - Till You Marry",
        amount: 4999,
        currency: "INR",
        gateway: "razorpay",
        gatewayOrderId: "order_sample_9003",
        gatewayPaymentId: null,
        status: "failed details",
        type: "QR Code",
        couponCode: null,
        staffId: "staff_sales_sample",
        eName: "Zainab Sales",
        notes: "UPI timeout on first attempt.",
        seen: false,
        percentSnapshot: 32,
        createdAt: now - 10800_000,
        updatedAt: now - 10800_000,
      },
      {
        id: "pay_4",
        orderCode: "ORD-QB-9004",
        memberId: "seed_f3",
        plan: "Assisted Plan - 6 Months",
        amount: 9999,
        currency: "INR",
        gateway: "manual",
        gatewayOrderId: null,
        gatewayPaymentId: "MAN-9004",
        status: "paid details",
        type: "Admin",
        couponCode: null,
        staffId: "staff_admin_sample",
        eName: "Sana Staff",
        notes: "NEFT family transfer verified.",
        seen: true,
        percentSnapshot: 95,
        createdAt: now - 86400_000 * 6,
        updatedAt: now - 86400_000 * 6,
      },
    ],
    supportMessages: [
      {
        id: "smsg_1",
        memberId: "seed_f2",
        staffId: "staff_support_sample",
        eName: "Hamza Support",
        body: "Assalamu Alaikum team, could you verify my father's Wali consent form today?",
        direction: "INBOUND",
        starred: true,
        isHelpMsg: true,
        readAt: null,
        createdAt: now - 2400_000,
      },
      {
        id: "smsg_2",
        memberId: "seed_m4",
        staffId: "staff_support_sample",
        eName: "Hamza Support",
        body: "How do I upgrade from Free to Unlimited Plan with family discount?",
        direction: "INBOUND",
        starred: false,
        isHelpMsg: false,
        readAt: null,
        createdAt: now - 5400_000,
      },
      {
        id: "smsg_3",
        memberId: "seed_f3",
        staffId: "staff_support_sample",
        eName: "Hamza Support",
        body: "Wa Alaikum Assalam, your Assisted profile schedule has been updated.",
        direction: "OUTBOUND",
        starred: true,
        isHelpMsg: false,
        readAt: now - 3600_000,
        createdAt: now - 7200_000,
      },
    ],
    aiScreenings: [
      {
        id: "ais_1",
        memberId: "seed_f2",
        result: "PENDING",
        score: 74,
        reason: "ID verification submitted; awaiting human review of passport image.",
        overriddenBy: null,
        modelUsed: "rules-fallback",
        createdAt: now - 7200_000,
        updatedAt: now - 7200_000,
      },
      {
        id: "ais_2",
        memberId: "seed_m4",
        result: "PENDING",
        score: 65,
        reason: "Possible duplicate phone/photo match detected against QB1021.",
        overriddenBy: null,
        modelUsed: "rules-fallback",
        createdAt: now - 86400_000,
        updatedAt: now - 86400_000,
      },
      {
        id: "ais_3",
        memberId: "seed_f1",
        result: "ACCEPTED",
        score: 96,
        reason: "Complete bio, verified Wali, high modesty & ID score.",
        overriddenBy: null,
        modelUsed: "gemini-4-hydrogen",
        createdAt: now - 86400_000 * 5,
        updatedAt: now - 86400_000 * 5,
      },
    ],
    assistedPlans: [
      {
        id: "asp_1",
        memberId: "seed_f3",
        staffId: "staff_admin_sample",
        eName: "Sana Staff",
        planName: "Unlimited Assisted",
        status: "ACTIVE",
        startsAt: now - 86400_000 * 14,
        expiresAt: now + 86400_000 * 165,
        preScheduledProfileIds: ["seed_m1", "seed_m3"],
        createdAt: now - 86400_000 * 14,
        updatedAt: now - 86400_000 * 2,
      },
      {
        id: "asp_2",
        memberId: "seed_f10",
        staffId: "staff_sales_sample",
        eName: "Zainab Sales",
        planName: "Assisted 6 Months",
        status: "ACTIVE",
        startsAt: now - 86400_000 * 7,
        expiresAt: now + 86400_000 * 170,
        preScheduledProfileIds: [], // Empty Pre Scheduled example
        createdAt: now - 86400_000 * 7,
        updatedAt: now - 86400_000 * 7,
      },
      {
        id: "asp_3",
        memberId: "seed_m5",
        staffId: "staff_sales_sample",
        eName: "Zainab Sales",
        planName: "Assisted 3 Months",
        status: "EXPIRED",
        startsAt: now - 86400_000 * 120,
        expiresAt: now - 86400_000 * 10,
        preScheduledProfileIds: ["seed_f4"],
        createdAt: now - 86400_000 * 120,
        updatedAt: now - 86400_000 * 10,
      },
    ],
    assistedLogs: [
      {
        id: "asl_1",
        assistedPlanId: "asp_1",
        memberId: "seed_f3",
        staffId: "staff_admin_sample",
        eName: "Sana Staff",
        action: "PROFILE_SHORTLISTED",
        notes: "Shared QB1011 & QB1013 summary with guardian.",
        createdAt: now - 86400_000 * 2,
      },
    ],
    profileShares: [
      {
        id: "ps_1",
        memberId: "seed_f3",
        sharedProfileId: "seed_m1",
        recipient: "+919000010003",
        recipientType: "Guardian",
        channel: "wa.me",
        sentBy: "staff_admin_sample",
        eName: "Sana Staff",
        templateName: "Wali Introduction Card",
        messagePreview: "Assalamu Alaikum! Respectful rishta card for Zayd A. (QB1011, 28y, Mumbai, M.Tech).",
        status: "SENT",
        createdAt: now - 86400_000,
      },
    ],
    callLogs: [
      {
        id: "call_1",
        memberId: "seed_f2",
        staffId: "staff_sales_sample",
        eName: "Zainab Sales",
        direction: "OUTBOUND",
        channel: "tel",
        durationSec: 340,
        outcome: "Connected — Plan Explained",
        qualityScore: 5,
        notes: "Clear halal positioning; family reviewing Unlimited Plan.",
        reviewedByStaffId: "staff_admin_sample",
        createdAt: now - 14400_000,
      },
      {
        id: "call_2",
        memberId: "seed_m8",
        staffId: "staff_support_sample",
        eName: "Hamza Support",
        direction: "INBOUND",
        channel: "tel",
        durationSec: 215,
        outcome: "Support Query Resolved",
        qualityScore: 4,
        notes: "Assisted with Wali privacy lock question.",
        reviewedByStaffId: "staff_admin_sample",
        createdAt: now - 28800_000,
      },
    ],
    accessLogs: [
      {
        id: "acl_1",
        staffId: "staff_admin_sample",
        staffName: "Sana Staff",
        role: "ADMIN",
        action: "STAFF_LOGIN",
        resource: "admin_auth",
        targetId: "staff_admin_sample",
        ip: "127.0.0.1",
        userAgent: "Seed/System",
        details: "Sample audit log baseline entry.",
        createdAt: now - 7200_000,
      },
    ],
    duplicateDecisions: [
      {
        id: "dup_1",
        memberAId: "seed_m4",
        memberBId: "seed_m11_dup",
        reason: "Matching phone (+919000010014), photo hash & city/name",
        confidence: 96,
        status: "OPEN",
        resolvedByStaffId: null,
        createdAt: now - 43200_000,
        updatedAt: now - 43200_000,
      },
    ],
    socialComments: [
      {
        id: "cmt_1",
        author: "Amina S. (Mumbai)",
        city: "Mumbai",
        body: "Alhamdulillah, the photo blur and Wali controls made my parents trust online nikah search.",
        status: "APPROVED",
        createdAt: now - 86400_000 * 4,
      },
      {
        id: "cmt_2",
        author: "Visitor Inquiry",
        city: "Riyadh",
        body: "Please share SAR payment guidance for Gulf families.",
        status: "PENDING",
        createdAt: now - 10800_000,
      },
    ],
    couponCodes: [
      { id: "cpn_1", code: "NIKAH10", discountPercent: 10, currency: "ALL", active: true, createdAt: now - 86400_000 * 10 },
      { id: "cpn_2", code: "RAMADAN20", discountPercent: 20, currency: "INR", active: true, createdAt: now - 86400_000 * 5 },
    ],
    adminSettings: {
      frontendPages: {
        heroBannerText: "Privacy-first, guardian-approved Muslim matrimony for dignified families.",
        aboutSummary: "Qabiltoo centers Islamic adab, manual ID verification, and parental involvement.",
        faqSummary: "Photos stay blurred until approved; contact details remain protected.",
        contactSummary: "care@example.test · Dedicated family support desk",
        privacySummary: "DPDP Act 2023 compliant encryption, PII masking, and instant deletion support.",
        termsSummary: "Strictly halal nikah-intent community guidelines with zero tolerance for casual dating.",
      },
      payments: {
        inrEnabled: true,
        sarEnabled: true,
        sarRateNote: "Fixed Gulf GCC SAR conversion schedule",
        unlimitedInrPrice: 6999,
        unlimitedSarPrice: 319,
        gold3mInrPrice: 2599,
        gold3mSarPrice: 119,
        assisted6mInrPrice: 9999,
        assisted6mSarPrice: 449,
      },
      aiModel: {
        modelName: "gemini-4-hydrogen",
        aiApprovalEnabled: true,
        aiRishtaEnabled: true,
        autoApproveThreshold: 80,
        duplicateSensitivity: 80,
      },
      autoCloseRules: {
        inactiveDays: 180,
        expiredPlanMinPercent: 35,
        enabled: true,
      },
    },
    memberNotes: [],
    watiTemplates: [
      {
        id: "tpl_1",
        name: "Wali Introduction Card",
        body: "Assalamu Alaikum! On behalf of {{recipientName}}, we share a verified Qabiltoo rishta profile: {{displayName}} ({{memberCode}}), {{age}}y, {{city}}, {{education}}, {{profession}}. {{photoLine}} Reply on Qabiltoo to coordinate with Wali.",
      },
      {
        id: "tpl_2",
        name: "Assisted Match Proposal",
        body: "Bismillah · Qabiltoo Assisted Desk recommends {{displayName}} ({{memberCode}}), {{age}}y from {{city}} ({{sectAndPractice}}). {{photoLine}} Let your counselor know if your family would like an introduction.",
      },
    ],
  };
}

function hydrateSnapshot(raw: Partial<StoreSnapshot>): StoreSnapshot {
  const base = buildInitialStore();
  return {
    ...base,
    ...raw,
    profiles: (raw.profiles || base.profiles).map((p, idx) => ({
      ...p,
      memberCode: p.memberCode || `QB${1001 + idx}`,
      completionPercent: p.completionPercent ?? calculateProfileCompletionPercent(p),
      approvalStatus: p.approvalStatus || (p.active ? "APPROVED" : "PENDING"),
      otpVerified: p.otpVerified ?? true,
      blockedContact: Boolean(p.blockedContact),
      assistedOptIn: Boolean(p.assistedOptIn),
      assistedPredictionScore: p.assistedPredictionScore ?? 50,
      rejectedReason: p.rejectedReason || "",
      autoCloseReason: p.autoCloseReason || "",
      deletedAt: p.deletedAt ?? null,
      autoClosedAt: p.autoClosedAt ?? null,
      approvedByStaffId: p.approvedByStaffId ?? null,
      approvedByName: p.approvedByName ?? null,
      approvedAt: p.approvedAt ?? null,
      lastLoginAt: p.lastLoginAt || p.updatedAt || Date.now(),
      photoHash: p.photoHash || `phash_${p.id}`,
      idNumberHash: p.idNumberHash || `idhash_${p.id}`,
    })),
    stories: (raw.stories || base.stories).map((s) => ({
      ...s,
      status: s.status || (s.approved ? "APPROVED" : "PENDING"),
    })),
    staffUsers: (() => {
      const existing = raw.staffUsers || base.staffUsers;
      const demoAllowed = process.env.DEMO_MODE === "true";
      const filtered = existing.filter((s) => (!s.isDemo ? true : demoAllowed));
      if (demoAllowed && !filtered.some((s) => s.staffId === "demo.admin")) {
        const demoSeed = base.staffUsers.find((s) => s.staffId === "demo.admin");
        if (demoSeed) filtered.push(demoSeed);
      }
      return filtered;
    })(),
    callBackRequests: raw.callBackRequests || base.callBackRequests,
    planVisits: raw.planVisits || base.planVisits,
    paymentOrders: raw.paymentOrders || base.paymentOrders,
    supportMessages: raw.supportMessages || base.supportMessages,
    aiScreenings: raw.aiScreenings || base.aiScreenings,
    assistedPlans: raw.assistedPlans || base.assistedPlans,
    assistedLogs: raw.assistedLogs || base.assistedLogs,
    profileShares: raw.profileShares || base.profileShares,
    callLogs: raw.callLogs || base.callLogs,
    accessLogs: raw.accessLogs || base.accessLogs,
    duplicateDecisions: raw.duplicateDecisions || base.duplicateDecisions,
    socialComments: raw.socialComments || base.socialComments,
    couponCodes: raw.couponCodes || base.couponCodes,
    adminSettings: {
      frontendPages: { ...base.adminSettings.frontendPages, ...(raw.adminSettings?.frontendPages || {}) },
      payments: { ...base.adminSettings.payments, ...(raw.adminSettings?.payments || {}) },
      aiModel: { ...base.adminSettings.aiModel, ...(raw.adminSettings?.aiModel || {}) },
      autoCloseRules: { ...base.adminSettings.autoCloseRules, ...(raw.adminSettings?.autoCloseRules || {}) },
    },
    memberNotes: raw.memberNotes || [],
    watiTemplates: raw.watiTemplates || base.watiTemplates,
  };
}

class QabiltooDataStore {
  private pool: Pool | null = null;
  private pgReady = false;
  private readonly filePath = "/tmp/qabiltoo-dev-db.json";
  private memoryStore: StoreSnapshot | null = null;
  private mutationQueue: Promise<unknown> = Promise.resolve();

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
      if (rows[0]?.payload) return hydrateSnapshot(rows[0].payload as Partial<StoreSnapshot>);
    }
    if (this.memoryStore) return hydrateSnapshot(this.memoryStore);
    try {
      if (fs.existsSync(this.filePath)) {
        const raw = fs.readFileSync(this.filePath, "utf8");
        const parsed = hydrateSnapshot(JSON.parse(raw) as Partial<StoreSnapshot>);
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
      // Ephemeral memory fallback remains active if /tmp write is restricted
    }
  }

  public mutate<T>(fn: (store: StoreSnapshot) => T | Promise<T>): Promise<T> {
    const run = this.mutationQueue.then(async () => {
      const store = await this.readStore();
      const result = await fn(store);
      await this.writeStore(store);
      return result;
    });
    this.mutationQueue = run.catch(() => {});
    return run;
  }
}

export const db = new QabiltooDataStore();

export function isAdminEmail(email: string): boolean {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return false;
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
      error: `Too many failed attempts (5/5). Locked for ${mins} minute(s) — please try again later.`,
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
    return "Too many failed attempts (5/5). Locked for 15 minutes — please try again later.";
  }
  const rem = 5 - rec.failedCount;
  return `Incorrect credentials. ${rem} attempt(s) remaining before temporary lockout.`;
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
