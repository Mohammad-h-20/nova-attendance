-- CreateTable
CREATE TABLE "PayrollWorkshop" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "employer" TEXT NOT NULL DEFAULT '',
    "address" TEXT NOT NULL DEFAULT '',
    "insuranceRate" DOUBLE PRECISION NOT NULL DEFAULT 23,
    "account" TEXT NOT NULL DEFAULT '',
    "logo" TEXT,
    "settings" JSONB NOT NULL DEFAULT '{}',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PayrollWorkshop_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PayrollProfile" (
    "personnelId" TEXT NOT NULL,
    "workshopId" TEXT,
    "dailyWage" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "housing" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "food" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "childAllowance" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "seniority" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "attract" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "otherBenefit" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "details" JSONB NOT NULL DEFAULT '{}',
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PayrollProfile_pkey" PRIMARY KEY ("personnelId")
);

-- CreateTable
CREATE TABLE "PayrollRun" (
    "id" TEXT NOT NULL,
    "workshopId" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "month" INTEGER NOT NULL,
    "gross" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "deductions" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "net" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "insurance" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PayrollRun_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PayrollSlip" (
    "id" TEXT NOT NULL,
    "runId" TEXT NOT NULL,
    "personnelId" TEXT NOT NULL,
    "personnelName" TEXT NOT NULL,
    "personnelCode" TEXT NOT NULL,
    "inputs" JSONB NOT NULL,
    "result" JSONB NOT NULL,
    "gross" DOUBLE PRECISION NOT NULL,
    "deductions" DOUBLE PRECISION NOT NULL,
    "net" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "PayrollSlip_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PayrollAdvance" (
    "id" TEXT NOT NULL,
    "workshopId" TEXT NOT NULL,
    "personnelId" TEXT NOT NULL,
    "personnelName" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "month" INTEGER NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "note" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PayrollAdvance_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PayrollLoan" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "workshopId" TEXT NOT NULL,
    "personnelId" TEXT NOT NULL,
    "personnelName" TEXT NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "interest" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "paidAt" TEXT NOT NULL,
    "installments" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PayrollLoan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PayrollContract" (
    "id" TEXT NOT NULL,
    "workshopId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PayrollContract_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "PayrollWorkshop_code_key" ON "PayrollWorkshop"("code");

-- CreateIndex
CREATE UNIQUE INDEX "PayrollRun_workshopId_year_month_key" ON "PayrollRun"("workshopId", "year", "month");

-- CreateIndex
CREATE INDEX "PayrollSlip_personnelId_idx" ON "PayrollSlip"("personnelId");

-- CreateIndex
CREATE UNIQUE INDEX "PayrollSlip_runId_personnelId_key" ON "PayrollSlip"("runId", "personnelId");

-- CreateIndex
CREATE INDEX "PayrollAdvance_workshopId_year_month_idx" ON "PayrollAdvance"("workshopId", "year", "month");

-- AddForeignKey
ALTER TABLE "PayrollProfile" ADD CONSTRAINT "PayrollProfile_workshopId_fkey" FOREIGN KEY ("workshopId") REFERENCES "PayrollWorkshop"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PayrollRun" ADD CONSTRAINT "PayrollRun_workshopId_fkey" FOREIGN KEY ("workshopId") REFERENCES "PayrollWorkshop"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PayrollSlip" ADD CONSTRAINT "PayrollSlip_runId_fkey" FOREIGN KEY ("runId") REFERENCES "PayrollRun"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PayrollAdvance" ADD CONSTRAINT "PayrollAdvance_workshopId_fkey" FOREIGN KEY ("workshopId") REFERENCES "PayrollWorkshop"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PayrollLoan" ADD CONSTRAINT "PayrollLoan_workshopId_fkey" FOREIGN KEY ("workshopId") REFERENCES "PayrollWorkshop"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PayrollContract" ADD CONSTRAINT "PayrollContract_workshopId_fkey" FOREIGN KEY ("workshopId") REFERENCES "PayrollWorkshop"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

