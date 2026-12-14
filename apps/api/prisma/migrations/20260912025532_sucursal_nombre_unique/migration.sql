/*
  Warnings:

  - A unique constraint covering the columns `[nombre]` on the table `sucursales` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "sucursales_nombre_key" ON "sucursales"("nombre");
