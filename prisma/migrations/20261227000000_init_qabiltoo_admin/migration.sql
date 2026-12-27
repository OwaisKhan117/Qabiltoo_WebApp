-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "StaffRole" AS ENUM ('SUPER_ADMIN', 'ADMIN', 'SUPPORT', 'SALES', 'VIEWER');

-- CreateEnum
CREATE TYPE "ApprovalStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'DISCARDED', 'AUTO_CLOSED');

-- CreateEnum
CREATE TYPE "VerificationTier" AS ENUM ('BLUE', 'GREEN', 'GOLD');

-- CreateEnum
CREATE TYPE "StoryStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- CreateEnum
CREATE TYPE "AiScreeningResult" AS ENUM ('ACCEPTED', 'PENDING');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT NOT NULL DEFAULT '',
    "emailVerified" BOOLEAN NOT NULL DEFAULT false,
    "passwordHash" TEXT,
    "googleLinked" BOOLEAN NOT NULL DEFAULT false,
    "isAdmin" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MemberProfile" (
    "id" TEXT NOT NULL,
    "ownerId" TEXT NOT NULL,
    "memberCode" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "displayName" TEXT NOT NULL,
    "initials" TEXT NOT NULL,
    "age" INTEGER NOT NULL,
    "gender" TEXT NOT NULL,
    "height" TEXT NOT NULL DEFAULT '5 ft 6 in',
    "maritalStatus" TEXT NOT NULL DEFAULT 'Never Married',
    "onBehalfOf" TEXT NOT NULL DEFAULT 'self',
    "createdBy" TEXT NOT NULL DEFAULT 'SELF',
    "nationality" TEXT NOT NULL DEFAULT 'Indian',
    "motherTongue" TEXT NOT NULL DEFAULT 'Urdu',
    "caste" TEXT NOT NULL DEFAULT '',
    "city" TEXT NOT NULL,
    "state" TEXT NOT NULL DEFAULT '',
    "country" TEXT NOT NULL DEFAULT 'India',
    "profession" TEXT NOT NULL DEFAULT '',
    "education" TEXT NOT NULL DEFAULT '',
    "income" TEXT NOT NULL DEFAULT '',
    "sect" TEXT NOT NULL DEFAULT 'Sunni',
    "religiousLevel" TEXT NOT NULL DEFAULT 'Practicing',
    "maslak" TEXT NOT NULL DEFAULT '',
    "maslakOther" TEXT NOT NULL DEFAULT '',
    "sectAndPractice" TEXT NOT NULL DEFAULT 'Sunni • Practicing',
    "prayerHabit" TEXT NOT NULL DEFAULT '5 times daily',
    "quranLevel" TEXT NOT NULL DEFAULT 'Reads regularly',
    "hijabBeard" TEXT NOT NULL DEFAULT 'Yes, mostly',
    "nikahTimeline" TEXT NOT NULL DEFAULT 'Within 6–12 months',
    "openToRelocate" BOOLEAN NOT NULL DEFAULT true,
    "waliRelation" TEXT NOT NULL DEFAULT 'Father',
    "waliName" TEXT NOT NULL DEFAULT '',
    "waliActive" BOOLEAN NOT NULL DEFAULT true,
    "tier" "VerificationTier" NOT NULL DEFAULT 'BLUE',
    "trustScore" INTEGER NOT NULL DEFAULT 75,
    "completionPercent" INTEGER NOT NULL DEFAULT 45,
    "bio" TEXT NOT NULL DEFAULT '',
    "partnerPreference" TEXT NOT NULL DEFAULT '',
    "familySummary" TEXT NOT NULL DEFAULT '',
    "fatherName" TEXT NOT NULL DEFAULT '',
    "motherName" TEXT NOT NULL DEFAULT '',
    "brothersCount" INTEGER NOT NULL DEFAULT 0,
    "sistersCount" INTEGER NOT NULL DEFAULT 0,
    "fatherOccupation" TEXT NOT NULL DEFAULT '',
    "fatherOccupationOther" TEXT NOT NULL DEFAULT '',
    "photoKey" TEXT,
    "photoGallery" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "photoPrivacy" TEXT NOT NULL DEFAULT 'private',
    "photoHash" TEXT,
    "idNumberHash" TEXT,
    "membershipTier" TEXT NOT NULL DEFAULT 'Free',
    "contactVisibility" TEXT NOT NULL DEFAULT 'after_accept',
    "role" TEXT NOT NULL DEFAULT 'member',
    "active" BOOLEAN NOT NULL DEFAULT true,
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "idStatus" TEXT NOT NULL DEFAULT 'NOT_SUBMITTED',
    "idDeferred" BOOLEAN NOT NULL DEFAULT false,
    "approvalStatus" "ApprovalStatus" NOT NULL DEFAULT 'PENDING',
    "otpVerified" BOOLEAN NOT NULL DEFAULT false,
    "blockedContact" BOOLEAN NOT NULL DEFAULT false,
    "assistedOptIn" BOOLEAN NOT NULL DEFAULT false,
    "assistedPredictionScore" INTEGER NOT NULL DEFAULT 0,
    "rejectedReason" TEXT NOT NULL DEFAULT '',
    "autoCloseReason" TEXT NOT NULL DEFAULT '',
    "deletedAt" TIMESTAMP(3),
    "autoClosedAt" TIMESTAMP(3),
    "approvedByStaffId" TEXT,
    "approvedByName" TEXT,
    "approvedAt" TIMESTAMP(3),
    "lastLoginAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "contactEmail" TEXT NOT NULL DEFAULT '',
    "contactPhone" TEXT NOT NULL DEFAULT '',
    "isSeededDemo" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MemberProfile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PrivateContact" (
    "userId" TEXT NOT NULL,
    "email" TEXT NOT NULL DEFAULT '',
    "phone" TEXT NOT NULL DEFAULT '',
    "waliName" TEXT NOT NULL DEFAULT '',
    "waliPhone" TEXT NOT NULL DEFAULT '',
    "waliRelation" TEXT NOT NULL DEFAULT 'Father',
    "includeWaliFromStart" BOOLEAN NOT NULL DEFAULT true,
    "selectedPlan" TEXT NOT NULL DEFAULT 'Free Plan',
    "membershipStatus" TEXT NOT NULL DEFAULT 'FREE',
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PrivateContact_pkey" PRIMARY KEY ("userId")
);

-- CreateTable
CREATE TABLE "StaffUser" (
    "id" TEXT NOT NULL,
    "staffId" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "employeeName" TEXT NOT NULL,
    "role" "StaffRole" NOT NULL DEFAULT 'SUPPORT',
    "passwordHash" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "isDemo" BOOLEAN NOT NULL DEFAULT false,
    "twoFactorSecret" TEXT,
    "twoFactorEnabled" BOOLEAN NOT NULL DEFAULT false,
    "lastLoginAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StaffUser_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CallBackRequest" (
    "id" TEXT NOT NULL,
    "memberId" TEXT NOT NULL,
    "type" TEXT NOT NULL DEFAULT 'Plan Page',
    "status" TEXT NOT NULL DEFAULT 'OPEN',
    "assignedStaffId" TEXT,
    "eName" TEXT NOT NULL DEFAULT '',
    "notes" TEXT NOT NULL DEFAULT '',
    "seen" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CallBackRequest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PlanVisit" (
    "id" TEXT NOT NULL,
    "memberId" TEXT NOT NULL,
    "device" TEXT NOT NULL DEFAULT 'Web',
    "seen" BOOLEAN NOT NULL DEFAULT false,
    "seenByStaffId" TEXT,
    "eName" TEXT NOT NULL DEFAULT '',
    "visitedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PlanVisit_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PaymentOrder" (
    "id" TEXT NOT NULL,
    "orderCode" TEXT NOT NULL,
    "memberId" TEXT NOT NULL,
    "plan" TEXT NOT NULL,
    "amount" INTEGER NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "gateway" TEXT NOT NULL DEFAULT 'razorpay',
    "gatewayOrderId" TEXT,
    "gatewayPaymentId" TEXT,
    "status" TEXT NOT NULL DEFAULT 'pending razorpay_checkout',
    "type" TEXT NOT NULL DEFAULT 'Direct',
    "couponCode" TEXT,
    "staffId" TEXT,
    "eName" TEXT NOT NULL DEFAULT '',
    "notes" TEXT NOT NULL DEFAULT '',
    "seen" BOOLEAN NOT NULL DEFAULT false,
    "percentSnapshot" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PaymentOrder_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SupportMessage" (
    "id" TEXT NOT NULL,
    "memberId" TEXT NOT NULL,
    "staffId" TEXT,
    "eName" TEXT NOT NULL DEFAULT '',
    "body" TEXT NOT NULL,
    "direction" TEXT NOT NULL DEFAULT 'INBOUND',
    "starred" BOOLEAN NOT NULL DEFAULT false,
    "isHelpMsg" BOOLEAN NOT NULL DEFAULT false,
    "readAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SupportMessage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AiScreening" (
    "id" TEXT NOT NULL,
    "memberId" TEXT NOT NULL,
    "result" "AiScreeningResult" NOT NULL DEFAULT 'PENDING',
    "score" INTEGER NOT NULL DEFAULT 0,
    "reason" TEXT NOT NULL DEFAULT '',
    "overriddenBy" TEXT,
    "modelUsed" TEXT NOT NULL DEFAULT 'rules-fallback',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AiScreening_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AssistedPlan" (
    "id" TEXT NOT NULL,
    "memberId" TEXT NOT NULL,
    "staffId" TEXT,
    "eName" TEXT NOT NULL DEFAULT '',
    "planName" TEXT NOT NULL DEFAULT 'Unlimited Assisted',
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "startsAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "preScheduledProfileIds" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AssistedPlan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AssistedLog" (
    "id" TEXT NOT NULL,
    "assistedPlanId" TEXT,
    "memberId" TEXT NOT NULL,
    "staffId" TEXT,
    "eName" TEXT NOT NULL DEFAULT '',
    "action" TEXT NOT NULL,
    "notes" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AssistedLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProfileShare" (
    "id" TEXT NOT NULL,
    "memberId" TEXT NOT NULL,
    "sharedProfileId" TEXT NOT NULL,
    "recipient" TEXT NOT NULL,
    "recipientType" TEXT NOT NULL DEFAULT 'Member',
    "channel" TEXT NOT NULL DEFAULT 'wa.me',
    "sentBy" TEXT,
    "eName" TEXT NOT NULL DEFAULT '',
    "templateName" TEXT NOT NULL DEFAULT 'Standard Halal Intro',
    "messagePreview" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'SENT',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ProfileShare_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CallLog" (
    "id" TEXT NOT NULL,
    "memberId" TEXT NOT NULL,
    "staffId" TEXT,
    "eName" TEXT NOT NULL DEFAULT '',
    "direction" TEXT NOT NULL DEFAULT 'OUTBOUND',
    "channel" TEXT NOT NULL DEFAULT 'tel',
    "durationSec" INTEGER NOT NULL DEFAULT 0,
    "outcome" TEXT NOT NULL DEFAULT 'Connected',
    "qualityScore" INTEGER,
    "notes" TEXT NOT NULL DEFAULT '',
    "reviewedByStaffId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CallLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AccessLog" (
    "id" TEXT NOT NULL,
    "staffId" TEXT,
    "staffName" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "resource" TEXT NOT NULL,
    "targetId" TEXT NOT NULL DEFAULT '',
    "ip" TEXT NOT NULL DEFAULT '0.0.0.0',
    "userAgent" TEXT NOT NULL DEFAULT '',
    "details" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AccessLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SuccessStory" (
    "id" TEXT NOT NULL,
    "coupleNames" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "quote" TEXT NOT NULL,
    "story" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "country" TEXT NOT NULL DEFAULT 'India',
    "marriedAt" TEXT NOT NULL,
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "approved" BOOLEAN NOT NULL DEFAULT false,
    "status" "StoryStatus" NOT NULL DEFAULT 'PENDING',
    "imageKey" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SuccessStory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Report" (
    "id" TEXT NOT NULL,
    "reporterUid" TEXT NOT NULL,
    "reporterName" TEXT NOT NULL,
    "reportedProfileId" TEXT NOT NULL,
    "reportedMemberName" TEXT NOT NULL,
    "reason" TEXT NOT NULL,
    "details" TEXT NOT NULL DEFAULT '',
    "status" TEXT NOT NULL DEFAULT 'OPEN',
    "assignedStaffId" TEXT,
    "eName" TEXT NOT NULL DEFAULT '',
    "resolution" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Report_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Proposal" (
    "id" TEXT NOT NULL,
    "fromUid" TEXT NOT NULL,
    "fromName" TEXT NOT NULL,
    "toUid" TEXT NOT NULL,
    "toName" TEXT NOT NULL,
    "note" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Proposal_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PhotoRequest" (
    "id" TEXT NOT NULL,
    "requesterUid" TEXT NOT NULL,
    "requesterName" TEXT NOT NULL,
    "requesterGender" TEXT NOT NULL,
    "targetUid" TEXT NOT NULL,
    "targetName" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PhotoRequest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Match" (
    "id" TEXT NOT NULL,
    "participantA" TEXT NOT NULL,
    "participantB" TEXT NOT NULL,
    "waliChaperoneEnabled" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Match_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ChatMessage" (
    "id" TEXT NOT NULL,
    "matchId" TEXT NOT NULL,
    "senderUid" TEXT NOT NULL,
    "senderName" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "waliVisible" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ChatMessage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VerificationRequest" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "profileId" TEXT NOT NULL,
    "memberName" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "documentType" TEXT NOT NULL,
    "waliContactStatus" TEXT NOT NULL,
    "submittedAt" TEXT NOT NULL,
    "targetTier" "VerificationTier" NOT NULL DEFAULT 'BLUE',
    "decision" TEXT NOT NULL DEFAULT 'PENDING',
    "lastFourDigits" TEXT NOT NULL DEFAULT '',
    "dpdpConsent" BOOLEAN NOT NULL DEFAULT true,
    "rejectionReason" TEXT NOT NULL DEFAULT '',
    "hasFrontFile" BOOLEAN NOT NULL DEFAULT false,
    "hasBackFile" BOOLEAN NOT NULL DEFAULT false,
    "guardianDocSubmitted" BOOLEAN NOT NULL DEFAULT false,
    "frontDocId" TEXT NOT NULL DEFAULT '',
    "backDocId" TEXT NOT NULL DEFAULT '',
    "guardianDocId" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "VerificationRequest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PrivateIdDoc" (
    "id" TEXT NOT NULL,
    "ownerUid" TEXT NOT NULL,
    "docType" TEXT NOT NULL,
    "lastFourDigits" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "encodedDataUri" TEXT NOT NULL,
    "side" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PrivateIdDoc_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CrmRecord" (
    "profileId" TEXT NOT NULL,
    "crmCode" TEXT NOT NULL,
    "stage" TEXT NOT NULL,
    "accountStatus" TEXT NOT NULL,
    "assignedCounselor" TEXT NOT NULL,
    "lastContactedAt" TEXT NOT NULL,
    "nextFollowUpDate" TEXT NOT NULL,
    "notes" TEXT NOT NULL DEFAULT '',
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CrmRecord_pkey" PRIMARY KEY ("profileId")
);

-- CreateTable
CREATE TABLE "DuplicateDecision" (
    "id" TEXT NOT NULL,
    "memberAId" TEXT NOT NULL,
    "memberBId" TEXT NOT NULL,
    "reason" TEXT NOT NULL,
    "confidence" INTEGER NOT NULL DEFAULT 85,
    "status" TEXT NOT NULL DEFAULT 'OPEN',
    "resolvedByStaffId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DuplicateDecision_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SocialComment" (
    "id" TEXT NOT NULL,
    "author" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SocialComment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CouponCode" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "discountPercent" INTEGER NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'ALL',
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CouponCode_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SiteSetting" (
    "key" TEXT NOT NULL,
    "valueJson" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SiteSetting_pkey" PRIMARY KEY ("key")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "User_phone_idx" ON "User"("phone");

-- CreateIndex
CREATE UNIQUE INDEX "MemberProfile_ownerId_key" ON "MemberProfile"("ownerId");

-- CreateIndex
CREATE UNIQUE INDEX "MemberProfile_memberCode_key" ON "MemberProfile"("memberCode");

-- CreateIndex
CREATE INDEX "MemberProfile_gender_idx" ON "MemberProfile"("gender");

-- CreateIndex
CREATE INDEX "MemberProfile_city_idx" ON "MemberProfile"("city");

-- CreateIndex
CREATE INDEX "MemberProfile_motherTongue_idx" ON "MemberProfile"("motherTongue");

-- CreateIndex
CREATE INDEX "MemberProfile_membershipTier_idx" ON "MemberProfile"("membershipTier");

-- CreateIndex
CREATE INDEX "MemberProfile_tier_idx" ON "MemberProfile"("tier");

-- CreateIndex
CREATE INDEX "MemberProfile_approvalStatus_idx" ON "MemberProfile"("approvalStatus");

-- CreateIndex
CREATE INDEX "MemberProfile_otpVerified_idx" ON "MemberProfile"("otpVerified");

-- CreateIndex
CREATE INDEX "MemberProfile_active_idx" ON "MemberProfile"("active");

-- CreateIndex
CREATE INDEX "MemberProfile_blockedContact_idx" ON "MemberProfile"("blockedContact");

-- CreateIndex
CREATE INDEX "MemberProfile_completionPercent_idx" ON "MemberProfile"("completionPercent");

-- CreateIndex
CREATE INDEX "MemberProfile_photoHash_idx" ON "MemberProfile"("photoHash");

-- CreateIndex
CREATE INDEX "MemberProfile_idNumberHash_idx" ON "MemberProfile"("idNumberHash");

-- CreateIndex
CREATE INDEX "MemberProfile_createdAt_idx" ON "MemberProfile"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "StaffUser_staffId_key" ON "StaffUser"("staffId");

-- CreateIndex
CREATE UNIQUE INDEX "StaffUser_email_key" ON "StaffUser"("email");

-- CreateIndex
CREATE INDEX "StaffUser_role_idx" ON "StaffUser"("role");

-- CreateIndex
CREATE INDEX "StaffUser_active_idx" ON "StaffUser"("active");

-- CreateIndex
CREATE INDEX "CallBackRequest_status_idx" ON "CallBackRequest"("status");

-- CreateIndex
CREATE INDEX "CallBackRequest_seen_idx" ON "CallBackRequest"("seen");

-- CreateIndex
CREATE INDEX "CallBackRequest_type_idx" ON "CallBackRequest"("type");

-- CreateIndex
CREATE INDEX "CallBackRequest_createdAt_idx" ON "CallBackRequest"("createdAt");

-- CreateIndex
CREATE INDEX "PlanVisit_seen_idx" ON "PlanVisit"("seen");

-- CreateIndex
CREATE INDEX "PlanVisit_device_idx" ON "PlanVisit"("device");

-- CreateIndex
CREATE INDEX "PlanVisit_visitedAt_idx" ON "PlanVisit"("visitedAt");

-- CreateIndex
CREATE UNIQUE INDEX "PaymentOrder_orderCode_key" ON "PaymentOrder"("orderCode");

-- CreateIndex
CREATE UNIQUE INDEX "PaymentOrder_gatewayOrderId_key" ON "PaymentOrder"("gatewayOrderId");

-- CreateIndex
CREATE INDEX "PaymentOrder_status_idx" ON "PaymentOrder"("status");

-- CreateIndex
CREATE INDEX "PaymentOrder_type_idx" ON "PaymentOrder"("type");

-- CreateIndex
CREATE INDEX "PaymentOrder_currency_idx" ON "PaymentOrder"("currency");

-- CreateIndex
CREATE INDEX "PaymentOrder_percentSnapshot_idx" ON "PaymentOrder"("percentSnapshot");

-- CreateIndex
CREATE INDEX "PaymentOrder_createdAt_idx" ON "PaymentOrder"("createdAt");

-- CreateIndex
CREATE INDEX "SupportMessage_memberId_idx" ON "SupportMessage"("memberId");

-- CreateIndex
CREATE INDEX "SupportMessage_starred_idx" ON "SupportMessage"("starred");

-- CreateIndex
CREATE INDEX "SupportMessage_isHelpMsg_idx" ON "SupportMessage"("isHelpMsg");

-- CreateIndex
CREATE INDEX "SupportMessage_readAt_idx" ON "SupportMessage"("readAt");

-- CreateIndex
CREATE INDEX "SupportMessage_createdAt_idx" ON "SupportMessage"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "AiScreening_memberId_key" ON "AiScreening"("memberId");

-- CreateIndex
CREATE INDEX "AiScreening_result_idx" ON "AiScreening"("result");

-- CreateIndex
CREATE INDEX "AiScreening_score_idx" ON "AiScreening"("score");

-- CreateIndex
CREATE INDEX "AssistedPlan_status_idx" ON "AssistedPlan"("status");

-- CreateIndex
CREATE INDEX "AssistedPlan_expiresAt_idx" ON "AssistedPlan"("expiresAt");

-- CreateIndex
CREATE INDEX "AssistedLog_memberId_idx" ON "AssistedLog"("memberId");

-- CreateIndex
CREATE INDEX "AssistedLog_createdAt_idx" ON "AssistedLog"("createdAt");

-- CreateIndex
CREATE INDEX "ProfileShare_memberId_idx" ON "ProfileShare"("memberId");

-- CreateIndex
CREATE INDEX "ProfileShare_channel_idx" ON "ProfileShare"("channel");

-- CreateIndex
CREATE INDEX "ProfileShare_createdAt_idx" ON "ProfileShare"("createdAt");

-- CreateIndex
CREATE INDEX "CallLog_direction_idx" ON "CallLog"("direction");

-- CreateIndex
CREATE INDEX "CallLog_staffId_idx" ON "CallLog"("staffId");

-- CreateIndex
CREATE INDEX "CallLog_qualityScore_idx" ON "CallLog"("qualityScore");

-- CreateIndex
CREATE INDEX "CallLog_createdAt_idx" ON "CallLog"("createdAt");

-- CreateIndex
CREATE INDEX "AccessLog_action_idx" ON "AccessLog"("action");

-- CreateIndex
CREATE INDEX "AccessLog_staffId_idx" ON "AccessLog"("staffId");

-- CreateIndex
CREATE INDEX "AccessLog_createdAt_idx" ON "AccessLog"("createdAt");

-- CreateIndex
CREATE INDEX "SuccessStory_status_idx" ON "SuccessStory"("status");

-- CreateIndex
CREATE INDEX "SuccessStory_approved_idx" ON "SuccessStory"("approved");

-- CreateIndex
CREATE INDEX "Report_status_idx" ON "Report"("status");

-- CreateIndex
CREATE INDEX "Report_reportedProfileId_idx" ON "Report"("reportedProfileId");

-- CreateIndex
CREATE INDEX "Report_createdAt_idx" ON "Report"("createdAt");

-- CreateIndex
CREATE INDEX "Proposal_status_idx" ON "Proposal"("status");

-- CreateIndex
CREATE INDEX "Proposal_createdAt_idx" ON "Proposal"("createdAt");

-- CreateIndex
CREATE INDEX "PhotoRequest_status_idx" ON "PhotoRequest"("status");

-- CreateIndex
CREATE INDEX "ChatMessage_matchId_idx" ON "ChatMessage"("matchId");

-- CreateIndex
CREATE INDEX "VerificationRequest_decision_idx" ON "VerificationRequest"("decision");

-- CreateIndex
CREATE INDEX "DuplicateDecision_status_idx" ON "DuplicateDecision"("status");

-- CreateIndex
CREATE UNIQUE INDEX "CouponCode_code_key" ON "CouponCode"("code");

-- AddForeignKey
ALTER TABLE "MemberProfile" ADD CONSTRAINT "MemberProfile_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PrivateContact" ADD CONSTRAINT "PrivateContact_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CallBackRequest" ADD CONSTRAINT "CallBackRequest_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES "MemberProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CallBackRequest" ADD CONSTRAINT "CallBackRequest_assignedStaffId_fkey" FOREIGN KEY ("assignedStaffId") REFERENCES "StaffUser"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PlanVisit" ADD CONSTRAINT "PlanVisit_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES "MemberProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PlanVisit" ADD CONSTRAINT "PlanVisit_seenByStaffId_fkey" FOREIGN KEY ("seenByStaffId") REFERENCES "StaffUser"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PaymentOrder" ADD CONSTRAINT "PaymentOrder_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES "MemberProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PaymentOrder" ADD CONSTRAINT "PaymentOrder_staffId_fkey" FOREIGN KEY ("staffId") REFERENCES "StaffUser"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SupportMessage" ADD CONSTRAINT "SupportMessage_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES "MemberProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SupportMessage" ADD CONSTRAINT "SupportMessage_staffId_fkey" FOREIGN KEY ("staffId") REFERENCES "StaffUser"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AiScreening" ADD CONSTRAINT "AiScreening_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES "MemberProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AssistedPlan" ADD CONSTRAINT "AssistedPlan_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES "MemberProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AssistedPlan" ADD CONSTRAINT "AssistedPlan_staffId_fkey" FOREIGN KEY ("staffId") REFERENCES "StaffUser"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AssistedLog" ADD CONSTRAINT "AssistedLog_assistedPlanId_fkey" FOREIGN KEY ("assistedPlanId") REFERENCES "AssistedPlan"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AssistedLog" ADD CONSTRAINT "AssistedLog_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES "MemberProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AssistedLog" ADD CONSTRAINT "AssistedLog_staffId_fkey" FOREIGN KEY ("staffId") REFERENCES "StaffUser"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProfileShare" ADD CONSTRAINT "ProfileShare_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES "MemberProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProfileShare" ADD CONSTRAINT "ProfileShare_sentBy_fkey" FOREIGN KEY ("sentBy") REFERENCES "StaffUser"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CallLog" ADD CONSTRAINT "CallLog_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES "MemberProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CallLog" ADD CONSTRAINT "CallLog_staffId_fkey" FOREIGN KEY ("staffId") REFERENCES "StaffUser"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AccessLog" ADD CONSTRAINT "AccessLog_staffId_fkey" FOREIGN KEY ("staffId") REFERENCES "StaffUser"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CrmRecord" ADD CONSTRAINT "CrmRecord_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "MemberProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

