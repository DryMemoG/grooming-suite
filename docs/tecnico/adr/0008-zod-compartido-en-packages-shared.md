# ADR-0008 · Validación con Zod en `packages/shared`

**Estado:** Aceptada · **Registrada:** 2026-12-14

## Contexto

API, web y móvil deben aceptar y producir los mismos datos. Duplicar validaciones en cada app garantiza que se desincronicen.

## Decisión

Todos los schemas Zod (v4) viven en `@grooming-suite/shared`, con variantes por entidad: base, `Create` y `Update`. La API no depende de `zod` directamente: solo importa los schemas ya construidos. Si una validación necesita `zod` en la API, es señal de que debe vivir en `shared`.

## Consecuencias

- Una sola definición del contrato para todos los clientes TypeScript.
- Los tipos se derivan con `z.infer`, sin escribirlos dos veces.
- `shared` se consume como código fuente (`main: src/index.ts`) y necesita `"type": "module"`.
- iOS no puede importar Zod: usará un cliente generado desde OpenAPI.
