import { initializeApp } from "firebase/app";
import { getAnalytics, isSupported as isAnalyticsSupported, type Analytics } from "firebase/analytics";
import { GoogleAuthProvider, getAuth, signInWithPopup, signOut as firebaseSignOut } from "firebase/auth";
import {
  collection,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import firebaseConfig from "../firebase-applet-config.json";

export enum OperationType {
  CREATE = "create",
  UPDATE = "update",
  DELETE = "delete",
  LIST = "list",
  GET = "get",
  WRITE = "write",
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export const firebaseApp = initializeApp(firebaseConfig);
export const db = firebaseConfig.firestoreDatabaseId
  ? getFirestore(firebaseApp, firebaseConfig.firestoreDatabaseId)
  : getFirestore(firebaseApp);
export const auth = getAuth(firebaseApp);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

export let analytics: Analytics | null = null;
if (typeof window !== "undefined" && firebaseConfig.measurementId) {
  void isAnalyticsSupported()
    .then((supported) => {
      if (supported) {
        analytics = getAnalytics(firebaseApp);
      }
    })
    .catch(() => {
      analytics = null;
    });
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error("Firestore Error: ", JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, "test", "connection"));
  } catch (error) {
    if (error instanceof Error && error.message.includes("the client is offline")) {
      console.error("Please check your Firebase configuration.");
    }
  }
}

void testConnection();

export async function signInWithFirebaseGoogle(): Promise<{
  idToken: string;
  uid: string;
  email: string;
  displayName: string;
}> {
  const cred = await signInWithPopup(auth, googleProvider);
  const idToken = await cred.user.getIdToken();
  return {
    idToken,
    uid: cred.user.uid,
    email: cred.user.email || "",
    displayName: cred.user.displayName || "Member",
  };
}

export async function signOutFirebase(): Promise<void> {
  if (auth.currentUser) {
    await firebaseSignOut(auth);
  }
}

export interface ProfileMirrorInput {
  displayName?: string;
  age?: number;
  gender?: string;
  city?: string;
  state?: string;
  country?: string;
  sect?: string;
  maslak?: string;
  religiousLevel?: string;
  maritalStatus?: string;
  motherTongue?: string;
  profession?: string;
  education?: string;
  bio?: string;
  photoPrivacy?: string;
  active?: boolean;
  contactEmail?: string;
  contactPhone?: string;
  waliName?: string;
  waliPhone?: string;
  waliRelation?: string;
  includeWaliFromStart?: boolean;
  selectedPlan?: string;
}

export async function syncSignedInMemberToFirestore(input: ProfileMirrorInput): Promise<void> {
  const current = auth.currentUser;
  if (!current || !current.uid || !current.emailVerified) return;

  const uid = current.uid;
  const userPath = `users/${uid}`;
  const displayName = (input.displayName || current.displayName || "Member").trim().slice(0, 80) || "Member";

  try {
    const userRef = doc(db, "users", uid);
    const userSnap = await getDoc(userRef);
    if (!userSnap.exists()) {
      await setDoc(userRef, {
        uid,
        role: "member",
        displayName,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(userRef, {
        displayName,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }

  const email = (input.contactEmail || current.email || "").trim().slice(0, 160);
  if (email.length >= 3) {
    const contactPath = `users/${uid}/private/contact`;
    try {
      const contactRef = doc(db, "users", uid, "private", "contact");
      const contactSnap = await getDoc(contactRef);
      const baseContact = {
        email,
        phone: (input.contactPhone || "").trim().slice(0, 32),
        waliName: (input.waliName || "").trim().slice(0, 80),
        waliPhone: (input.waliPhone || "").trim().slice(0, 32),
        waliRelation: (input.waliRelation || "").trim().slice(0, 40),
        includeWaliFromStart: Boolean(input.includeWaliFromStart),
        selectedPlan: (input.selectedPlan || "Free").trim().slice(0, 64),
        updatedAt: serverTimestamp(),
      };
      if (!contactSnap.exists()) {
        await setDoc(contactRef, {
          userId: uid,
          ...baseContact,
          membershipStatus: "FREE",
          createdAt: serverTimestamp(),
        });
      } else {
        await updateDoc(contactRef, baseContact);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, contactPath);
    }
  }

  if (input.city && input.country && (input.gender === "MALE" || input.gender === "FEMALE")) {
    const profilePath = `profiles/${uid}`;
    const safeAge = Math.min(90, Math.max(18, Math.round(Number(input.age) || 26)));
    const safePrivacy =
      input.photoPrivacy === "mutual_only" || input.photoPrivacy === "all_verified" ? input.photoPrivacy : "private";
    try {
      const profileRef = doc(db, "profiles", uid);
      const profileSnap = await getDoc(profileRef);
      const profileUpdate = {
        displayName,
        age: safeAge,
        gender: input.gender,
        city: input.city.trim().slice(0, 80) || "Mumbai",
        state: (input.state || "").trim().slice(0, 80),
        country: input.country.trim().slice(0, 80) || "India",
        sect: (input.sect || "Sunni").trim().slice(0, 40),
        maslak: (input.maslak || "").trim().slice(0, 40),
        religiousLevel: (input.religiousLevel || "").trim().slice(0, 40),
        maritalStatus: (input.maritalStatus || "").trim().slice(0, 40),
        motherTongue: (input.motherTongue || "").trim().slice(0, 40),
        profession: (input.profession || "").trim().slice(0, 80),
        education: (input.education || "").trim().slice(0, 60),
        bio: (input.bio || "").trim().slice(0, 1000),
        photoPrivacy: safePrivacy,
        active: input.active ?? true,
        updatedAt: serverTimestamp(),
      };
      if (!profileSnap.exists()) {
        await setDoc(profileRef, {
          ownerId: uid,
          ...profileUpdate,
          membershipTier: "Free",
          createdAt: serverTimestamp(),
        });
      } else {
        await updateDoc(profileRef, profileUpdate);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, profilePath);
    }
  }
}

export async function loadMyGuardianNotes(): Promise<Array<{ id: string; title: string; body: string }>> {
  const uid = auth.currentUser?.uid;
  if (!uid || !auth.currentUser?.emailVerified) return [];
  const notesPath = `users/${uid}/notes`;
  try {
    const q = query(collection(db, notesPath), where("ownerId", "==", uid), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        title: typeof data.title === "string" ? data.title : "",
        body: typeof data.body === "string" ? data.body : "",
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, notesPath);
  }
}
