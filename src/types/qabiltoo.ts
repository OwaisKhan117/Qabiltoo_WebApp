export type QabiltooTab = "HOME" | "DISCOVER" | "MATCHES" | "CHAT" | "PROFILE";

export type ExplorePage =
  | "APPROACH"
  | "TRUST"
  | "STORIES"
  | "PRICING"
  | "ABOUT"
  | "FAQ"
  | "CONTACT";

export type VerificationTier = "BLUE" | "GREEN" | "GOLD";
export type ProfileCreatedBy = "SELF" | "PARENT" | "GUARDIAN" | "RELATIVE";
export type ProposalStatus = "PENDING" | "ACCEPTED" | "DECLINED";
export type PhotoRequestStatus = "PENDING" | "ACCEPTED" | "DECLINED" | "REVOKED";
export type ProfileGender = "MALE" | "FEMALE";
export type DiscoverFilter =
  | "BEST_MATCHES"
  | "NEW_PROFILES"
  | "UNLIMITED_PROFILES"
  | "SHORTLISTED";
export type VerificationDecision = "PENDING" | "APPROVED" | "REJECTED";
export type ReportStatus = "OPEN" | "REVIEWED" | "DISMISSED";
export type UnlimitedLeadStage = "VISITOR" | "INTERESTED" | "PURCHASED";
export type LeadFollowUpStatus = "PENDING" | "CALLED" | "CONVERTED" | "NOT_INTERESTED";

export interface AdvancedFilterState {
  gender: "all" | "FEMALE" | "MALE";
  ageMin: number;
  ageMax: number;
  country: string;
  state: string;
  city: string;
  sect: string;
  maslak: string;
  religiousLevel: string;
  maritalStatus: string;
  verificationTier: "all" | VerificationTier;
  relocateOnly: boolean;
}

export const DEFAULT_ADVANCED_FILTERS: AdvancedFilterState = {
  gender: "all",
  ageMin: 18,
  ageMax: 75,
  country: "all",
  state: "all",
  city: "all",
  sect: "all",
  maslak: "all",
  religiousLevel: "all",
  maritalStatus: "all",
  verificationTier: "all",
  relocateOnly: false,
};

export interface MemberProfile {
  id: string;
  ownerId: string;
  fullName: string;
  displayName: string;
  initials: string;
  age: number;
  gender: ProfileGender;
  height: string;
  maritalStatus: string;
  onBehalfOf: string;
  createdBy: ProfileCreatedBy;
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
  tier: VerificationTier;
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
}

export interface PrivateContactDoc {
  userId: string;
  email: string;
  phone: string;
  waliName: string;
  waliPhone: string;
  waliRelation: string;
  includeWaliFromStart: boolean;
  selectedPlan: string;
  membershipStatus: string;
}

export interface ProposalItem {
  id: string;
  profileId: string;
  incoming: boolean;
  note: string;
  status: ProposalStatus;
  sentAt: string;
}

export interface PhotoRequestItem {
  id: string;
  requesterUid: string;
  requesterName: string;
  requesterGender: string;
  targetUid: string;
  targetName: string;
  status: PhotoRequestStatus;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  senderName: string;
  fromMe: boolean;
  text: string;
  timestamp: string;
  waliVisible: boolean;
}

export interface VerificationQueueItem {
  id: string;
  userId: string;
  profileId: string;
  memberName: string;
  city: string;
  documentType: string;
  waliContactStatus: string;
  submittedAt: string;
  targetTier: VerificationTier;
  decision: VerificationDecision;
  lastFourDigits: string;
  dpdpConsent: boolean;
  rejectionReason: string;
  hasFrontFile: boolean;
  hasBackFile: boolean;
  guardianDocSubmitted: boolean;
  frontDocId: string;
  backDocId: string;
  guardianDocId: string;
}

export interface ModerationReportItem {
  id: string;
  reporterUid: string;
  reporterName: string;
  reportedProfileId: string;
  reportedMemberName: string;
  reason: string;
  details: string;
  status: ReportStatus;
  createdAt: string;
}

export interface SuccessStoryItem {
  id: string;
  coupleNames: string;
  title: string;
  quote: string;
  story: string;
  city: string;
  country: string;
  marriedAt: string;
  featured: boolean;
  imageKey: string | null;
}

export interface UnlimitedLeadItem {
  id: string;
  userId: string;
  profileId: string;
  memberName: string;
  mobileNumber: string;
  email: string;
  stage: UnlimitedLeadStage;
  planId: string;
  planName: string;
  planPriceInr: number;
  membershipValidity: string;
  followUpStatus: LeadFollowUpStatus;
  followUpNotes: string;
  activityAt: string;
}

export interface ProfileViewItem {
  id: string;
  viewerUid: string;
  viewerName: string;
  viewerCity: string;
  viewerGender: string;
  viewerTier: VerificationTier;
  viewedAt: string;
}

export interface MemberCrmRecord {
  profileId: string;
  crmCode: string;
  stage: string;
  accountStatus: string;
  assignedCounselor: string;
  lastContactedAt: string;
  nextFollowUpDate: string;
  notes: string;
}

export interface AuthUser {
  id: string;
  email: string;
  phone: string;
  emailVerified: boolean;
  hasPasswordHash: boolean;
  isAdmin: boolean;
  googleLinked: boolean;
}

export interface MembershipPlan {
  id: string;
  tier: string;
  name: string;
  shortName: string;
  duration: string;
  durationMonths: number | null;
  priceInr: number;
  contactUnlocks: number;
  tagline: string;
  features: string[];
  popular?: boolean;
}

export interface MembershipSection {
  id: string;
  title: string;
  caption: string;
  plans: MembershipPlan[];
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

export interface ValidatedIdDocument {
  fileName: string;
  mimeType: string;
  originalSizeBytes: number;
  encodedDataUri: string;
}
