-- CreateTable
CREATE TABLE "OfficeCompany" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "settings" JSONB NOT NULL,
    "serial" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "OfficeCompany_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OfficeRecord" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "dossier" TEXT,
    "personnelId" TEXT,
    "code" TEXT,
    "identity" TEXT,
    "title" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "fields" JSONB NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "OfficeRecord_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OfficeFile" (
    "id" TEXT NOT NULL,
    "recordId" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "content" BYTEA NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "OfficeFile_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "OfficeRecord_companyId_kind_dossier_idx" ON "OfficeRecord"("companyId", "kind", "dossier");

-- CreateIndex
CREATE UNIQUE INDEX "OfficeRecord_companyId_code_key" ON "OfficeRecord"("companyId", "code");

-- CreateIndex
CREATE UNIQUE INDEX "OfficeRecord_companyId_identity_key" ON "OfficeRecord"("companyId", "identity");

-- CreateIndex
CREATE UNIQUE INDEX "OfficeRecord_companyId_personnelId_key" ON "OfficeRecord"("companyId", "personnelId");

-- CreateIndex
CREATE UNIQUE INDEX "OfficeFile_recordId_version_key" ON "OfficeFile"("recordId", "version");

-- AddForeignKey
ALTER TABLE "OfficeRecord" ADD CONSTRAINT "OfficeRecord_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "OfficeCompany"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OfficeFile" ADD CONSTRAINT "OfficeFile_recordId_fkey" FOREIGN KEY ("recordId") REFERENCES "OfficeRecord"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

