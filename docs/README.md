# Documentación de grooming_suite

| Manual | Estado | Para quién |
|---|---|---|
| [Manual técnico](tecnico/) | En construcción | Desarrolladores que mantienen o extienden el sistema |
| Manual de usuario | Pendiente (se escribe cuando exista `apps/web`) | Personal del negocio |

## Manual técnico

| Documento | Contenido |
|---|---|
| [00 · Visión general](tecnico/00-vision-general.md) | Qué es el sistema, módulos, estado actual, stack |
| [01 · Arquitectura](tecnico/01-arquitectura.md) | Monorepo, capas, flujo de una request, diagramas |
| [02 · Entorno de desarrollo](tecnico/02-entorno-de-desarrollo.md) | Instalar y levantar el proyecto desde cero |
| [05 · Autenticación y permisos](tecnico/05-autenticacion-y-permisos.md) | JWT, refresh con rotación, Argon2id, permisos |
| [07 · Problemas conocidos](tecnico/07-problemas-conocidos.md) | Gotchas de las herramientas y deuda técnica abierta |
| [Registros de decisiones (ADR)](tecnico/adr/) | Por qué se eligió cada tecnología o patrón |

Faltan por escribir: **03 · Base de datos** (ERD y migraciones), **04 · API** (referencia generada
con OpenAPI) y **06 · Convenciones**. La numeración se respeta para que los enlaces no cambien.

## Reglas de mantenimiento

- Cada feature nueva trae su documentación **en el mismo PR**.
- Un endpoint nuevo se agrega también a la colección Postman (`apps/api/docs/postman/`).
- Una decisión técnica no obvia se registra como ADR nuevo; no se edita una ADR vieja, se la reemplaza
  marcándola como *Reemplazada por ADR-XXXX*.
- Lo que está documentado como "problema conocido" se borra de ahí cuando se arregla.
