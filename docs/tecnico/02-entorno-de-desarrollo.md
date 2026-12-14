# 02 · Entorno de desarrollo

## Requisitos

| Herramienta | Versión | Notas |
|---|---|---|
| Node.js | ≥ 20 | Si usás nvm en Windows, instalá pnpm con `npm i -g pnpm` (ver [07](07-problemas-conocidos.md#pnpm-12)) |
| pnpm | 12 | Usa `pnpm-workspace.yaml` con `allowBuilds` |
| PostgreSQL | instalación nativa | Una base vacía llamada `grooming_suite` |
| Git | cualquiera reciente | — |

## Puesta en marcha desde cero

```bash
# 1. Clonar y entrar
git clone https://github.com/DryMemoG/grooming-suite.git
cd grooming-suite

# 2. Variables de entorno de la API
cp apps/api/.env.example apps/api/.env
#    Editá apps/api/.env: DATABASE_URL y JWT_SECRET (ver abajo)

# 3. Dependencias (dispara `prisma generate` por el postinstall)
pnpm install

# 4. Crear las tablas
pnpm --filter @grooming-suite/api exec prisma migrate dev

# 5. Cargar datos base (sucursal, roles, usuario admin)
pnpm --filter @grooming-suite/api exec prisma db seed

# 6. Levantar la API con recarga automática
pnpm --filter @grooming-suite/api dev
```

Verificación: `GET http://localhost:3000/health` debe responder `{"status":"ok"}`.

> En el primer `pnpm install`, pnpm puede pedir aprobar scripts de build. Los paquetes que
> necesitan compilar están declarados en `pnpm-workspace.yaml` bajo `allowBuilds`
> (`@prisma/engines`, `argon2`, `esbuild`, `prisma`). Revisá cada uno antes de aprobar; no uses
> aprobaciones masivas.

## Variables de entorno (`apps/api/.env`)

| Variable | Obligatoria | Ejemplo / valor por defecto | Para qué sirve |
|---|---|---|---|
| `DATABASE_URL` | Sí | `postgresql://usuario:clave@localhost:5432/grooming_suite` | Conexión a PostgreSQL |
| `JWT_SECRET` | Sí | cadena aleatoria larga | Firma de los access tokens. El servidor **no arranca** si falta |
| `PORT` | No | `3000` | Puerto HTTP |
| `NODE_ENV` | No | vacío = desarrollo | `production` activa cookie `secure` y desactiva `pino-pretty` |
| `LOG_LEVEL` | No | `info` | Nivel de log de pino |
| `APP_NAME` | No | `Grooming Suite` | Branding |
| `APP_LOGO_URL` | No | vacío | Branding |
| `APP_PRIMARY_COLOR` | No | `#4F46E5` | Branding |
| `APP_SECONDARY_COLOR` | No | `#22C55E` | Branding |

Generar un `JWT_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Nunca reutilices un secreto de un ejemplo ni de otro ambiente. `.env` está en `.gitignore`; solo
`.env.example` se commitea, y sin valores reales.

## Datos de prueba (seed)

`prisma db seed` crea, de forma idempotente (se puede correr más de una vez):

- La sucursal **Sucursal Principal** (se busca por nombre, que es único).
- Los roles **Administrador** (`*`) y **Groomer**.
- Un usuario administrador de desarrollo; su email y contraseña están en
  `apps/api/prisma/seed.ts`. **Es solo para desarrollo local**: cambiala si la base es accesible
  desde otra máquina.

El `id` de la sucursal es un `cuid` generado por Prisma y **cambia si reiniciás la base**. Lo vas a
necesitar para crear clientes (`sucursalId`); consultalo con `prisma studio` (tabla `sucursales`) o decodificando el `accessToken`, que lo trae en el campo `sucursalId`.

## Comandos útiles

| Acción | Comando |
|---|---|
| Levantar la API | `pnpm --filter @grooming-suite/api dev` |
| Compilar | `pnpm --filter @grooming-suite/api build` |
| Ejecutar lo compilado | `pnpm --filter @grooming-suite/api start` |
| Regenerar Prisma Client | `pnpm --filter @grooming-suite/api exec prisma generate` |
| Nueva migración | `pnpm --filter @grooming-suite/api exec prisma migrate dev --name <nombre>` |
| Explorar la base | `pnpm --filter @grooming-suite/api exec prisma studio` |

### Reiniciar la base de desarrollo

Si la base queda en mal estado o cambiaste algo que el seed no pisa (ver el `upsert` en
[07](07-problemas-conocidos.md#prisma-7)):

```bash
pnpm --filter @grooming-suite/api exec prisma migrate reset
pnpm --filter @grooming-suite/api exec prisma db seed
```

`migrate reset` **borra todos los datos** de la base de desarrollo y reaplica las migraciones. En
Prisma 7 el seed ya no se ejecuta automáticamente, por eso se corre aparte.

## Logs

- En desarrollo: salida legible en consola (`pino-pretty`) más archivo.
- Siempre: JSON con rotación diaria en `apps/api/logs/api.log` (carpeta ignorada por git).

## Probar la API

La colección de Postman está en `apps/api/docs/postman/`: importá la colección y el environment,
y completá `adminPassword` y `sucursalId` en el environment. Cada request incluye tests.
Detalle en el [README de la API](../../apps/api/README.md#probar-la-api).
