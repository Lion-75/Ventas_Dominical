/*
  Warnings:

  - Added the required column `contrasena` to the `Vendedor` table without a default value. This is not possible if the table is not empty.
  - Added the required column `correo` to the `Vendedor` table without a default value. This is not possible if the table is not empty.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Vendedor" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nombre" TEXT NOT NULL,
    "correo" TEXT NOT NULL,
    "contrasena" TEXT NOT NULL,
    "telefono" TEXT,
    "rol" TEXT NOT NULL DEFAULT 'vendedor'
);
INSERT INTO "new_Vendedor" ("id", "nombre", "telefono") SELECT "id", "nombre", "telefono" FROM "Vendedor";
DROP TABLE "Vendedor";
ALTER TABLE "new_Vendedor" RENAME TO "Vendedor";
CREATE UNIQUE INDEX "Vendedor_correo_key" ON "Vendedor"("correo");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
