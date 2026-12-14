# 01 · Arquitectura

## Vista general

Un solo repositorio (monorepo pnpm) con tres tipos de cliente que hablan con la misma API. Los
schemas de validación viven en un paquete compartido para que el contrato sea uno solo.

```mermaid
flowchart LR
  subgraph clientes["Clientes"]
    web["apps/web<br/>Angular + PrimeNG"]
    mobile["apps/mobile<br/>Ionic + Capacitor"]
    ios["iOS nativo<br/>repo aparte"]
  end

  subgraph monorepo["Monorepo"]
    shared["packages/shared<br/>schemas Zod + tipos"]
    api["apps/api<br/>Fastify 5"]
  end

  db[("PostgreSQL<br/>grooming_suite")]

  web -->|HTTPS + JWT| api
  mobile -->|HTTPS + JWT| api
  ios -->|HTTPS + JWT| api
  api --> db
  api -.->|importa| shared
  web -.->|importa| shared
  mobile -.->|importa| shared
```

Línea continua: llamada en tiempo de ejecución. Línea punteada: dependencia de código. El cliente
iOS no importa `shared` (es Swift); usará un cliente generado desde la especificación OpenAPI.

## Capas dentro de `apps/api`

```mermaid
flowchart TB
  req["Request HTTP"] --> hooks["preHandler: authenticate<br/>y requirePermission"]
  hooks --> route["Handler de ruta<br/>modules/*/routes.ts"]
  route --> zod["Validación con schema Zod<br/>de @grooming-suite/shared"]
  zod --> prisma["Prisma Client<br/>lib/prisma.ts"]
  prisma --> pg[("PostgreSQL")]
```

| Capa | Responsabilidad | Dónde |
|---|---|---|
| Arranque | Plugins (cookie, jwt), registro de rutas, logs | `src/server.ts` |
| Autorización | Verificar JWT y permisos antes del handler | `modules/auth/hooks.ts` |
| Rutas | Un archivo `routes.ts` por módulo; orquesta, no contiene reglas complejas | `modules/*/routes.ts` |
| Validación | Los schemas **no** se definen en la API: se importan de `shared` | `@grooming-suite/shared` |
| Acceso a datos | Una única instancia de Prisma Client | `src/lib/prisma.ts` |

Hoy los handlers acceden a Prisma directamente. Cuando un módulo crezca (citas, POS), la lógica de
negocio se extraerá a un servicio por módulo; hasta entonces no se agrega la capa por adelantado.

## Flujo de una request protegida

Ejemplo: `POST /clientes`.

```mermaid
sequenceDiagram
  participant C as Cliente
  participant F as Fastify
  participant H as Hooks de auth
  participant R as Handler clientes
  participant P as Prisma
  C->>F: POST /clientes + Authorization Bearer
  F->>H: authenticate (jwtVerify)
  alt token ausente o inválido
    H-->>C: 401 No autenticado
  end
  F->>H: requirePermission clientes.crear
  alt sin el permiso
    H-->>C: 403 No tenés permiso para esta acción
  end
  F->>R: handler
  R->>R: CreateClienteSchema.parse(body)
  R->>P: cliente.create con registradoPorId del token
  P-->>R: cliente creado
  R-->>C: 201 + cliente
```

## Convenciones de módulo

Un módulo nuevo (por ejemplo `mascotas`) se agrega así:

1. Schemas en `packages/shared/src/schemas/` y export en `index.ts`.
2. `apps/api/src/modules/<modulo>/routes.ts` exportando `<modulo>Routes(app)`.
3. Cada ruta lleva `preHandler: [authenticate, requirePermission('<recurso>.<accion>')]`.
4. Registro en `server.ts` con `await app.register(<modulo>Routes)`.
5. Permisos nuevos en el vocabulario (ver [05](05-autenticacion-y-permisos.md#vocabulario-de-permisos)) y en el seed.
6. Requests en la colección Postman y documentación en el mismo PR.

Las importaciones relativas terminan en `.js` (ESM con `moduleResolution: NodeNext`), aunque el
archivo fuente sea `.ts`.

## Modelo de datos (resumen)

```mermaid
erDiagram
  SUCURSAL ||--o{ USUARIO : emplea
  SUCURSAL ||--o{ CLIENTE : atiende
  SUCURSAL ||--o{ CITA : agenda
  ROL ||--o{ USUARIO : define
  USUARIO ||--o{ REFRESH_TOKEN : posee
  USUARIO ||--o{ CLIENTE : registra
  USUARIO ||--o{ CITA : "asignada a"
  CLIENTE ||--o{ MASCOTA : tiene
  CLIENTE ||--o{ CITA : solicita
  MASCOTA ||--o{ CITA : recibe
```

El detalle de campos, índices y enums irá en `03 · Base de datos`; mientras tanto la fuente de
verdad es `apps/api/prisma/schema.prisma`.

## Despliegue

Pendiente de definir. El plan es publicar desde GitHub; cuando se decida (CI/CD con GitHub
Actions, hosting, proxy inverso), se documenta en un documento `08 · Despliegue`.
