-- CreateTable
CREATE TABLE "Workplace" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "latitude" DOUBLE PRECISION NOT NULL,
    "longitude" DOUBLE PRECISION NOT NULL,
    "radiusMeters" DOUBLE PRECISION NOT NULL,
    "shape" TEXT NOT NULL,
    "wifiBssids" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "devices" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "createdAt" TEXT NOT NULL DEFAULT '',
    "extra" JSONB NOT NULL DEFAULT '{}',

    CONSTRAINT "Workplace_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Shift" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "daysOfWeek" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "startTime" TEXT NOT NULL,
    "endTime" TEXT NOT NULL,
    "hasSecondPeriod" BOOLEAN NOT NULL,
    "secondStartTime" TEXT,
    "secondEndTime" TEXT,
    "hasThirdPeriod" BOOLEAN,
    "thirdStartTime" TEXT,
    "thirdEndTime" TEXT,
    "breakMinutes" DOUBLE PRECISION NOT NULL,
    "floatingMinutes" DOUBLE PRECISION NOT NULL,
    "calendarConfigJson" TEXT,
    "overtimeStartMinutes" DOUBLE PRECISION,
    "overtimeMidMinutes" DOUBLE PRECISION,
    "overtimeEndMinutes" DOUBLE PRECISION,
    "allowedDelayMinutes" DOUBLE PRECISION,
    "allowedEarlyLeaveMinutes" DOUBLE PRECISION,
    "floatingPreShiftMinutes" DOUBLE PRECISION,
    "createdAt" TEXT NOT NULL DEFAULT '',
    "extra" JSONB NOT NULL DEFAULT '{}',

    CONSTRAINT "Shift_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WorkPolicy" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "enforceTimeConstraint" BOOLEAN NOT NULL,
    "year" TEXT NOT NULL,
    "yearlyLeaveCapHours" DOUBLE PRECISION NOT NULL,
    "yearlyLeaveCapMinutes" DOUBLE PRECISION NOT NULL,
    "allowExceedYearlyCap" BOOLEAN NOT NULL,
    "monthlyLeaveCapHours" DOUBLE PRECISION NOT NULL,
    "monthlyLeaveCapMinutes" DOUBLE PRECISION NOT NULL,
    "allowExceedMonthlyCap" BOOLEAN NOT NULL,
    "transferableLeaveHours" DOUBLE PRECISION NOT NULL,
    "transferableLeaveMinutes" DOUBLE PRECISION NOT NULL,
    "mode" TEXT NOT NULL,
    "yearlyMaxHourlyRequests" DOUBLE PRECISION NOT NULL,
    "monthlyMaxHourlyRequests" DOUBLE PRECISION NOT NULL,
    "deadlineDaysAfter" DOUBLE PRECISION NOT NULL,
    "deadlineDaysBefore" DOUBLE PRECISION NOT NULL,
    "minHourlyRequestHours" DOUBLE PRECISION NOT NULL,
    "minHourlyRequestMinutes" DOUBLE PRECISION NOT NULL,
    "maxHourlyRequestHours" DOUBLE PRECISION NOT NULL,
    "maxHourlyRequestMinutes" DOUBLE PRECISION NOT NULL,
    "createdAt" TEXT NOT NULL DEFAULT '',
    "extra" JSONB NOT NULL DEFAULT '{}',

    CONSTRAINT "WorkPolicy_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DepartmentGroup" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "createdAt" TEXT NOT NULL DEFAULT '',
    "extra" JSONB NOT NULL DEFAULT '{}',

    CONSTRAINT "DepartmentGroup_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Project" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "code" TEXT,
    "description" TEXT,
    "createdAt" TEXT NOT NULL DEFAULT '',
    "extra" JSONB NOT NULL DEFAULT '{}',

    CONSTRAINT "Project_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Personnel" (
    "id" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "password" TEXT,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "nationalCode" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "avatar" TEXT,
    "personnelCode" TEXT NOT NULL,
    "workplaceId" TEXT,
    "workplaceName" TEXT,
    "workPolicyId" TEXT,
    "workPolicyName" TEXT,
    "groupId" TEXT,
    "groupName" TEXT,
    "jobTitle" TEXT NOT NULL,
    "shiftId" TEXT,
    "shiftName" TEXT,
    "shiftStartDate" TEXT,
    "shiftEndDate" TEXT,
    "authGps" BOOLEAN NOT NULL,
    "authWifi" BOOLEAN NOT NULL,
    "authDeviceLimit" BOOLEAN NOT NULL,
    "status" TEXT NOT NULL,
    "customFields" JSONB NOT NULL DEFAULT '{}',
    "createdAt" TEXT NOT NULL DEFAULT '',
    "extra" JSONB NOT NULL DEFAULT '{}',

    CONSTRAINT "Personnel_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AttendanceLog" (
    "id" TEXT NOT NULL,
    "personnelId" TEXT NOT NULL,
    "personnelName" TEXT NOT NULL,
    "personnelCode" TEXT NOT NULL,
    "date" TEXT NOT NULL,
    "time" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "method" TEXT NOT NULL,
    "verified2FA" TEXT,
    "workplaceId" TEXT,
    "workplaceName" TEXT,
    "projectId" TEXT,
    "projectName" TEXT,
    "status" TEXT NOT NULL,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "details" TEXT,
    "extra" JSONB NOT NULL DEFAULT '{}',
    "deletedAt" TEXT,

    CONSTRAINT "AttendanceLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Request" (
    "id" TEXT NOT NULL,
    "personnelId" TEXT NOT NULL,
    "personnelName" TEXT NOT NULL,
    "personnelCode" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "startDate" TEXT NOT NULL,
    "endDate" TEXT NOT NULL,
    "startTime" TEXT,
    "endTime" TEXT,
    "reason" TEXT,
    "submitDate" TEXT NOT NULL,
    "reviewedBy" TEXT,
    "reviewComment" TEXT,
    "destination" TEXT,
    "replacementName" TEXT,
    "trafficType" TEXT,
    "workplaceId" TEXT,
    "workplaceName" TEXT,
    "durationMinutes" DOUBLE PRECISION,
    "requiresManagerApproval" BOOLEAN,
    "approvalReason" TEXT,
    "assignedToId" TEXT,
    "assignedToName" TEXT,
    "coordinationNeeds" TEXT,
    "coordinationStatus" TEXT,
    "coordinationComment" TEXT,
    "reviewedAt" TEXT,
    "extra" JSONB NOT NULL DEFAULT '{}',

    CONSTRAINT "Request_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Holiday" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "date" TEXT NOT NULL,
    "year" TEXT NOT NULL,
    "month" TEXT NOT NULL,
    "extra" JSONB NOT NULL DEFAULT '{}',

    CONSTRAINT "Holiday_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Device" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "ip" TEXT NOT NULL,
    "port" DOUBLE PRECISION NOT NULL,
    "serialNumber" TEXT,
    "model" TEXT,
    "status" TEXT NOT NULL,
    "extra" JSONB NOT NULL DEFAULT '{}',

    CONSTRAINT "Device_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CustomFieldDefinition" (
    "id" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "required" BOOLEAN NOT NULL,
    "options" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "extra" JSONB NOT NULL DEFAULT '{}',
    "deletedAt" TEXT,
    "order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "CustomFieldDefinition_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Role" (
    "id" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "mobile" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "expiresAt" TEXT,
    "groupId" TEXT,
    "groupName" TEXT,
    "permissions" JSONB NOT NULL DEFAULT '[]',
    "createdAt" TEXT NOT NULL DEFAULT '',
    "extra" JSONB NOT NULL DEFAULT '{}',

    CONSTRAINT "Role_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ManagedLicense" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "companyName" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "licenseType" TEXT NOT NULL,
    "maxPersonnel" DOUBLE PRECISION NOT NULL,
    "maxInstallations" DOUBLE PRECISION NOT NULL,
    "enabled" BOOLEAN NOT NULL,
    "validUntil" TEXT NOT NULL,
    "issuedAt" TEXT NOT NULL,
    "updatedAt" TEXT NOT NULL,
    "notes" TEXT NOT NULL,
    "installations" JSONB NOT NULL DEFAULT '[]',
    "history" JSONB NOT NULL DEFAULT '[]',
    "extra" JSONB NOT NULL DEFAULT '{}',

    CONSTRAINT "ManagedLicense_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AppSetting" (
    "id" TEXT NOT NULL,
    "value" JSONB NOT NULL,

    CONSTRAINT "AppSetting_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserAccount" (
    "id" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "personnelId" TEXT,
    "systemAdmin" BOOLEAN NOT NULL DEFAULT false,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UserAccount_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Session" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Session_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AuditEvent" (
    "id" TEXT NOT NULL,
    "entity" TEXT NOT NULL,
    "entityId" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "actorName" TEXT NOT NULL,
    "actorRole" TEXT NOT NULL,
    "reason" TEXT NOT NULL,
    "before" JSONB,
    "after" JSONB,
    "at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuditEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Notification" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "requestId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "readAt" TIMESTAMP(3),
    "resolved" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InboxMember" (
    "id" TEXT NOT NULL,
    "personnelId" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "isDefault" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "InboxMember_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VerificationGrant" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "method" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "consumedAt" TIMESTAMP(3),

    CONSTRAINT "VerificationGrant_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PersonnelPhoto" (
    "personnelId" TEXT NOT NULL,
    "image" BYTEA NOT NULL,
    "mime" TEXT NOT NULL,
    "embedding" JSONB NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PersonnelPhoto_pkey" PRIMARY KEY ("personnelId")
);

-- CreateTable
CREATE TABLE "ShiftRevision" (
    "id" TEXT NOT NULL,
    "shiftId" TEXT NOT NULL,
    "effectiveFrom" TEXT NOT NULL,
    "value" JSONB NOT NULL,

    CONSTRAINT "ShiftRevision_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ShiftAssignmentRevision" (
    "id" TEXT NOT NULL,
    "personnelId" TEXT NOT NULL,
    "effectiveFrom" TEXT NOT NULL,
    "value" JSONB NOT NULL,

    CONSTRAINT "ShiftAssignmentRevision_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserPreference" (
    "userId" TEXT NOT NULL,
    "value" JSONB NOT NULL,

    CONSTRAINT "UserPreference_pkey" PRIMARY KEY ("userId")
);

-- CreateTable
CREATE TABLE "MigrationRecord" (
    "id" TEXT NOT NULL,
    "checksum" TEXT NOT NULL,
    "report" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MigrationRecord_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Personnel_username_key" ON "Personnel"("username");

-- CreateIndex
CREATE UNIQUE INDEX "Personnel_nationalCode_key" ON "Personnel"("nationalCode");

-- CreateIndex
CREATE UNIQUE INDEX "Personnel_personnelCode_key" ON "Personnel"("personnelCode");

-- CreateIndex
CREATE UNIQUE INDEX "ManagedLicense_key_key" ON "ManagedLicense"("key");

-- CreateIndex
CREATE UNIQUE INDEX "UserAccount_username_key" ON "UserAccount"("username");

-- CreateIndex
CREATE UNIQUE INDEX "UserAccount_personnelId_key" ON "UserAccount"("personnelId");

-- CreateIndex
CREATE INDEX "AuditEvent_entity_entityId_at_idx" ON "AuditEvent"("entity", "entityId", "at");

-- CreateIndex
CREATE UNIQUE INDEX "Notification_userId_requestId_key" ON "Notification"("userId", "requestId");

-- CreateIndex
CREATE UNIQUE INDEX "InboxMember_personnelId_category_key" ON "InboxMember"("personnelId", "category");

-- CreateIndex
CREATE INDEX "ShiftRevision_shiftId_effectiveFrom_idx" ON "ShiftRevision"("shiftId", "effectiveFrom");

-- CreateIndex
CREATE INDEX "ShiftAssignmentRevision_personnelId_effectiveFrom_idx" ON "ShiftAssignmentRevision"("personnelId", "effectiveFrom");

-- AddForeignKey
ALTER TABLE "Personnel" ADD CONSTRAINT "Personnel_workplaceId_fkey" FOREIGN KEY ("workplaceId") REFERENCES "Workplace"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Personnel" ADD CONSTRAINT "Personnel_shiftId_fkey" FOREIGN KEY ("shiftId") REFERENCES "Shift"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Personnel" ADD CONSTRAINT "Personnel_workPolicyId_fkey" FOREIGN KEY ("workPolicyId") REFERENCES "WorkPolicy"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Personnel" ADD CONSTRAINT "Personnel_groupId_fkey" FOREIGN KEY ("groupId") REFERENCES "DepartmentGroup"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AttendanceLog" ADD CONSTRAINT "AttendanceLog_personnelId_fkey" FOREIGN KEY ("personnelId") REFERENCES "Personnel"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Request" ADD CONSTRAINT "Request_personnelId_fkey" FOREIGN KEY ("personnelId") REFERENCES "Personnel"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Session" ADD CONSTRAINT "Session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "UserAccount"("id") ON DELETE CASCADE ON UPDATE CASCADE;
