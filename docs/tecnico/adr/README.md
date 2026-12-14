# Registros de decisiones (ADR)

Cada ADR explica **qué** se decidió y **por qué**, para que nadie tenga que adivinarlo después. Se redactaron a partir del código y de las conversaciones de diseño del proyecto; los motivos son revisables. Una ADR no se edita para cambiar la decisión: se escribe una nueva y la anterior se marca *Reemplazada por ADR-XXXX*.

| ADR | Decisión | Estado |
|---|---|---|
| [0001](0001-monorepo-pnpm-workspaces.md) | Monorepo con pnpm workspaces | Aceptada |
| [0002](0002-fastify-como-framework.md) | Fastify 5 como framework de la API | Aceptada |
| [0003](0003-prisma-7-fijado-con-driver-adapter.md) | Prisma 7.10 fijado, con driver adapter | Aceptada |
| [0004](0004-jwt-y-refresh-token-rotativo.md) | JWT de corta vida y refresh token opaco rotativo | Aceptada |
| [0005](0005-hash-de-contrasenas-y-tokens.md) | Argon2id para contraseñas, SHA-256 para refresh tokens | Aceptada |
| [0006](0006-permisos-granulares-en-el-rol.md) | Permisos granulares guardados en el rol | Aceptada |
| [0007](0007-soft-delete-con-campo-activo.md) | Borrado lógico con el campo `activo` | Aceptada |
| [0008](0008-zod-compartido-en-packages-shared.md) | Validación con Zod en `packages/shared` | Aceptada |
| [0009](0009-flujo-de-ramas.md) | Flujo de ramas: `main` protegida y `develop` de integración | Aceptada |
| [0010](0010-branding-por-variables-de-entorno.md) | Branding por variables de entorno | Aceptada |

## Plantilla

```markdown
# ADR-NNNN · Título corto

**Estado:** Propuesta | Aceptada | Reemplazada por ADR-XXXX · **Registrada:** AAAA-MM-DD

## Contexto
Qué problema hay y qué restricciones.

## Decisión
Qué se eligió, en concreto.

## Consecuencias
Qué se gana, qué se paga, qué queda pendiente.
```
