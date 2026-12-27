import crypto from "node:crypto";
import { PrismaClient, StaffRole } from "@prisma/client";

const prisma = new PrismaClient();

function hashPasswordPbkdf2(rawPassword: string): string {
  const iterations = 120_000;
  const salt = crypto.randomBytes(16).toString("base64");
  const derived = crypto.pbkdf2Sync(rawPassword, Buffer.from(salt, "base64"), iterations, 32, "sha256");
  return `$pbkdf2-sha256$${iterations}$${salt}$${derived.toString("base64")}`;
}

async function main() {
  console.log("Seeding Qabiltoo fake verification dataset...");

  // Seed non-demo bootstrap Super Admin only if explicitly passed via environment variables
  const superEmail = process.env.SEED_SUPER_ADMIN_EMAIL?.trim().toLowerCase();
  const superPassword = process.env.SEED_SUPER_ADMIN_PASSWORD?.trim();
  if (superEmail && superPassword) {
    await prisma.staffUser.upsert({
      where: { email: superEmail },
      update: { role: StaffRole.SUPER_ADMIN, active: true },
      create: {
        id: "staff_super_admin",
        staffId: "super.admin",
        email: superEmail,
        employeeName: "Platform Custodian",
        role: StaffRole.SUPER_ADMIN,
        passwordHash: hashPasswordPbkdf2(superPassword),
        active: true,
        isDemo: false,
      },
    });
    console.log(`Seeded Super Admin staff account (${superEmail}).`);
  }

  // Only create demo staff user when DEMO_MODE=true
  if (process.env.DEMO_MODE === "true") {
    await prisma.staffUser.upsert({
      where: { staffId: "demo.admin" },
      update: { active: true, isDemo: true, role: StaffRole.VIEWER },
      create: {
        id: "staff_demo_viewer",
        staffId: "demo.admin",
        email: "demo.admin@example.test",
        employeeName: "Demo Reviewer",
        role: StaffRole.VIEWER,
        passwordHash: hashPasswordPbkdf2("Demo@12345"),
        active: true,
        isDemo: true,
      },
    });
    console.log("Seeded DEMO_MODE read-only account (demo.admin).");
  }

  // Fake sample members (zero real names, emails, or phone numbers)
  const fakeMembers = [
    {
      id: "seed_f1",
      memberCode: "QB1001",
      fullName: "Amina Sample Siddiqui",
      displayName: "Amina S.",
      initials: "AS",
      age: 24,
      gender: "FEMALE",
      city: "Mumbai",
      state: "Maharashtra",
      country: "India",
      motherTongue: "Urdu",
      membershipTier: "Free",
      tier: "GOLD" as const,
      trustScore: 95,
      completionPercent: 92,
      approvalStatus: "APPROVED" as const,
      otpVerified: true,
      email: "amina.sample01@example.test",
      phone: "+91 90000 10001",
      waliName: "Guardian Amina",
      profession: "Pediatric Dentist",
      education: "MDS",
      assistedOptIn: false,
      assistedPredictionScore: 68,
    },
    {
      id: "seed_m1",
      memberCode: "QB1002",
      fullName: "Zayd Sample Qureshi",
      displayName: "Zayd Q.",
      initials: "ZQ",
      age: 27,
      gender: "MALE",
      city: "Bengaluru",
      state: "Karnataka",
      country: "India",
      motherTongue: "Urdu",
      membershipTier: "Unlimited",
      tier: "GOLD" as const,
      trustScore: 97,
      completionPercent: 88,
      approvalStatus: "APPROVED" as const,
      otpVerified: true,
      email: "zayd.sample02@example.test",
      phone: "+91 90000 10002",
      waliName: "Guardian Zayd",
      profession: "Cloud Architect",
      education: "M.Tech",
      assistedOptIn: true,
      assistedPredictionScore: 91,
    },
    {
      id: "seed_f2",
      memberCode: "QB1003",
      fullName: "Hafsa Sample Merchant",
      displayName: "Hafsa M.",
      initials: "HM",
      age: 23,
      gender: "FEMALE",
      city: "Riyadh",
      state: "Riyadh",
      country: "Saudi Arabia",
      motherTongue: "Arabic / Urdu",
      membershipTier: "Free",
      tier: "BLUE" as const,
      trustScore: 62,
      completionPercent: 34,
      approvalStatus: "PENDING" as const,
      otpVerified: true,
      email: "hafsa.sample03@example.test",
      phone: "+966 50 000 1003",
      waliName: "Guardian Hafsa",
      profession: "Interior Architect",
      education: "B.Arch",
      assistedOptIn: true,
      assistedPredictionScore: 84,
    },
    {
      id: "seed_m2",
      memberCode: "QB1004",
      fullName: "Imran Sample Shaikh",
      displayName: "Imran S.",
      initials: "IS",
      age: 29,
      gender: "MALE",
      city: "Hyderabad",
      state: "Telangana",
      country: "India",
      motherTongue: "Dakhini Urdu",
      membershipTier: "Unlimited",
      tier: "GREEN" as const,
      trustScore: 86,
      completionPercent: 78,
      approvalStatus: "APPROVED" as const,
      otpVerified: true,
      email: "imran.sample04@example.test",
      phone: "+91 90000 10004",
      waliName: "Guardian Imran",
      profession: "Chartered Accountant",
      education: "CA",
      assistedOptIn: false,
      assistedPredictionScore: 54,
    },
  ];

  for (const m of fakeMembers) {
    await prisma.user.upsert({
      where: { id: m.id },
      update: {},
      create: {
        id: m.id,
        email: m.email,
        phone: m.phone,
        emailVerified: true,
      },
    });
    await prisma.memberProfile.upsert({
      where: { id: m.id },
      update: {},
      create: {
        id: m.id,
        ownerId: m.id,
        memberCode: m.memberCode,
        fullName: m.fullName,
        displayName: m.displayName,
        initials: m.initials,
        age: m.age,
        gender: m.gender,
        city: m.city,
        state: m.state,
        country: m.country,
        motherTongue: m.motherTongue,
        membershipTier: m.membershipTier,
        tier: m.tier,
        trustScore: m.trustScore,
        completionPercent: m.completionPercent,
        approvalStatus: m.approvalStatus,
        otpVerified: m.otpVerified,
        contactEmail: m.email,
        contactPhone: m.phone,
        waliName: m.waliName,
        profession: m.profession,
        education: m.education,
        assistedOptIn: m.assistedOptIn,
        assistedPredictionScore: m.assistedPredictionScore,
        isSeededDemo: true,
      },
    });
  }

  await prisma.couponCode.upsert({
    where: { code: "NIKAH10" },
    update: {},
    create: {
      id: "cpn_nikah10",
      code: "NIKAH10",
      discountPercent: 10,
      currency: "ALL",
      active: true,
    },
  });

  console.log("Prisma seed completed.");
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
