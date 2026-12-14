# ADR-0003 · Prisma 7.10 fijado, con driver adapter

**Estado:** Aceptada · **Registrada:** 2026-12-14

## Contexto

El `latest` de Prisma resolvió a la 8.0.0-rc, que arrastra paquetes de aprovisionamiento en la nube (`@prisma/composer`, Alchemy) que el proyecto no quiere, con descargas pesadas. Además Prisma 7 cambió varias cosas respecto a los tutoriales.

## Decisión

Se usa Prisma **7.10.0** (CLI fijada de forma exacta) con PostgreSQL y `@prisma/adapter-pg`. El cliente se genera en `src/generated/prisma` (no se commitea), la URL de la base vive solo en `prisma.config.ts` y `PrismaClient` se construye siempre con un adapter. No se usa `prisma init` (falla en esta versión): los archivos se escriben a mano.

## Consecuencias

- Actualizar Prisma es una decisión consciente, no un efecto de `pnpm update`.
- Todo archivo nuevo que necesite Prisma importa `lib/prisma.ts`; nadie instancia su propio cliente (salvo el seed).
- `postinstall` ejecuta `prisma generate` para que un clon nuevo no quede roto.
- Pendiente: fijar también `@prisma/client` a la versión exacta.
