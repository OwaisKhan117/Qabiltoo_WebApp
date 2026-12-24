import type { MembershipSection, VerificationTier } from "../types/qabiltoo";

export const GUIDANCE_PHONE_DISPLAY = "+91 63981 99363";
export const GUIDANCE_PHONE_E164 = "+916398199363";

export const PROFILE_PHOTO_URLS: Record<string, string> = {
  profile_f1: "/assets/qabiltoo/profile_f1.webp",
  profile_f2: "/assets/qabiltoo/profile_f2.webp",
  profile_f3: "/assets/qabiltoo/profile_f3.webp",
  profile_f4: "/assets/qabiltoo/profile_f4.webp",
  profile_f5: "/assets/qabiltoo/profile_f5.webp",
  profile_f6: "/assets/qabiltoo/profile_f6.webp",
  profile_f7: "/assets/qabiltoo/profile_f7.webp",
  profile_f8: "/assets/qabiltoo/profile_f8.webp",
  profile_f9: "/assets/qabiltoo/profile_f9.webp",
  profile_f10: "/assets/qabiltoo/profile_f10.webp",
  profile_m1: "/assets/qabiltoo/profile_m1.webp",
  profile_m2: "/assets/qabiltoo/profile_m2.webp",
  profile_m3: "/assets/qabiltoo/profile_m3.webp",
  profile_m4: "/assets/qabiltoo/profile_m4.webp",
  profile_m5: "/assets/qabiltoo/profile_m5.webp",
  profile_m6: "/assets/qabiltoo/profile_m6.webp",
  profile_m7: "/assets/qabiltoo/profile_m7.webp",
  profile_m8: "/assets/qabiltoo/profile_m8.webp",
  profile_m9: "/assets/qabiltoo/profile_m9.webp",
  profile_m10: "/assets/qabiltoo/profile_m10.webp",
};

export const STORY_IMAGE_URLS: Record<string, string> = {
  story_mariam_junaid: "/assets/qabiltoo/success_couple_1.webp",
  story_sara_imran: "/assets/qabiltoo/success_couple_2.webp",
  story_zara_fahad: "/assets/qabiltoo/success_couple_3.webp",
  story_aisha_rehan: "/assets/qabiltoo/success_couple_4.webp",
  story_nikhat_adnan: "/assets/qabiltoo/success_couple_5.webp",
};

export const HERO_CONTENT = {
  arabic: "نكاح",
  eyebrow: "Assalamu Alaikum — Welcome to Qabiltoo",
  titlePrefix: "Begin Your Journey to a ",
  titleAccent: "Blessed Nikah",
  subtitle:
    "A privacy-first, guardian-approved matrimony where every introduction is halal, every profile verified — and your family involved from the very first Salaam.",
  trustPoints: ["ID-verified profiles", "Guardian-friendly", "Photos blurred until matched"],
  verseArabic:
    "وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا لِّتَسْكُنُوا إِلَيْهَا وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً",
  verseTranslation:
    '"And of His signs is that He created for you spouses from among yourselves, that you may find tranquility in them; and He placed between you affection and mercy."',
  verseReference: "Surah Ar-Rum · 30:21",
  stats: [
    { value: "50,000+", label: "Verified Profiles" },
    { value: "12,400+", label: "Matches This Year" },
    { value: "28", label: "Countries" },
    { value: "96%", label: "Family Approved" },
  ],
  activityTemplates: [
    "Ahmed from Dubai just joined Qabiltoo",
    "Fatima from Hyderabad created her profile",
    "3 new proposals sent in the last hour",
    "Zaid & Ayesha accepted each other — MashaAllah",
    "Mariam from London is now verified",
    "A proposal was just sent to a bride in Mumbai",
    "2 families in Delhi started matchmaking today",
    "Bilal from Lucknow just joined",
  ],
};

export const TRUST_PROMISES = [
  {
    title: "Verified Profiles",
    description: "Every member passes manual ID review before appearing in search.",
  },
  {
    title: "Privacy Protected",
    description: "Photos blurred, names masked, data never sold — dignity safeguarded.",
  },
  {
    title: "Guardian Approved",
    description: "Wali-friendly tools keep families involved from first Salaam to nikah.",
  },
  {
    title: "Halal Matchmaking",
    description: "Purposeful introductions with sincere intent for nikah — never casual.",
  },
];

export const VERIFICATION_TIER_INFO: Record<
  VerificationTier,
  { label: string; subtitle: string; requirements: string[]; howToEarn: string }
> = {
  BLUE: {
    label: "ID Verified",
    subtitle: "Government ID checked by our review team. Identity confirmed.",
    requirements: [
      "Government-issued photo ID (Aadhaar, passport or licence)",
      "Name and date of birth match your profile",
      "Document reviewed by a human moderator",
    ],
    howToEarn:
      "Upload any accepted ID document from your profile settings. Most reviews complete within 24 hours.",
  },
  GREEN: {
    label: "Verified & Active",
    subtitle: "ID verified + activity reviewed. A reliable, engaged member.",
    requirements: [
      "Everything in ID Verified",
      "Profile completeness above 80%",
      "Recent, respectful activity reviewed by our team",
      "No open reports against the profile",
    ],
    howToEarn:
      "Stay sincerely active — complete your profile, respond to proposals with dignity, and keep your record clean.",
  },
  GOLD: {
    label: "Elite Verified",
    subtitle: "Highest trust: ID + documents + references fully vetted.",
    requirements: [
      "Everything in Verified & Active",
      "Education or employment documents submitted",
      "Character references from family or community",
      "Guardian (wali) details confirmed",
    ],
    howToEarn:
      "Request Elite Verification from your profile. Our team confirms your references and documents.",
  },
};

export const APPROACH_SECTIONS = [
  {
    id: "halal",
    arabic: "بِسْمِ اللَّهِ",
    eyebrow: "01 · Niyyah & Purpose",
    title: "Halal Matchmaking Without Casual Swiping",
    intro:
      "Every introduction on Qabiltoo begins with clear nikah intent, respectful biodata, and zero superficial swipe mechanics.",
    pillars: [
      {
        title: "No endless swipes or games",
        body: "Profiles are presented with full context — faith, family, education, and values — so families evaluate compatibility thoughtfully.",
      },
      {
        title: "Considered proposals only",
        body: "Proposals include a sincere note reviewed by the member and their family before chat ever opens.",
      },
    ],
  },
  {
    id: "privacy",
    arabic: "حَيَاء",
    eyebrow: "02 · Modesty & Haya",
    title: "Privacy-First Photos & Masked Identities",
    intro:
      "Your dignity is never exposed to unverified strangers. Photos remain frosted by default until mutual acceptance or approved request.",
    pillars: [
      {
        title: "Blurred until approved",
        body: "Choose Locked (blurred until you approve a photo request) or Logged-in Opposite Gender visibility.",
      },
      {
        title: "Masked full names & private contacts",
        body: "Cards display initials-masked names (e.g. 'Ayesha S.') while phone numbers stay protected in private settings.",
      },
    ],
  },
  {
    id: "family",
    arabic: "وَلِي",
    eyebrow: "03 · Family & Wali",
    title: "Wali-Inclusive From the Very First Salaam",
    intro:
      "Nikah joins two families. Parents, siblings, and guardians can manage profiles or join conversations transparently.",
    pillars: [
      {
        title: "Family-managed profiles",
        body: "Clearly labeled when managed by Parent, Guardian (Wali), or Sibling/Relative.",
      },
      {
        title: "Guardian-Aware Chat Mode",
        body: "A single toggle keeps chat transcripts transparent for your wali's guidance.",
      },
    ],
  },
  {
    id: "adab",
    arabic: "أَدَب",
    eyebrow: "04 · Community Safety",
    title: "Guided by Adab, Protected by Human Review",
    intro:
      "Our moderation team reviews ID documents and safety reports within 24 hours.",
    pillars: [
      {
        title: "Gentle reminders, firm boundaries",
        body: "A disrespectful message earns an adab reminder; fraud, harassment, or fake accounts are removed permanently.",
      },
      {
        title: "Reports handled within 24 hours",
        body: "Every report is read by a human moderator with sisters' safety prioritized first.",
      },
    ],
  },
];

export const TRUST_SCORE_EXAMPLES = [
  { value: 45, label: "Getting started", note: "Profile created, exploring the platform" },
  { value: 78, label: "Growing trust", note: "ID verified, profile nearly complete" },
  { value: 96, label: "Fully trusted", note: "Elite Verified tier — everything vetted and confirmed" },
];

export const TRUST_SCORE_FACTORS = [
  { title: "ID verification", detail: "Verifying your identity adds the largest single boost to your score." },
  {
    title: "Profile completeness",
    detail: "Faith, family background and partner preferences — every completed section counts.",
  },
  { title: "Profile photo", detail: "A modest, respectful photo (blurred publicly anyway) signals sincerity." },
  { title: "Wali / guardian details", detail: "Including your wali's contact shows family-first intentions." },
  { title: "Consistent activity", detail: "Regular, respectful participation is reviewed and rewarded." },
];

export const ETIQUETTE_GUIDELINES = [
  {
    title: "Begin with intention (niyyah)",
    body: "Sit with your intention before sending a proposal — seek a companion for the sake of Allah, not validation.",
  },
  {
    title: "Involve your family early",
    body: "Share your search with your parents or wali from the start — their wisdom protects you.",
  },
  {
    title: "Communicate with dignity",
    body: "Speak as you would in front of your elders. Keep conversations purposeful, modest, and kind.",
  },
  {
    title: "Be honest in your profile",
    body: "Accuracy in age, marital history, deen practice, and family expectations builds lasting barakah.",
  },
];

const platinumFeatures = (contacts: number) => [
  "Chat with Unlimited Members",
  `Unlock ${contacts} Contact Details`,
  "Hide Unwanted Profiles",
  "Standard Search Filters",
];

const diamondFeatures = (contacts: number) => [
  "Chat with Unlimited Members",
  `Unlock ${contacts} Contact Details`,
  "Hide Unwanted Profiles",
  "All Advanced Search Filters",
  "See Who Viewed Your Profile",
  "Priority Placement in Search Results",
  "Profile Highlight Badge",
];

const assistedFeatures = (contacts: number) => [
  ...diamondFeatures(contacts),
  "Dedicated Relationship Manager",
  "Weekly Hand-Picked Match Suggestions",
  "Family Coordination and Call Support",
];

const unlimitedFeatures = [
  "Chat with Unlimited Members",
  "Unlock 200 Contact Details",
  "Hide Unwanted Profiles",
  "All Advanced Search Filters",
  "See Who Viewed Your Profile",
  "Top Priority Profile Visibility",
  "Verified Profile Badge",
  "3 Months Assisted Service Free (Relationship Manager, Weekly Matches, Family Coordination)",
];

export const MEMBERSHIP_SECTIONS: MembershipSection[] = [
  {
    id: "3-months",
    title: "3 Months",
    caption: "A focused season of searching — ideal for getting started.",
    plans: [
      {
        id: "silver-3m",
        tier: "Silver",
        name: "Platinum Plan (3 Months)",
        shortName: "Platinum",
        duration: "3 Months",
        durationMonths: 3,
        priceInr: 1299,
        contactUnlocks: 30,
        tagline: "The essentials for a sincere, modest search.",
        features: platinumFeatures(30),
      },
      {
        id: "gold-3m",
        tier: "Gold",
        name: "Diamond Plan (3 Months)",
        shortName: "Diamond",
        duration: "3 Months",
        durationMonths: 3,
        priceInr: 2499,
        contactUnlocks: 50,
        tagline: "Our most-loved path — full filters and full visibility.",
        features: diamondFeatures(50),
        popular: true,
      },
      {
        id: "assisted-3m",
        tier: "Assisted",
        name: "Assisted Plan (3 Months)",
        shortName: "Assisted",
        duration: "3 Months",
        durationMonths: 3,
        priceInr: 6999,
        contactUnlocks: 100,
        tagline: "A dedicated relationship manager walks with your family.",
        features: assistedFeatures(100),
      },
    ],
  },
  {
    id: "6-months",
    title: "6 Months",
    caption: "More time, a kinder monthly cost — for an unhurried search.",
    plans: [
      {
        id: "silver-6m",
        tier: "Silver",
        name: "Platinum Plan (6 Months)",
        shortName: "Platinum",
        duration: "6 Months",
        durationMonths: 6,
        priceInr: 1999,
        contactUnlocks: 60,
        tagline: "Six months of essentials at a gentler price.",
        features: platinumFeatures(60),
      },
      {
        id: "gold-6m",
        tier: "Gold",
        name: "Diamond Plan (6 Months)",
        shortName: "Diamond",
        duration: "6 Months",
        durationMonths: 6,
        priceInr: 3799,
        contactUnlocks: 120,
        tagline: "Half a year with every Unlimited advantage.",
        features: diamondFeatures(120),
        popular: true,
      },
      {
        id: "assisted-6m",
        tier: "Assisted",
        name: "Assisted Plan (6 Months)",
        shortName: "Assisted",
        duration: "6 Months",
        durationMonths: 6,
        priceInr: 11999,
        contactUnlocks: 180,
        tagline: "Six months of guided, family-coordinated matchmaking.",
        features: assistedFeatures(180),
      },
    ],
  },
  {
    id: "unlimited",
    title: "Unlimited",
    caption: "One payment — valid until you find your match, insha'Allah.",
    plans: [
      {
        id: "unlimited",
        tier: "Unlimited",
        name: "Unlimited Plan",
        shortName: "Unlimited",
        duration: "Valid Until You Find Your Match",
        durationMonths: null,
        priceInr: 9999,
        contactUnlocks: 200,
        tagline:
          "No expiry, no renewals — every Unlimited feature, plus 3 months of Assisted service free.",
        features: unlimitedFeatures,
        popular: true,
      },
    ],
  },
];

export const LANDING_FAQS = [
  {
    question: "Is Qabiltoo free to use?",
    answer:
      "Yes. Creating a profile, browsing matches and sending proposals are completely free — we believe finding your qabil should never be behind a paywall. Optional Unlimited tiers offer extras like highlighted profiles and unlocked profile views, but the core journey stays free.",
  },
  {
    question: "How do you protect my privacy?",
    answer:
      "Your full name is masked on cards (e.g. 'Ayesha S.'), photos are blurred until you choose to reveal them, and we never sell your data. You control who sees your details — proposals are only delivered when you approve them.",
  },
  {
    question: "How are profiles verified?",
    answer:
      "Every profile passes manual review by our moderation team, with tiered verification: ID check (blue), ID plus activity review (green), and full document and reference vetting (gold).",
  },
  {
    question: "Can my parents or wali be involved?",
    answer:
      "Absolutely — that is the Qabiltoo way. Profiles can be created on behalf of a family member, guardians can review proposals together, and every conversation is designed to be dignified and transparent.",
  },
  {
    question: "Can I filter by sect and religious commitment?",
    answer:
      "Yes. Filter by Sunni, Shia or Just Muslim, and by religious level — from very practicing to exploring. Namaz commitment and Quran level are shown on profiles.",
  },
  {
    question: "What happens after I send a proposal?",
    answer:
      "The member — and their family, if they choose — reviews your profile and message. If they accept, both sides are notified and can move forward respectfully, family to family.",
  },
];

export const HELP_CENTRE_FAQS = [
  ...LANDING_FAQS,
  {
    question: "Why are photos blurred, and when do they unblur?",
    answer:
      "Photos are frosted by default to protect everyone's modesty. A photo unblurs only for a specific person after a proposal between them is mutually accepted or a photo request is approved.",
  },
  {
    question: "What is the refund policy?",
    answer:
      "If a technical fault stopped you from using a paid membership, contact us within 7 days of payment for a full refund. Verification badges and the free tier are always without charge.",
  },
  {
    question: "Which countries do you support?",
    answer:
      "Qabiltoo is built for the Muslim community across India, the UAE, Saudi Arabia, the UK, the USA, Canada, Singapore, Malaysia, Australia, and more.",
  },
  {
    question: "How do reports and moderation work?",
    answer:
      "Every profile has a discreet report option. Reports are reviewed by a human moderator within 24 hours; safety concerns are prioritised first.",
  },
];

export const BILLING_FAQS = [
  {
    question: "Can I cancel my membership anytime?",
    answer:
      "Yes — cancel anytime and your plan simply does not renew. Your profile remains active on the free tier with its verification badges and trust score intact.",
  },
  {
    question: "What does 'Unlock Contact Details' mean?",
    answer:
      "Contact details (phone and family contact) stay private by default. Each unlock lets you reveal the contact details of one member you are genuinely interested in.",
  },
  {
    question: "Does the Unlimited plan have an expiry?",
    answer:
      "No. One payment of ₹9,999 and your membership stays active until you find your match, including 200 contact unlocks and 3 months of Assisted service.",
  },
];

export const ABOUT_VALUES = [
  {
    title: "Family first",
    body: "Marriage joins two families, not two apps. Every feature — proposals, guardian checks, wali cards — is designed for families to decide together.",
  },
  {
    title: "Trust before growth",
    body: "We would rather verify profiles by hand than grow faster with fakes. Badges are earned through human review, never purchased.",
  },
  {
    title: "Halal by design",
    body: "No swipes, no casual prompts, no privacy traps. The product mechanics keep the search dignified — manners written into software.",
  },
  {
    title: "Dignity for every profile",
    body: "Divorced, widowed, late-married, reserved, or simply private — every seeker is treated with the same respect, modesty and warmth.",
  },
];

export const ABOUT_TEAM = [
  { role: "Founder", initials: "F", note: "Mumbai · product & vision" },
  { role: "CTO", initials: "C", note: "Engineering & privacy" },
  { role: "Head of Trust", initials: "T", note: "Verification & moderation" },
  { role: "Community Lead", initials: "L", note: "Families & success stories" },
];

export const CONTACT_TOPICS = [
  "General question",
  "Verification",
  "Billing & membership",
  "Safety concern",
  "Success story",
];

export const CONTACT_CARDS = [
  { title: "Email us", primary: "care@qabiltoo.in", secondary: "For families & members alike" },
  { title: "Mumbai office", primary: "Bandra West, Mumbai 400050", secondary: "Visits by appointment" },
  { title: "Response time", primary: "Within 24 hours, insha'Allah", secondary: "Safety matters: within hours" },
];

export const CHAT_ICEBREAKERS = [
  "Assalamu Alaikum! How can our families arrange a brief introductory call?",
  "What does deen and family life look like for you day to day?",
  "Would your wali prefer a phone introduction this weekend?",
];

export const REPORT_REASONS = [
  "Disrespectful or un-Islamic language",
  "Suspected fake profile or impersonation",
  "Inappropriate photo or content",
  "Financial request or scam attempt",
  "Other safety concern",
];

export const MARITAL_STATUSES = ["Never Married", "Divorced", "Widowed"];
export const SECTS = ["Sunni", "Shia", "Just Muslim"];
export const RELIGIOUS_LEVELS = ["Normal", "Moderate", "Practicing", "Very Practicing"];
export const MASLAK_OPTIONS = [
  "Deobandi",
  "Barelvi",
  "Ahle Hadees",
  "Ahle Tashayyu (Shia)",
  "Jamaat-e-Islami",
  "Tablighi Jamaat",
  "Salafi",
  "Sufi",
  "Other",
  "Prefer not to say",
];
export const NAMAZ_OPTIONS = ["5 times daily", "Regularly", "Occasionally", "Learning"];
export const QURAN_LEVELS = ["Hafiz", "Reads with Tajweed", "Reads regularly", "Learning"];
export const HIJAB_OPTIONS = ["Yes, always", "Yes, mostly", "Sometimes", "Prefer not to say"];
export const INCOME_BRACKETS = [
  "Under ₹5 LPA",
  "₹5–10 LPA",
  "₹10–15 LPA",
  "₹15–25 LPA",
  "₹25–50 LPA",
  "₹50 LPA+",
];
export const EDUCATION_LEVELS = ["High School", "Bachelor", "Master", "Doctorate", "Alim/Alimah"];
export const NIKAH_TIMELINES = [
  "As soon as possible",
  "Within 3–6 months",
  "Within 6–12 months",
  "Within 1–2 years",
];
export const WALI_RELATIONS = ["Father", "Brother", "Mother", "Uncle", "Elder Sister", "Family Elder"];
export const FATHER_OCCUPATIONS = ["Employed / Job", "Business", "Retired", "Expired / Deceased", "Other"];
export const HEIGHT_OPTIONS = Array.from({ length: 21 }, (_, idx) => {
  const total = 56 + idx;
  return `${Math.floor(total / 12)} ft ${total % 12} in`;
});
export const MOTHER_TONGUES = [
  "Urdu",
  "Hindi",
  "Arabic",
  "Bengali",
  "Gujarati",
  "Marathi",
  "Tamil",
  "Telugu",
  "Malayalam",
  "Kannada",
  "Punjabi",
  "Kashmiri",
  "English",
  "Other",
];
export const CASTE_OPTIONS = [
  "Sheikh",
  "Syed",
  "Pathan",
  "Khan",
  "Siddiqui",
  "Ansari",
  "Qureshi",
  "Mirza",
  "Farooqui",
  "Rizvi",
  "Malik",
  "Patel",
  "Prefer not to say",
];

export const PHOTO_PRIVACY_OPTIONS = [
  { value: "all_verified", label: "Public — Visible to logged-in members of the opposite gender" },
  { value: "private", label: "Locked — Blurred until I approve a Photo Request" },
];

export const ACCEPTED_ID_DOC_TYPES = ["Aadhaar", "Passport", "Voter ID", "Driving Licence", "PAN"];
export const DOC_TYPES_WITH_BACK_SIDE = new Set(["Aadhaar", "Voter ID", "Driving Licence"]);

export interface CountryOption {
  name: string;
  isoCode: string;
  dialCode: string;
  flag: string;
  statesAndCities: Record<string, string[]>;
}

export const WORLD_COUNTRIES: CountryOption[] = [
  {
    name: "India",
    isoCode: "IN",
    dialCode: "+91",
    flag: "🇮🇳",
    statesAndCities: {
      Maharashtra: ["Mumbai", "Pune", "Nagpur", "Thane", "Nashik", "Aurangabad", "Navi Mumbai"],
      "Delhi (NCT)": ["New Delhi", "South Delhi", "Okhla / Jamia Nagar", "Dwarka", "Rohini"],
      "Uttar Pradesh": ["Lucknow", "Noida", "Ghaziabad", "Kanpur", "Aligarh", "Agra", "Varanasi", "Meerut", "Deoband"],
      Telangana: ["Hyderabad", "Secunderabad", "Warangal", "Nizamabad", "Karimnagar"],
      Karnataka: ["Bengaluru", "Mysuru", "Mangaluru", "Hubballi-Dharwad", "Belagavi"],
      "Tamil Nadu": ["Chennai", "Coimbatore", "Madurai", "Tiruchirappalli", "Vellore"],
      Kerala: ["Kochi", "Kozhikode", "Thiruvananthapuram", "Malappuram", "Thrissur", "Kannur"],
      Gujarat: ["Ahmedabad", "Surat", "Vadodara", "Rajkot", "Bharuch", "Gandhinagar"],
      "West Bengal": ["Kolkata", "Howrah", "Asansol", "Siliguri", "Murshidabad"],
      Rajasthan: ["Jaipur", "Jodhpur", "Ajmer", "Udaipur", "Kota"],
      "Madhya Pradesh": ["Bhopal", "Indore", "Jabalpur", "Gwalior", "Ujjain"],
      Bihar: ["Patna", "Gaya", "Bhagalpur", "Muzaffarpur", "Darbhanga"],
      "Jammu & Kashmir": ["Srinagar", "Jammu", "Anantnag", "Baramulla"],
      Haryana: ["Gurugram", "Faridabad", "Panipat", "Karnal"],
      Punjab: ["Chandigarh", "Ludhiana", "Amritsar", "Jalandhar", "Malerkotla"],
      "Outside India (NRI / Global)": ["Dubai", "Riyadh", "London", "Toronto", "New York City"],
    },
  },
  {
    name: "United Arab Emirates",
    isoCode: "AE",
    dialCode: "+971",
    flag: "🇦🇪",
    statesAndCities: {
      Dubai: ["Dubai", "Deira", "Dubai Marina", "Jumeirah"],
      "Abu Dhabi": ["Abu Dhabi", "Al Ain"],
      Sharjah: ["Sharjah", "Al Majaz"],
    },
  },
  {
    name: "Saudi Arabia",
    isoCode: "SA",
    dialCode: "+966",
    flag: "🇸🇦",
    statesAndCities: {
      "Riyadh Province": ["Riyadh", "Al Kharj"],
      "Makkah Province": ["Jeddah", "Makkah", "Taif"],
      "Madinah Province": ["Madinah", "Yanbu"],
      "Eastern Province": ["Dammam", "Al Khobar"],
    },
  },
  {
    name: "United Kingdom",
    isoCode: "GB",
    dialCode: "+44",
    flag: "🇬🇧",
    statesAndCities: {
      "Greater London": ["London"],
      England: ["London", "Birmingham", "Manchester", "Bradford", "Leeds", "Leicester"],
      Scotland: ["Glasgow", "Edinburgh"],
    },
  },
  {
    name: "United States",
    isoCode: "US",
    dialCode: "+1",
    flag: "🇺🇸",
    statesAndCities: {
      California: ["San Francisco", "San Jose", "Los Angeles", "Fremont"],
      Texas: ["Houston", "Dallas", "Austin", "Plano"],
      "New York": ["New York City", "Brooklyn", "Queens"],
      Illinois: ["Chicago", "Naperville"],
      Michigan: ["Detroit", "Dearborn"],
    },
  },
  {
    name: "Canada",
    isoCode: "CA",
    dialCode: "+1",
    flag: "🇨🇦",
    statesAndCities: {
      Ontario: ["Toronto", "Mississauga", "Brampton", "Ottawa"],
      "British Columbia": ["Vancouver", "Surrey"],
      Alberta: ["Calgary", "Edmonton"],
    },
  },
  {
    name: "Qatar",
    isoCode: "QA",
    dialCode: "+974",
    flag: "🇶🇦",
    statesAndCities: { Doha: ["Doha", "Lusail"] },
  },
  {
    name: "Singapore",
    isoCode: "SG",
    dialCode: "+65",
    flag: "🇸🇬",
    statesAndCities: { Singapore: ["Central Singapore", "Tampines", "Woodlands"] },
  },
  {
    name: "Australia",
    isoCode: "AU",
    dialCode: "+61",
    flag: "🇦🇺",
    statesAndCities: {
      "New South Wales": ["Sydney", "Parramatta"],
      Victoria: ["Melbourne"],
    },
  },
];

export function formatInr(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}
