# ADR-0002 · Fastify 5 como framework de la API

**Estado:** Aceptada · **Registrada:** 2026-12-14

## Contexto

La API atiende a tres tipos de cliente y necesita un servidor HTTP ligero, con buen soporte de TypeScript, validación por schema y logging estructurado.

## Decisión

Fastify 5.x con plugins oficiales (`@fastify/jwt`, `@fastify/cookie`). Los logs usan pino, que es el logger nativo de Fastify (consola legible en desarrollo, archivos JSON con rotación diaria en `logs/`).

## Consecuencias

- Cada módulo es un plugin/función `async (app)` registrada en `server.ts`.
- Los hooks `preHandler` expresan la autorización de forma declarativa por ruta.
- Fastify se integra con OpenAPI mediante `@fastify/swagger`; está pendiente conectarlo a los schemas Zod.
