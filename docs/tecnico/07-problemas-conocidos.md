# 07 · Problemas conocidos

Dos partes: **gotchas de las herramientas** (cosas que sorprenden y ya resolvimos) y **deuda
técnica abierta** (cosas que sabemos que faltan). Cuando algo se arregla, se borra de aquí.

## Gotchas de las herramientas

### Prisma 7

| Síntoma | Causa | Qué hacer |
|---|---|---|
| `prisma init` falla con `definePrismaConfig is not a function` | Esa función es de Prisma 8; el comando está roto en 7.x | No lo uses. `prisma.config.ts` y `schema.prisma` están escritos a mano |
| `@prisma/client` no exporta `PrismaClient` | El generador tiene `output` explícito (`src/generated/prisma`) | Importá desde `../generated/prisma`, nunca de `@prisma/client` |
| `PrismaClient was instantiated without any options` | Prisma 7 exige un *driver adapter* | `new PrismaClient({ adapter })` con `PrismaPg`. Ya está en `lib/prisma.ts` |
| La URL de la base no se lee del schema | En Prisma 7 vive solo en `prisma.config.ts` | Usá `defineConfig` de `prisma/config` |
| `prisma.x.upsert({ where: { campoNuevo } })` rechaza el campo | El cliente generado está desactualizado tras cambiar el schema | `prisma generate` |
| El seed cambia la contraseña pero el login sigue con la vieja | `upsert` con `update: {}` no toca registros existentes | Poné en `update` lo mismo que en `create` |
| Instalación nueva rota | Faltaba el cliente generado | El script `postinstall` ejecuta `prisma generate` |
| `prisma@latest` instala 8.0.0-rc | Arrastra paquetes de aprovisionamiento en la nube que no queremos | CLI fijado en `7.10.0` (ver [ADR-0003](adr/0003-prisma-7-fijado-con-driver-adapter.md)) |

### pnpm 12

- **Instalación en Windows con nvm:** si `corepack` deja *shims* rotos (`EEXIST`), ejecutá
  `corepack disable` y instalá con `npm i -g pnpm`.
- **`pnpm add --workspace` ya no existe.** Para depender de un paquete local, escribí
  `"@grooming-suite/shared": "workspace:*"` a mano en el `package.json` y corré `pnpm install`.
- **Scripts de build:** `pnpm approve-builds` escribe `allowBuilds` en `pnpm-workspace.yaml`. Se
  revisa paquete por paquete; no se aprueba en bloque.
- **Sin scripts en el `package.json` raíz:** todo se corre con
  `pnpm --filter @grooming-suite/api <script>`.

### TypeScript y módulos

- **`packages/shared` necesita `"type": "module"`.** Sin eso la API falla al importar
  `BrandingSchema` por incompatibilidad ESM/CommonJS.
- **Las importaciones relativas terminan en `.js`** (ESM con `NodeNext`), aunque el archivo sea `.ts`.
- **TypeScript 7.0.2** (compilador nativo) es el de la API. Angular necesitará su propia versión
  hasta que su compilador de plantillas soporte TS 7.1+; `apps/web` gestionará su TypeScript por
  separado y es intencional.

### Datos y entorno

- El `id` de la sucursal es un `cuid` y cambia al reiniciar la base. Un `sucursalId` fijo en el seed
  (`sucursal-principal`) provocó un `500 Invalid cuid` al crear clientes; ahora la sucursal se
  busca por su `nombre`, que es único.
- Con `secure: true` la cookie del refresh token no se guarda en `localhost` sin HTTPS; por eso es
  `secure: !isDev`.
- Git en Windows con finales de línea CRLF: si las herramientas ven archivos "modificados" que no
  tocaste, es el `core.autocrlf`; usá `git -c core.autocrlf=true status`.

## Deuda técnica y límites conocidos

Ordenados por importancia. El estado de cada punto es **abierto** salvo que se indique otra cosa.

### Seguridad y autorización

1. **Las rutas con `:id` no aíslan por sucursal.** `GET /clientes/:id` devuelve cualquier cliente,
   incluso de otra sucursal y **aunque esté desactivado** (`activo: false`). `PATCH` y `DELETE`
   tampoco verifican la sucursal. Solución prevista: buscar con `{ id, activo: true, sucursalId }`
   y responder `404` si no coincide.
2. **`POST /auth/refresh` no verifica `usuario.activo`.** Un usuario desactivado conserva sesión
   mientras renueve el token. Hay que revocar sus refresh tokens al desactivarlo y comprobar el
   estado al renovar.
3. **Sin límite de intentos de login** (`@fastify/rate-limit`). Hoy se puede probar contraseñas sin
   freno.
4. **La rotación del refresh token no es transaccional.** Dos renovaciones simultáneas con el mismo
   token podrían ambas tener éxito. Se arregla envolviendo la verificación, revocación y emisión en
   una transacción.
5. **Sin CORS configurado** (`@fastify/cors`). Hace falta antes de conectar `apps/web`.
6. **Sin rotación de `JWT_SECRET`.** Cambiarlo invalida todas las sesiones activas.
7. **El seed contiene una contraseña de administrador fija.** Es de desarrollo, pero conviene
   leerla de una variable (`SEED_ADMIN_PASSWORD`) para que no esté en el código.

### Comportamiento de la API

8. **Los errores de validación devuelven `500` en vez de `400`.** `Schema.parse()` lanza un
   `ZodError` que nadie captura. Solución: un `setErrorHandler` global que convierta `ZodError` en
   `400` con el detalle de los campos.
9. **`login` no devuelve el `sucursalId`** y el `usuario` solo trae `id`, `nombre`, `email`, `rol`.
10. **Refresh token por cuerpo para móviles: no implementado.** Hoy solo se entrega por cookie.
11. **No hay endpoints de usuarios, roles ni sucursales,** ni cambio/recuperación de contraseña.
12. **Mascotas y citas:** existen los modelos y los schemas, pero no las rutas.

### Calidad y operación

13. **Sin pruebas automatizadas ni CI.** Las pruebas se hacen con la colección Postman. Pendiente
    la decisión de usar `fastify.inject` y GitHub Actions.
14. **Sin documentación OpenAPI generada.** Necesaria también para el cliente Swift de iOS.
15. **`@prisma/client` está con `^7.10.0`** mientras la CLI `prisma` está fija en `7.10.0`. Conviene
    fijar ambos al mismo valor exacto.
16. **`seed.ts`:** los `upsert` de roles están sueltos a nivel de módulo, fuera de `main()`, y el
    rol Groomer aparece dos veces con permisos distintos (el de `main()` queda sin efecto porque su
    `update` está vacío). Hay que unificarlos dentro de `main()`.
17. **Sin decisión sobre logs centralizados** (hoy: archivos locales con rotación diaria).
