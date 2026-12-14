# 00 · Visión general

## Qué es

**grooming_suite** es un sistema de gestión para negocios de estética canina: clientes y mascotas,
agenda de citas, punto de venta e inventario, visitas a domicilio, reportes. Es un proyecto de
portafolio con calidad de producción, no un desarrollo para un cliente real.

El nombre **grooming_suite** es el nombre genérico del producto. Cuando un negocio lo adopte, el
nombre visible, el logo y los colores se cambian por **variables de entorno** (ver
[Branding](#branding-personalizable)), no tocando el código.

## Estado actual

| Módulo | Modelo de datos | API | Interfaz |
|---|---|---|---|
| Autenticación y permisos | ✅ | ✅ login, refresh, logout | — |
| Clientes | ✅ | ✅ CRUD con soft delete | — |
| Mascotas | ✅ | ⏳ rutas pendientes (anidadas bajo cliente) | — |
| Citas | ✅ | ⏳ pendiente | — |
| Punto de venta, inventario | ⏳ | ⏳ | — |
| Reportes | ⏳ | ⏳ | — |
| Web (Angular + PrimeNG) | — | — | ⏳ sin crear |
| Móvil Android (Ionic + Capacitor) | — | — | ⏳ sin crear |
| iOS nativo | — | — | ⏳ repo aparte, cliente Swift generado desde OpenAPI |

✅ implementado · ⏳ pendiente

## Stack

| Capa | Tecnología | Versión |
|---|---|---|
| Runtime | Node.js | ≥ 20 (`engines` del `package.json` raíz) |
| Gestor de paquetes | pnpm (workspaces) | 12 (reescritura en Rust) |
| Lenguaje | TypeScript | 7.0.2 |
| API | Fastify | 5.x |
| Base de datos | PostgreSQL | nativo, base `grooming_suite` |
| ORM | Prisma + `@prisma/adapter-pg` | CLI 7.10.0 fijo |
| Validación | Zod | 4.5.x, solo en `packages/shared` |
| Contraseñas | Argon2id (`argon2`) | — |
| Tokens | `@fastify/jwt` + `@fastify/cookie` | 10.2.1 / 11.x |
| Logs | pino, pino-pretty (dev), pino-roll | — |
| Web (planeado) | Angular + PrimeNG | TypeScript propio del CLI de Angular |
| Móvil (planeado) | Ionic + Capacitor (Android) | — |

## Mapa del monorepo

```
grooming-suite/
├─ apps/
│  ├─ api/            Backend Fastify  (activo)
│  ├─ web/            Angular + PrimeNG  (sin crear)
│  └─ mobile/         Ionic + Capacitor Android  (sin crear)
├─ packages/
│  └─ shared/         Schemas Zod y tipos compartidos
├─ docs/              Esta documentación
├─ pnpm-workspace.yaml
└─ tsconfig.base.json
```

Estructura interna de `apps/api`:

```
apps/api/
├─ prisma/
│  ├─ schema.prisma          Modelos
│  ├─ migrations/            Historial de migraciones
│  └─ seed.ts                Datos base (sucursal, roles, admin)
├─ prisma.config.ts          URL de la base y ubicación de migraciones/seed
├─ src/
│  ├─ server.ts              Arranque, plugins, rutas
│  ├─ config/branding.ts     Branding desde variables de entorno
│  ├─ lib/prisma.ts          Cliente Prisma único (con adapter)
│  ├─ generated/prisma/      Cliente generado (no se commitea)
│  └─ modules/
│     ├─ auth/               routes, hooks, password, refresh-token, types
│     └─ clientes/           routes
└─ docs/postman/             Colección y environment de Postman
```

## Branding personalizable

`GET /config/branding` devuelve el nombre, el logo y los colores. Los valores salen de variables de
entorno y se validan con `BrandingSchema` (de `packages/shared`):

| Variable | Por defecto |
|---|---|
| `APP_NAME` | `Grooming Suite` |
| `APP_LOGO_URL` | vacío (sin logo) |
| `APP_PRIMARY_COLOR` | `#4F46E5` |
| `APP_SECONDARY_COLOR` | `#22C55E` |

Los clientes (web y móvil) consultan este endpoint al iniciar para aplicar el tema.

## Dónde seguir

- ¿Querés levantarlo? → [02 · Entorno de desarrollo](02-entorno-de-desarrollo.md)
- ¿Querés entender cómo encaja? → [01 · Arquitectura](01-arquitectura.md)
- ¿Por qué se hizo así? → [ADR](adr/)
