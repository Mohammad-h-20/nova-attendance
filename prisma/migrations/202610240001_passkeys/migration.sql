CREATE TABLE "PasskeyCredential" (
 "id" TEXT NOT NULL PRIMARY KEY,
 "userId" TEXT NOT NULL,
 "rpId" TEXT NOT NULL,
 "publicKey" BYTEA NOT NULL,
 "counter" BIGINT NOT NULL DEFAULT 0,
 "transports" TEXT[] DEFAULT ARRAY[]::TEXT[],
 "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT "PasskeyCredential_userId_fkey" FOREIGN KEY ("userId") REFERENCES "UserAccount"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "PasskeyCredential_userId_rpId_idx" ON "PasskeyCredential"("userId","rpId");
CREATE TABLE "PasskeyChallenge" (
 "id" TEXT NOT NULL PRIMARY KEY,
 "userId" TEXT NOT NULL,
 "kind" TEXT NOT NULL,
 "origin" TEXT NOT NULL,
 "rpId" TEXT NOT NULL,
 "challenge" TEXT NOT NULL,
 "expiresAt" TIMESTAMP(3) NOT NULL,
 "consumedAt" TIMESTAMP(3),
 CONSTRAINT "PasskeyChallenge_userId_fkey" FOREIGN KEY ("userId") REFERENCES "UserAccount"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "PasskeyChallenge_userId_expiresAt_idx" ON "PasskeyChallenge"("userId","expiresAt");
