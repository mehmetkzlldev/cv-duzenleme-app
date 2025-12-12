-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Cv" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "rawData" TEXT NOT NULL,
    "generatedText" TEXT NOT NULL,
    "tags" TEXT NOT NULL DEFAULT '[]',
    "isFavorite" BOOLEAN NOT NULL DEFAULT false,
    "language" TEXT DEFAULT 'tr',
    "style" TEXT,
    "level" TEXT,
    "targetRole" TEXT,
    "isPublic" BOOLEAN NOT NULL DEFAULT false,
    "publicId" TEXT,
    CONSTRAINT "Cv_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_Cv" ("createdAt", "generatedText", "id", "isFavorite", "language", "level", "rawData", "style", "tags", "targetRole", "title", "updatedAt", "userId") SELECT "createdAt", "generatedText", "id", "isFavorite", "language", "level", "rawData", "style", "tags", "targetRole", "title", "updatedAt", "userId" FROM "Cv";
DROP TABLE "Cv";
ALTER TABLE "new_Cv" RENAME TO "Cv";
CREATE UNIQUE INDEX "Cv_publicId_key" ON "Cv"("publicId");
CREATE INDEX "Cv_userId_idx" ON "Cv"("userId");
CREATE INDEX "Cv_isFavorite_idx" ON "Cv"("isFavorite");
CREATE INDEX "Cv_publicId_idx" ON "Cv"("publicId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
