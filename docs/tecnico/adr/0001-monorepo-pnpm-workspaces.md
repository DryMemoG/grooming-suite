# ADR-0001 · Monorepo con pnpm workspaces

**Estado:** Aceptada · **Registrada:** 2026-12-14

## Contexto

Hay cuatro piezas que comparten contrato: API, web Angular, móvil Android y (aparte) iOS. Las tres primeras son TypeScript y deben validar los mismos datos. Mantenerlas en repos separados obligaría a publicar y versionar un paquete de schemas para cada cambio.

## Decisión

Un solo repositorio con pnpm workspaces: `apps/api`, `apps/web`, `apps/mobile` y `packages/shared`. La app iOS nativa vive en un repo **aparte** (no es JavaScript) y consume un cliente Swift generado desde OpenAPI.

## Consecuencias

- Un cambio de contrato (schema) y sus consumidores van en el mismo PR.
- `apps/web` gestiona su propia versión de TypeScript (Angular), distinta de la de la API: el monorepo lo permite.
- Hay que aprobar los scripts de build de cada paquete (`allowBuilds`) y el flujo de CI deberá filtrar por paquete cuando exista.
