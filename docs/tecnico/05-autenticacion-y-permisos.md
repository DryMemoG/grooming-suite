# 05 · Autenticación y permisos

Código: `apps/api/src/modules/auth/`. Decisiones de fondo en
[ADR-0004](adr/0004-jwt-y-refresh-token-rotativo.md), [ADR-0005](adr/0005-hash-de-contrasenas-y-tokens.md)
y [ADR-0006](adr/0006-permisos-granulares-en-el-rol.md).

## Resumen

| Elemento | Valor |
|---|---|
| Access token | JWT firmado (HS256 por defecto de `@fastify/jwt`), vence a los **15 minutos**, expiración absoluta (no se renueva sola) |
| Dónde viaja | Header `Authorization: Bearer <token>`; el cliente lo guarda **en memoria**, nunca en `localStorage` |
| Refresh token | Cadena aleatoria de 64 bytes (128 caracteres hex), opaca, vence a los **30 días** |
| Dónde se guarda | En la base solo su **hash SHA-256** (`refresh_tokens.tokenHash`); el valor real solo lo conoce el cliente |
| Entrega al cliente web | Cookie `refreshToken`: `httpOnly`, `sameSite=strict`, `path=/auth`, `secure` en producción |
| Contraseñas | Argon2id: `memoryCost` 19456 KiB, `timeCost` 2, `parallelism` 1 (parámetros mínimos recomendados por OWASP) |

## Contenido del access token

```json
{ "sub": "<id del usuario>", "rol": "Administrador", "sucursalId": "<id o ausente>", "permisos": ["*"] }
```

Los permisos viajan **dentro del token**, así que verificar un permiso no consulta la base. La otra
cara: si cambiás los permisos de un rol, los tokens ya emitidos conservan los viejos hasta que
vencen (máximo 15 minutos) o hasta el siguiente refresh.

## Endpoints

| Método y ruta | Cuerpo | Respuesta correcta | Errores |
|---|---|---|---|
| `POST /auth/login` | `{ email, password }` | `200 { accessToken, usuario: { id, nombre, email, rol } }` + cookie | `401 Credenciales inválidas` |
| `POST /auth/refresh` | ninguno (usa la cookie) | `200 { accessToken }` + cookie rotada | `401 No hay refresh token`, `401 Refresh token inválido o revocado` |
| `POST /auth/logout` | ninguno (usa la cookie) | `200 { status: "ok" }` y cookie borrada | — (siempre responde 200) |

Un email inexistente, un usuario inactivo y una contraseña incorrecta devuelven **el mismo**
mensaje y estado, para que no se pueda averiguar qué emails están registrados.

## Flujos

### Inicio de sesión

```mermaid
sequenceDiagram
  participant C as Cliente web
  participant A as API
  participant DB as PostgreSQL
  C->>A: POST /auth/login {email, password}
  A->>DB: buscar usuario por email, con su rol
  A->>A: verificar contraseña con Argon2id
  A->>A: firmar JWT (15 min) con sub, rol, sucursalId y permisos
  A->>DB: guardar hash SHA-256 del refresh token nuevo
  A-->>C: 200 {accessToken, usuario} + Set-Cookie refreshToken
  Note over C: guarda el accessToken en memoria
```

### Renovación con rotación y detección de reuso

```mermaid
flowchart TD
  start["POST /auth/refresh con la cookie"] --> hay{"¿hay cookie?"}
  hay -- no --> e1["401 No hay refresh token"]
  hay -- sí --> buscar["Buscar por hash SHA-256"]
  buscar --> existe{"¿existe?"}
  existe -- no --> inv["401 inválido o revocado + borrar cookie"]
  existe -- sí --> vigente{"¿vigente?<br/>sin revocar y sin vencer"}
  vigente -- no --> robo["REUSO DETECTADO:<br/>revocar TODOS los refresh tokens<br/>activos del usuario"]
  robo --> inv
  vigente -- sí --> rotar["Revocar el token usado<br/>y emitir uno nuevo"]
  rotar --> ok["200 nuevo accessToken + cookie rotada"]
```

Cada token sirve **una sola vez**. Si alguien presenta un token que ya fue usado o revocado, se
asume que fue copiado: se cierran todas las sesiones de ese usuario y debe iniciar sesión de nuevo.
Esto limita el daño de un refresh token robado a, como máximo, una renovación.

### Cierre de sesión

`POST /auth/logout` revoca el refresh token presentado (si existe) y borra la cookie. El access
token **no se puede invalidar** (es sin estado): sigue siendo válido hasta que vence, por eso su
duración es corta.

## Cookie del refresh token

| Atributo | Valor | Por qué |
|---|---|---|
| `httpOnly` | sí | El JavaScript de la página no puede leerla (mitiga robo por XSS) |
| `sameSite` | `strict` | No se envía en peticiones desde otros sitios (mitiga CSRF) |
| `path` | `/auth` | Solo viaja a las rutas de autenticación, no a toda la API |
| `secure` | `!isDev` | `true` en producción. En `localhost` sin HTTPS una cookie `secure` se descarta en silencio y el refresh "no funciona" sin ningún error |
| `maxAge` | 30 días | Igual a la vida del token |

Los clientes móviles no usan cookies: está previsto que reciban el refresh token en el cuerpo de la
respuesta y lo guarden en Keychain (iOS) o Keystore (Android). **Esa variante aún no está
implementada** (ver [07](07-problemas-conocidos.md#deuda-tecnica-y-limites-conocidos)).

## Autorización: permisos por rol

Cada rol tiene una lista de permisos (`roles.permisos`, arreglo de texto). Una ruta se protege con
dos *hooks* en `preHandler`:

```ts
app.post('/clientes', {
  preHandler: [authenticate, requirePermission('clientes.crear')],
}, handler);
```

| Hook | Qué hace | Si falla |
|---|---|---|
| `authenticate` | Verifica el JWT del header y deja el payload en `request.user` | `401 { error: "No autenticado" }` |
| `requirePermission(p)` | Pasa si `permisos` incluye `p` o incluye `*` | `403 { error: "No tenés permiso para esta acción" }` |

El comodín `*` es del rol Administrador. El orden importa: `authenticate` debe ir antes de
`requirePermission`.

### Vocabulario de permisos

Formato `recurso.accion`, en minúsculas y en español.

| Permiso | Estado |
|---|---|
| `clientes.ver`, `clientes.crear`, `clientes.editar`, `clientes.eliminar` | En uso |
| `mascotas.ver`, `mascotas.crear`, `mascotas.editar`, `mascotas.eliminar` | Definidos, rutas pendientes |
| `citas.ver`, `citas.editar` | Definidos, rutas pendientes |

### Roles iniciales (seed)

| Rol | Permisos |
|---|---|
| Administrador | `*` |
| Groomer | `clientes.ver`, `mascotas.ver`, `citas.ver`, `citas.editar` |

### Aislamiento por sucursal

El token incluye `sucursalId`. `GET /clientes` lista solo los clientes de esa sucursal. Un usuario
sin sucursal (`sucursalId` ausente) ve todas. **El filtro todavía no se aplica en las rutas con
`:id`** (ver [07](07-problemas-conocidos.md#deuda-tecnica-y-limites-conocidos)).

## Agregar un permiso nuevo

1. Elegí el nombre `recurso.accion` y úsalo en `requirePermission`.
2. Agregalo a los roles que corresponda en `prisma/seed.ts` (con el `update` del `upsert`
   reflejando el cambio, o no se aplicará en bases existentes).
3. Documentalo en la tabla de vocabulario de arriba.
4. Los usuarios existentes lo reciben al renovar el token.

## Qué falta

Cambio y recuperación de contraseña, gestión de usuarios y roles por API, limitación de intentos de
login, entrega del refresh token en el cuerpo para móviles y rotación de `JWT_SECRET`. Todo está
listado en [07](07-problemas-conocidos.md#deuda-tecnica-y-limites-conocidos).
