import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import {
  DEFAULT_ADVANCED_FILTERS,
  type AdvancedFilterState,
  type AuthUser,
  type ChatMessage,
  type DiscoverFilter,
  type MatchmakerAiResponse,
  type MemberCrmRecord,
  type MemberProfile,
  type MembershipPlan,
  type ModerationReportItem,
  type PhotoRequestItem,
  type PrivateContactDoc,
  type ProfileViewItem,
  type ProposalItem,
  type SuccessStoryItem,
  type UnlimitedLeadItem,
  type ValidatedIdDocument,
  type VerificationQueueItem,
} from "../types/qabiltoo";
import { signInWithFirebaseGoogle, signOutFirebase, syncSignedInMemberToFirestore } from "../firebase";
import { useFirebaseAuth } from "./FirebaseContext";

export function useDocumentMeta(options: {
  title: string;
  description: string;
  noindex?: boolean;
}) {
  useEffect(() => {
    document.title = options.title;
    const setMeta = (selector: string, content: string) => {
      const el = document.querySelector(selector);
      if (el) el.setAttribute("content", content);
    };
    setMeta('meta[name="description"]', options.description);
    setMeta('meta[property="og:title"]', options.title);
    setMeta('meta[property="og:description"]', options.description);
    setMeta('meta[name="twitter:title"]', options.title);
    setMeta('meta[name="twitter:description"]', options.description);
    setMeta('meta[name="robots"]', options.noindex ? "noindex, nofollow" : "index, follow");
  }, [options.title, options.description, options.noindex]);
}

export interface AssistantMessageItem {
  id: string;
  fromUser: boolean;
  text: string;
  response?: MatchmakerAiResponse;
  error?: string;
}

interface QabiltooContextValue {
  darkTheme: boolean;
  toggleTheme: () => void;
  isLoading: boolean;
  user: AuthUser | null;
  myProfile: MemberProfile | null;
  myPrivateContact: PrivateContactDoc | null;
  profiles: MemberProfile[];
  discoverProfiles: MemberProfile[];
  sampleProfiles: MemberProfile[];
  stories: SuccessStoryItem[];
  blockedProfileIds: Set<string>;
  shortlistedIds: Set<string>;
  unlockedContactIds: Set<string>;
  proposals: ProposalItem[];
  photoRequests: PhotoRequestItem[];
  mutualMatchIds: Set<string>;
  messagesByOtherUid: Record<string, ChatMessage[]>;
  waliChaperoneByOtherUid: Record<string, boolean>;
  verificationQueue: VerificationQueueItem[];
  moderationReports: ModerationReportItem[];
  unlimitedLeads: UnlimitedLeadItem[];
  profileViewers: ProfileViewItem[];
  crmRecords: MemberCrmRecord[];
  isUnlimitedMember: boolean;
  pendingIncomingCount: number;
  pendingIncomingPhotoRequests: PhotoRequestItem[];

  searchQuery: string;
  setSearchQuery: (q: string) => void;
  activeFilter: DiscoverFilter;
  setActiveFilter: (f: DiscoverFilter) => void;
  advancedFilters: AdvancedFilterState;
  setAdvancedFilters: (f: AdvancedFilterState) => void;
  resetAllFilters: () => void;

  statusBanner: string | null;
  showStatusMessage: (msg: string) => void;
  clearStatusBanner: () => void;

  proposalCelebrationMemberName: string | null;
  dismissProposalCelebration: () => void;

  showUnlimitedUpgradeDialog: boolean;
  pendingUnlockProfileId: string | null;
  dismissUnlimitedUpgradeDialog: () => void;

  isPhotoUnlocked: (profileId: string) => boolean;
  photoRequestFor: (profileId: string) => PhotoRequestItem | undefined;
  proposalFor: (profileId: string) => ProposalItem | undefined;

  refreshState: () => Promise<void>;
  signInWithPassword: (identifier: string, password: string) => Promise<void>;
  signUpWithPassword: (identifier: string, password: string, confirmPassword: string) => Promise<void>;
  sendOtp: (countryCode: string, localNumber: string) => Promise<{ e164: string; message: string; devPreviewCode?: string }>;
  verifyOtp: (e164: string, code: string) => Promise<void>;
  startGoogleSignIn: () => Promise<void>;
  forgotPassword: (email: string) => Promise<string>;
  generateSecurePassword: () => Promise<string>;
  completeMandatoryPasswordSetup: (password: string, confirmPassword: string) => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string, confirmPassword: string) => Promise<void>;
  signOut: () => Promise<void>;
  deleteAccount: () => Promise<void>;

  saveMyProfile: (payload: Record<string, unknown>) => Promise<void>;
  updateMyPhotosAndPrivacy: (photoGallery: string[], photoPrivacy: string) => Promise<void>;
  recordProfileView: (viewedUid: string) => Promise<void>;
  toggleShortlist: (targetUid: string) => Promise<void>;
  toggleBlockMember: (targetUid: string, block: boolean) => Promise<void>;
  onViewContactClicked: (profileId: string) => Promise<void>;
  sendProposal: (toUid: string, note: string) => Promise<void>;
  respondProposal: (proposalId: string, accept: boolean) => Promise<void>;
  requestMemberPhoto: (targetUid: string) => Promise<void>;
  respondToPhotoRequest: (requestId: string, status: "ACCEPTED" | "DECLINED" | "REVOKED") => Promise<void>;
  sendChatMessage: (otherUid: string, text: string) => Promise<void>;
  toggleWaliChaperone: (otherUid: string) => Promise<void>;
  uploadPrivateIdVerification: (payload: {
    docType: string;
    lastFourDigits: string;
    frontDoc?: ValidatedIdDocument | null;
    backDoc?: ValidatedIdDocument | null;
    guardianDoc?: ValidatedIdDocument | null;
    dpdpConsent: boolean;
    targetTier?: "BLUE" | "GREEN" | "GOLD";
    waliContactStatus?: string;
  }) => Promise<void>;
  submitReport: (reportedProfileId: string, reportedMemberName: string, reason: string, details: string) => Promise<void>;
  trackUnlimitedPlanVisit: () => Promise<void>;
  trackUnlimitedPlanInterest: (plan: MembershipPlan) => Promise<void>;
  selectMembershipPlan: (plan: MembershipPlan) => Promise<void>;
  submitSupportForm: (payload: { name: string; email: string; topic: string; message: string }) => Promise<string>;

  // AI Matchmaker state
  aiMessages: AssistantMessageItem[];
  aiDraft: string;
  setAiDraft: (v: string) => void;
  aiLoading: boolean;
  sendAiKeywords: (query: string) => Promise<void>;
  resetAiConversation: () => void;
  applyAiFiltersToDiscover: (filters: NonNullable<MatchmakerAiResponse["extractedFilters"]>) => void;

  // Admin actions
  reviewVerification: (id: string, decision: "APPROVED" | "REJECTED") => Promise<void>;
  fetchPrivateIdDoc: (docId: string) => Promise<{ fileName: string; mimeType: string; encodedDataUri: string }>;
  resolveReport: (id: string, status: "REVIEWED" | "DISMISSED") => Promise<void>;
  publishSuccessStory: (payload: {
    coupleNames: string;
    title: string;
    quote: string;
    story: string;
    city: string;
    country: string;
    marriedAt: string;
    featured: boolean;
  }) => Promise<void>;
  updateLeadFollowUp: (id: string, followUpStatus: string, followUpNotes: string) => Promise<void>;
  manageMemberAccount: (id: string, payload: { tier: string; membershipTier: string; active: boolean; stage?: string; notes?: string }) => Promise<void>;
}

const QabiltooContext = createContext<QabiltooContextValue | null>(null);

export function QabiltooProvider({ children }: { children: React.ReactNode }) {
  const { authReady, firebaseUser } = useFirebaseAuth();
  const [darkTheme, setDarkTheme] = useState<boolean>(() => {
    try {
      return localStorage.getItem("qabiltoo_theme") === "dark";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkTheme);
    try {
      localStorage.setItem("qabiltoo_theme", darkTheme ? "dark" : "light");
    } catch {
      // ignore storage failure
    }
  }, [darkTheme]);

  const toggleTheme = useCallback(() => setDarkTheme((d) => !d), []);

  // Session token kept in JS memory (never localStorage) alongside HttpOnly cookie
  const sessionTokenRef = useRef<string | null>(null);

  const apiFetch = useCallback(async <T = unknown>(url: string, init?: RequestInit): Promise<T> => {
    const headers = new Headers(init?.headers || {});
    if (!headers.has("Content-Type") && init?.body) {
      headers.set("Content-Type", "application/json");
    }
    headers.set("X-Requested-With", "QabiltooWeb");
    if (sessionTokenRef.current) {
      headers.set("Authorization", `Bearer ${sessionTokenRef.current}`);
    }
    const res = await fetch(url, { ...init, headers, credentials: "include" });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error((data as { error?: string }).error || `Request failed (${res.status})`);
    }
    return data as T;
  }, []);

  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [myProfile, setMyProfile] = useState<MemberProfile | null>(null);
  const [myPrivateContact, setMyPrivateContact] = useState<PrivateContactDoc | null>(null);
  const [profiles, setProfiles] = useState<MemberProfile[]>([]);
  const [sampleProfiles, setSampleProfiles] = useState<MemberProfile[]>([]);
  const [stories, setStories] = useState<SuccessStoryItem[]>([]);
  const [blockedList, setBlockedList] = useState<string[]>([]);
  const [shortlistedList, setShortlistedList] = useState<string[]>([]);
  const [unlockedContactList, setUnlockedContactList] = useState<string[]>([]);
  const [proposals, setProposals] = useState<ProposalItem[]>([]);
  const [photoRequests, setPhotoRequests] = useState<PhotoRequestItem[]>([]);
  const [mutualMatchList, setMutualMatchList] = useState<string[]>([]);
  const [messagesByOtherUid, setMessagesByOtherUid] = useState<Record<string, ChatMessage[]>>({});
  const [waliChaperoneByOtherUid, setWaliChaperoneByOtherUid] = useState<Record<string, boolean>>({});
  const [verificationQueue, setVerificationQueue] = useState<VerificationQueueItem[]>([]);
  const [moderationReports, setModerationReports] = useState<ModerationReportItem[]>([]);
  const [unlimitedLeads, setUnlimitedLeads] = useState<UnlimitedLeadItem[]>([]);
  const [profileViewers, setProfileViewers] = useState<ProfileViewItem[]>([]);
  const [crmRecords, setCrmRecords] = useState<MemberCrmRecord[]>([]);

  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<DiscoverFilter>("BEST_MATCHES");
  const [advancedFilters, setAdvancedFilters] = useState<AdvancedFilterState>(DEFAULT_ADVANCED_FILTERS);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);
  const [proposalCelebrationMemberName, setProposalCelebrationMemberName] = useState<string | null>(null);
  const [showUnlimitedUpgradeDialog, setShowUnlimitedUpgradeDialog] = useState(false);
  const [pendingUnlockProfileId, setPendingUnlockProfileId] = useState<string | null>(null);

  const [aiMessages, setAiMessages] = useState<AssistantMessageItem[]>([]);
  const [aiDraft, setAiDraft] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const lastAiQueryRef = useRef<string>("");

  const showStatusMessage = useCallback((msg: string) => setStatusBanner(msg), []);
  const clearStatusBanner = useCallback(() => setStatusBanner(null), []);
  const dismissProposalCelebration = useCallback(() => setProposalCelebrationMemberName(null), []);
  const dismissUnlimitedUpgradeDialog = useCallback(() => {
    setShowUnlimitedUpgradeDialog(false);
    setPendingUnlockProfileId(null);
  }, []);

  const loadPublicLanding = useCallback(async () => {
    try {
      const data = await apiFetch<{ sampleProfiles: MemberProfile[]; stories: SuccessStoryItem[] }>("/api/public/landing");
      setSampleProfiles(data.sampleProfiles || []);
      setStories(data.stories || []);
    } catch {
      // ignore transient public load errors
    }
  }, [apiFetch]);

  const refreshState = useCallback(async () => {
    try {
      const sess = await apiFetch<{ user: AuthUser | null }>("/api/auth/session");
      if (!sess.user) {
        setUser(null);
        setMyProfile(null);
        setMyPrivateContact(null);
        await loadPublicLanding();
        return;
      }
      const st = await apiFetch<{
        user: AuthUser;
        myProfile: MemberProfile | null;
        myPrivateContact: PrivateContactDoc | null;
        profiles: MemberProfile[];
        blockedProfileIds: string[];
        shortlistedIds: string[];
        unlockedContactIds: string[];
        proposals: ProposalItem[];
        photoRequests: PhotoRequestItem[];
        mutualMatchIds: string[];
        messagesByOtherUid: Record<string, ChatMessage[]>;
        waliChaperoneByOtherUid: Record<string, boolean>;
        verificationQueue: VerificationQueueItem[];
        moderationReports: ModerationReportItem[];
        stories: SuccessStoryItem[];
        unlimitedLeads: UnlimitedLeadItem[];
        profileViewers: ProfileViewItem[];
        crmRecords: MemberCrmRecord[];
      }>("/api/state");

      setUser(st.user);
      setMyProfile(st.myProfile);
      setMyPrivateContact(st.myPrivateContact);
      setProfiles(st.profiles || []);
      setBlockedList(st.blockedProfileIds || []);
      setShortlistedList(st.shortlistedIds || []);
      setUnlockedContactList(st.unlockedContactIds || []);
      setProposals(st.proposals || []);
      setPhotoRequests(st.photoRequests || []);
      setMutualMatchList(st.mutualMatchIds || []);
      setMessagesByOtherUid(st.messagesByOtherUid || {});
      setWaliChaperoneByOtherUid(st.waliChaperoneByOtherUid || {});
      setVerificationQueue(st.verificationQueue || []);
      setModerationReports(st.moderationReports || []);
      setStories(st.stories || []);
      setUnlimitedLeads(st.unlimitedLeads || []);
      setProfileViewers(st.profileViewers || []);
      setCrmRecords(st.crmRecords || []);
    } catch {
      await loadPublicLanding();
    } finally {
      setIsLoading(false);
    }
  }, [apiFetch, loadPublicLanding]);

  useEffect(() => {
    refreshState();
  }, [refreshState]);

  // Realtime SSE stream when signed in
  useEffect(() => {
    if (!user?.id) return;
    let es: EventSource | null = null;
    try {
      es = new EventSource("/api/events");
      const reload = () => {
        refreshState().catch(() => {});
      };
      es.addEventListener("proposal_updated", reload);
      es.addEventListener("photo_request_updated", reload);
      es.addEventListener("chat_message", reload);
      es.addEventListener("wali_toggled", reload);
    } catch {
      // ignore if SSE unavailable
    }
    return () => {
      es?.close();
    };
  }, [user?.id, refreshState]);

  const blockedProfileIds = useMemo(() => new Set(blockedList), [blockedList]);
  const shortlistedIds = useMemo(() => new Set(shortlistedList), [shortlistedList]);
  const unlockedContactIds = useMemo(() => new Set(unlockedContactList), [unlockedContactList]);
  const mutualMatchIds = useMemo(() => new Set(mutualMatchList), [mutualMatchList]);

  const isUnlimitedMember = useMemo(() => {
    if (myPrivateContact?.membershipStatus?.toUpperCase() === "ACTIVE") return true;
    const plan = myPrivateContact?.selectedPlan || "";
    if (plan && !plan.toLowerCase().includes("free")) return true;
    const tier = myProfile?.membershipTier || "";
    return Boolean(tier && !tier.toLowerCase().includes("free"));
  }, [myPrivateContact, myProfile]);

  const discoverProfiles = useMemo(() => {
    const myGender = myProfile?.gender;
    const requiredGender = myGender === "MALE" ? "FEMALE" : myGender === "FEMALE" ? "MALE" : null;
    return profiles.filter((p) => {
      if (p.id === user?.id || p.role === "admin" || !p.active) return false;
      if (blockedProfileIds.has(p.id)) return false;
      if (requiredGender && p.gender !== requiredGender) return false;
      return true;
    });
  }, [profiles, myProfile?.gender, user?.id, blockedProfileIds]);

  const pendingIncomingCount = useMemo(
    () => proposals.filter((p) => p.incoming && p.status === "PENDING").length,
    [proposals],
  );

  const pendingIncomingPhotoRequests = useMemo(
    () => photoRequests.filter((r) => r.targetUid === user?.id && r.status === "PENDING"),
    [photoRequests, user?.id],
  );

  const isPhotoUnlocked = useCallback(
    (profileId: string) => {
      if (profileId === user?.id || user?.isAdmin) return true;
      if (mutualMatchIds.has(profileId)) return true;
      const profile = profiles.find((p) => p.id === profileId) || sampleProfiles.find((p) => p.id === profileId);
      if (profile?.photoPrivacy === "all_verified" || profile?.photoPrivacy === "public") return true;
      return photoRequests.some(
        (r) =>
          ((r.requesterUid === user?.id && r.targetUid === profileId) ||
            (r.targetUid === user?.id && r.requesterUid === profileId)) &&
          r.status === "ACCEPTED",
      );
    },
    [user?.id, user?.isAdmin, mutualMatchIds, profiles, sampleProfiles, photoRequests],
  );

  const photoRequestFor = useCallback(
    (profileId: string) =>
      photoRequests.find((r) => r.requesterUid === user?.id && r.targetUid === profileId),
    [photoRequests, user?.id],
  );

  const proposalFor = useCallback(
    (profileId: string) => proposals.find((p) => p.profileId === profileId),
    [proposals],
  );

  const signInWithPassword = useCallback(
    async (identifier: string, password: string) => {
      const res = await apiFetch<{ sessionToken?: string }>("/api/auth/signin-password", {
        method: "POST",
        body: JSON.stringify({ identifier, password }),
      });
      if (res.sessionToken) sessionTokenRef.current = res.sessionToken;
      await refreshState();
    },
    [apiFetch, refreshState],
  );

  const signUpWithPassword = useCallback(
    async (identifier: string, password: string, confirmPassword: string) => {
      const res = await apiFetch<{ sessionToken?: string }>("/api/auth/signup-password", {
        method: "POST",
        body: JSON.stringify({ identifier, password, confirmPassword }),
      });
      if (res.sessionToken) sessionTokenRef.current = res.sessionToken;
      await refreshState();
    },
    [apiFetch, refreshState],
  );

  const sendOtp = useCallback(
    (countryCode: string, localNumber: string) =>
      apiFetch<{ e164: string; message: string; devPreviewCode?: string }>("/api/auth/otp/send", {
        method: "POST",
        body: JSON.stringify({ countryCode, localNumber }),
      }),
    [apiFetch],
  );

  const verifyOtp = useCallback(
    async (e164: string, code: string) => {
      const res = await apiFetch<{ sessionToken?: string }>("/api/auth/otp/verify", {
        method: "POST",
        body: JSON.stringify({ e164, code }),
      });
      if (res.sessionToken) sessionTokenRef.current = res.sessionToken;
      await refreshState();
    },
    [apiFetch, refreshState],
  );

  const startGoogleSignIn = useCallback(async () => {
    const fbCred = await signInWithFirebaseGoogle();
    const res = await apiFetch<{ sessionToken?: string }>("/api/auth/firebase-session", {
      method: "POST",
      body: JSON.stringify({ idToken: fbCred.idToken }),
    });
    if (res.sessionToken) sessionTokenRef.current = res.sessionToken;
    await refreshState();
    if (fbCred.email) {
      await syncSignedInMemberToFirestore({
        displayName: fbCred.displayName,
        contactEmail: fbCred.email,
      });
    }
  }, [apiFetch, refreshState]);

  const forgotPassword = useCallback(
    async (email: string) => {
      const res = await apiFetch<{ message: string }>("/api/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email }),
      });
      return res.message;
    },
    [apiFetch],
  );

  const generateSecurePassword = useCallback(async () => {
    const res = await apiFetch<{ password: string }>("/api/auth/generate-password");
    return res.password;
  }, [apiFetch]);

  const completeMandatoryPasswordSetup = useCallback(
    async (password: string, confirmPassword: string) => {
      await apiFetch("/api/auth/set-password", {
        method: "POST",
        body: JSON.stringify({ password, confirmPassword }),
      });
      await refreshState();
      setStatusBanner("Password saved! Welcome to Qabiltoo.");
    },
    [apiFetch, refreshState],
  );

  const changePassword = useCallback(
    async (currentPassword: string, newPassword: string, confirmPassword: string) => {
      await apiFetch("/api/auth/change-password", {
        method: "POST",
        body: JSON.stringify({ currentPassword, newPassword, confirmPassword }),
      });
      await refreshState();
      setStatusBanner("Password updated successfully.");
    },
    [apiFetch, refreshState],
  );

  const signOut = useCallback(async () => {
    await apiFetch("/api/auth/signout", { method: "POST" });
    await signOutFirebase().catch(() => {});
    sessionTokenRef.current = null;
    setUser(null);
    setMyProfile(null);
    setMyPrivateContact(null);
    setAiMessages([]);
    await loadPublicLanding();
  }, [apiFetch, loadPublicLanding]);

  const deleteAccount = useCallback(async () => {
    await apiFetch("/api/auth/delete-account", { method: "DELETE" });
    await signOutFirebase().catch(() => {});
    sessionTokenRef.current = null;
    setUser(null);
    setMyProfile(null);
    await loadPublicLanding();
    setStatusBanner("Your Qabiltoo profile and private data have been deleted.");
  }, [apiFetch, loadPublicLanding]);

  const saveMyProfile = useCallback(
    async (payload: Record<string, unknown>) => {
      await apiFetch("/api/profile", { method: "POST", body: JSON.stringify(payload) });
      if (authReady && firebaseUser?.uid && firebaseUser.emailVerified) {
        await syncSignedInMemberToFirestore({
          displayName: typeof payload.fullName === "string" ? payload.fullName.split(" ")[0] : undefined,
          age: typeof payload.age === "number" ? payload.age : undefined,
          gender: typeof payload.gender === "string" ? payload.gender : undefined,
          city: typeof payload.city === "string" ? payload.city : undefined,
          state: typeof payload.state === "string" ? payload.state : undefined,
          country: typeof payload.country === "string" ? payload.country : undefined,
          sect: typeof payload.sect === "string" ? payload.sect : undefined,
          maslak: typeof payload.maslak === "string" ? payload.maslak : undefined,
          religiousLevel: typeof payload.religiousLevel === "string" ? payload.religiousLevel : undefined,
          maritalStatus: typeof payload.maritalStatus === "string" ? payload.maritalStatus : undefined,
          motherTongue: typeof payload.motherTongue === "string" ? payload.motherTongue : undefined,
          profession: typeof payload.profession === "string" ? payload.profession : undefined,
          education: typeof payload.education === "string" ? payload.education : undefined,
          bio: typeof payload.bio === "string" ? payload.bio : undefined,
          photoPrivacy: typeof payload.photoPrivacy === "string" ? payload.photoPrivacy : undefined,
          contactEmail: typeof payload.contactEmail === "string" ? payload.contactEmail : firebaseUser.email || undefined,
          contactPhone: typeof payload.contactPhone === "string" ? payload.contactPhone : undefined,
          waliName: typeof payload.waliName === "string" ? payload.waliName : undefined,
          waliPhone: typeof payload.waliPhone === "string" ? payload.waliPhone : undefined,
          waliRelation: typeof payload.waliRelation === "string" ? payload.waliRelation : undefined,
          includeWaliFromStart:
            typeof payload.includeWaliFromStart === "boolean" ? payload.includeWaliFromStart : undefined,
        });
      }
      await refreshState();
      setStatusBanner("Profile saved successfully.");
    },
    [apiFetch, authReady, firebaseUser, refreshState],
  );

  const updateMyPhotosAndPrivacy = useCallback(
    async (photoGallery: string[], photoPrivacy: string) => {
      await apiFetch("/api/profile/photos", {
        method: "PATCH",
        body: JSON.stringify({ photoGallery, photoPrivacy }),
      });
      await refreshState();
      setStatusBanner("Photo gallery & privacy settings saved.");
    },
    [apiFetch, refreshState],
  );

  const recordProfileView = useCallback(
    async (viewedUid: string) => {
      if (!user) return;
      await apiFetch("/api/profile/view", {
        method: "POST",
        body: JSON.stringify({ viewedUid }),
      }).catch(() => {});
    },
    [apiFetch, user],
  );

  const toggleShortlist = useCallback(
    async (targetUid: string) => {
      const res = await apiFetch<{ shortlisted: boolean }>("/api/shortlist", {
        method: "POST",
        body: JSON.stringify({ targetUid }),
      });
      await refreshState();
      setStatusBanner(res.shortlisted ? "Added to your Shortlist." : "Removed from Shortlist.");
    },
    [apiFetch, refreshState],
  );

  const toggleBlockMember = useCallback(
    async (targetUid: string, block: boolean) => {
      await apiFetch("/api/block", { method: "POST", body: JSON.stringify({ targetUid, block }) });
      await refreshState();
      setStatusBanner(block ? "Member hidden & blocked." : "Member unblocked.");
    },
    [apiFetch, refreshState],
  );

  const onViewContactClicked = useCallback(
    async (profileId: string) => {
      const res = await apiFetch<{ requiresUpgrade: boolean }>("/api/unlock-contact", {
        method: "POST",
        body: JSON.stringify({ targetUid: profileId }),
      });
      if (res.requiresUpgrade) {
        setPendingUnlockProfileId(profileId);
        setShowUnlimitedUpgradeDialog(true);
        await apiFetch("/api/leads", { method: "POST", body: JSON.stringify({ stage: "VISITOR" }) }).catch(() => {});
        return;
      }
      await refreshState();
      setStatusBanner("Contact details unlocked.");
    },
    [apiFetch, refreshState],
  );

  const sendProposal = useCallback(
    async (toUid: string, note: string) => {
      const res = await apiFetch<{ toName: string }>("/api/proposals", {
        method: "POST",
        body: JSON.stringify({ toUid, note }),
      });
      await refreshState();
      setProposalCelebrationMemberName(res.toName || "this member");
    },
    [apiFetch, refreshState],
  );

  const respondProposal = useCallback(
    async (proposalId: string, accept: boolean) => {
      await apiFetch(`/api/proposals/${proposalId}/respond`, {
        method: "POST",
        body: JSON.stringify({ accept }),
      });
      await refreshState();
      setStatusBanner(accept ? "Mutual Match! You can now chat & view unlocked portraits." : "Proposal politely declined.");
    },
    [apiFetch, refreshState],
  );

  const requestMemberPhoto = useCallback(
    async (targetUid: string) => {
      await apiFetch("/api/photo-requests", {
        method: "POST",
        body: JSON.stringify({ targetUid }),
      });
      await refreshState();
      setStatusBanner("Photo access request sent respectfully.");
    },
    [apiFetch, refreshState],
  );

  const respondToPhotoRequest = useCallback(
    async (requestId: string, status: "ACCEPTED" | "DECLINED" | "REVOKED") => {
      await apiFetch(`/api/photo-requests/${requestId}/respond`, {
        method: "POST",
        body: JSON.stringify({ status }),
      });
      await refreshState();
      setStatusBanner(
        status === "ACCEPTED"
          ? "Photo access granted."
          : status === "REVOKED"
            ? "Photo access revoked."
            : "Photo request declined.",
      );
    },
    [apiFetch, refreshState],
  );

  const sendChatMessage = useCallback(
    async (otherUid: string, text: string) => {
      await apiFetch(`/api/chat/${otherUid}/send`, {
        method: "POST",
        body: JSON.stringify({ text }),
      });
      await refreshState();
    },
    [apiFetch, refreshState],
  );

  const toggleWaliChaperone = useCallback(
    async (otherUid: string) => {
      const res = await apiFetch<{ waliChaperoneEnabled: boolean }>(`/api/chat/${otherUid}/wali`, {
        method: "POST",
      });
      await refreshState();
      setStatusBanner(
        res.waliChaperoneEnabled
          ? "Guardian-Aware Mode enabled — Wali included in transcript."
          : "Guardian-Aware Mode paused.",
      );
    },
    [apiFetch, refreshState],
  );

  const uploadPrivateIdVerification = useCallback(
    async (payload: {
      docType: string;
      lastFourDigits: string;
      frontDoc?: ValidatedIdDocument | null;
      backDoc?: ValidatedIdDocument | null;
      guardianDoc?: ValidatedIdDocument | null;
      dpdpConsent: boolean;
      targetTier?: "BLUE" | "GREEN" | "GOLD";
      waliContactStatus?: string;
    }) => {
      await apiFetch("/api/verifications", { method: "POST", body: JSON.stringify(payload) });
      await refreshState();
      setStatusBanner("Verification request submitted for human review within 24 hours.");
    },
    [apiFetch, refreshState],
  );

  const submitReport = useCallback(
    async (reportedProfileId: string, reportedMemberName: string, reason: string, details: string) => {
      await apiFetch("/api/reports", {
        method: "POST",
        body: JSON.stringify({ reportedProfileId, reportedMemberName, reason, details }),
      });
      await refreshState();
      setStatusBanner("Report submitted. Our Trust & Safety team will review within 24 hours.");
    },
    [apiFetch, refreshState],
  );

  const trackUnlimitedPlanVisit = useCallback(async () => {
    if (!user) return;
    await apiFetch("/api/leads", { method: "POST", body: JSON.stringify({ stage: "VISITOR" }) }).catch(() => {});
  }, [apiFetch, user]);

  const trackUnlimitedPlanInterest = useCallback(
    async (plan: MembershipPlan) => {
      if (!user) return;
      await apiFetch("/api/leads", {
        method: "POST",
        body: JSON.stringify({
          stage: "INTERESTED",
          planId: plan.id,
          planName: plan.name,
          planPriceInr: plan.priceInr,
          membershipValidity: plan.duration,
        }),
      }).catch(() => {});
    },
    [apiFetch, user],
  );

  const selectMembershipPlan = useCallback(
    async (plan: MembershipPlan) => {
      await apiFetch("/api/leads", {
        method: "POST",
        body: JSON.stringify({
          stage: "PURCHASED",
          planId: plan.id,
          planName: plan.name,
          planPriceInr: plan.priceInr,
          membershipValidity: plan.duration,
        }),
      });
      setShowUnlimitedUpgradeDialog(false);
      setPendingUnlockProfileId(null);
      await refreshState();
      setStatusBanner(`${plan.name} activated! Unlimited features & contact unlocks are now live.`);
    },
    [apiFetch, refreshState],
  );

  const submitSupportForm = useCallback(
    async (payload: { name: string; email: string; topic: string; message: string }) => {
      const res = await apiFetch<{ message: string }>("/api/support", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      return res.message;
    },
    [apiFetch],
  );

  const sendAiKeywords = useCallback(
    async (query: string) => {
      const trimmed = query.trim();
      if (!trimmed) return;
      lastAiQueryRef.current = trimmed;
      const userMsg: AssistantMessageItem = { id: `u_${Date.now()}`, fromUser: true, text: trimmed };
      const historyPayload = aiMessages.slice(-6).map((m) => ({ fromUser: m.fromUser, text: m.text }));
      setAiMessages((prev) => [...prev, userMsg]);
      setAiDraft("");
      setAiLoading(true);
      try {
        const res = await apiFetch<MatchmakerAiResponse>("/api/ai/matchmaker", {
          method: "POST",
          body: JSON.stringify({ query: trimmed, history: historyPayload }),
        });
        setAiMessages((prev) => [
          ...prev,
          { id: `ai_${Date.now()}`, fromUser: false, text: res.reply, response: res },
        ]);
      } catch (err) {
        const errMsg = err instanceof Error ? err.message : "Could not reach Qabiltoo Matchmaker AI.";
        setAiMessages((prev) => [
          ...prev,
          { id: `err_${Date.now()}`, fromUser: false, text: errMsg, error: errMsg },
        ]);
      } finally {
        setAiLoading(false);
      }
    },
    [aiMessages, apiFetch],
  );

  const resetAiConversation = useCallback(() => {
    setAiMessages([]);
    setAiDraft("");
  }, []);

  const applyAiFiltersToDiscover = useCallback(
    (f: NonNullable<MatchmakerAiResponse["extractedFilters"]>) => {
      setAdvancedFilters({
        gender: f.gender === "FEMALE" || f.gender === "MALE" ? f.gender : "all",
        ageMin: f.ageMin || 18,
        ageMax: f.ageMax || 75,
        country: f.country || "all",
        state: f.state || "all",
        city: f.city || "all",
        sect: f.sect || "all",
        maslak: f.maslak || "all",
        religiousLevel: "all",
        maritalStatus: f.maritalStatus || "all",
        verificationTier:
          f.verificationTier === "GOLD" || f.verificationTier === "GREEN" || f.verificationTier === "BLUE"
            ? f.verificationTier
            : "all",
        relocateOnly: Boolean(f.relocateOnly),
      });
      setStatusBanner("AI Matchmaker filters applied to Discover.");
    },
    [],
  );

  const reviewVerification = useCallback(
    async (id: string, decision: "APPROVED" | "REJECTED") => {
      await apiFetch(`/api/admin/verifications/${id}/review`, {
        method: "POST",
        body: JSON.stringify({ decision }),
      });
      await refreshState();
      setStatusBanner(`Verification ${decision.toLowerCase()}.`);
    },
    [apiFetch, refreshState],
  );

  const fetchPrivateIdDoc = useCallback(
    async (docId: string) => {
      const res = await apiFetch<{ doc: { fileName: string; mimeType: string; encodedDataUri: string } }>(
        `/api/admin/id-doc/${docId}`,
      );
      return res.doc;
    },
    [apiFetch],
  );

  const resolveReport = useCallback(
    async (id: string, status: "REVIEWED" | "DISMISSED") => {
      await apiFetch(`/api/admin/reports/${id}/resolve`, {
        method: "POST",
        body: JSON.stringify({ status }),
      });
      await refreshState();
      setStatusBanner(`Report marked ${status.toLowerCase()}.`);
    },
    [apiFetch, refreshState],
  );

  const publishSuccessStory = useCallback(
    async (payload: {
      coupleNames: string;
      title: string;
      quote: string;
      story: string;
      city: string;
      country: string;
      marriedAt: string;
      featured: boolean;
    }) => {
      await apiFetch("/api/admin/stories", { method: "POST", body: JSON.stringify(payload) });
      await refreshState();
      setStatusBanner("Blessed Union story published!");
    },
    [apiFetch, refreshState],
  );

  const updateLeadFollowUp = useCallback(
    async (id: string, followUpStatus: string, followUpNotes: string) => {
      await apiFetch(`/api/admin/leads/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ followUpStatus, followUpNotes }),
      });
      await refreshState();
      setStatusBanner("Lead follow-up updated.");
    },
    [apiFetch, refreshState],
  );

  const manageMemberAccount = useCallback(
    async (id: string, payload: { tier: string; membershipTier: string; active: boolean; stage?: string; notes?: string }) => {
      await apiFetch(`/api/admin/members/${id}/manage`, {
        method: "POST",
        body: JSON.stringify(payload),
      });
      await refreshState();
      setStatusBanner("Member CRM & verification settings updated.");
    },
    [apiFetch, refreshState],
  );

  const resetAllFilters = useCallback(() => {
    setSearchQuery("");
    setActiveFilter("BEST_MATCHES");
    setAdvancedFilters(DEFAULT_ADVANCED_FILTERS);
  }, []);

  const value: QabiltooContextValue = {
    darkTheme,
    toggleTheme,
    isLoading,
    user,
    myProfile,
    myPrivateContact,
    profiles,
    discoverProfiles,
    sampleProfiles,
    stories,
    blockedProfileIds,
    shortlistedIds,
    unlockedContactIds,
    proposals,
    photoRequests,
    mutualMatchIds,
    messagesByOtherUid,
    waliChaperoneByOtherUid,
    verificationQueue,
    moderationReports,
    unlimitedLeads,
    profileViewers,
    crmRecords,
    isUnlimitedMember,
    pendingIncomingCount,
    pendingIncomingPhotoRequests,
    searchQuery,
    setSearchQuery,
    activeFilter,
    setActiveFilter,
    advancedFilters,
    setAdvancedFilters,
    resetAllFilters,
    statusBanner,
    showStatusMessage,
    clearStatusBanner,
    proposalCelebrationMemberName,
    dismissProposalCelebration,
    showUnlimitedUpgradeDialog,
    pendingUnlockProfileId,
    dismissUnlimitedUpgradeDialog,
    isPhotoUnlocked,
    photoRequestFor,
    proposalFor,
    refreshState,
    signInWithPassword,
    signUpWithPassword,
    sendOtp,
    verifyOtp,
    startGoogleSignIn,
    forgotPassword,
    generateSecurePassword,
    completeMandatoryPasswordSetup,
    changePassword,
    signOut,
    deleteAccount,
    saveMyProfile,
    updateMyPhotosAndPrivacy,
    recordProfileView,
    toggleShortlist,
    toggleBlockMember,
    onViewContactClicked,
    sendProposal,
    respondProposal,
    requestMemberPhoto,
    respondToPhotoRequest,
    sendChatMessage,
    toggleWaliChaperone,
    uploadPrivateIdVerification,
    submitReport,
    trackUnlimitedPlanVisit,
    trackUnlimitedPlanInterest,
    selectMembershipPlan,
    submitSupportForm,
    aiMessages,
    aiDraft,
    setAiDraft,
    aiLoading,
    sendAiKeywords,
    resetAiConversation,
    applyAiFiltersToDiscover,
    reviewVerification,
    fetchPrivateIdDoc,
    resolveReport,
    publishSuccessStory,
    updateLeadFollowUp,
    manageMemberAccount,
  };

  return <QabiltooContext.Provider value={value}>{children}</QabiltooContext.Provider>;
}

export function useQabiltoo() {
  const ctx = useContext(QabiltooContext);
  if (!ctx) throw new Error("useQabiltoo must be used inside QabiltooProvider");
  return ctx;
}
