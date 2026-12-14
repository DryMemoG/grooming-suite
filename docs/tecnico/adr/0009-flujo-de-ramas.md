# ADR-0009 · Flujo de ramas: `main` protegida y `develop` de integración

**Estado:** Aceptada · **Registrada:** 2026-12-14

## Contexto

Un proyecto individual necesita orden sin burocracia: una rama estable y una de integración, sin exigir un PR para cada cambio pequeño.

## Decisión

- `main`: protegida, solo recibe PR desde `develop`.
- `develop`: rama de integración; PR opcional y sin *force-push*.
- Ramas `feat/*` salen de `develop` y vuelven a `develop` (por PR o merge local).
- Mensajes de commit con prefijo convencional: `feat`, `fix`, `docs`, `chore`.

## Consecuencias

- `main` siempre representa algo desplegable.
- Hay que acordarse de subir `develop` con `git push` después de un merge local.
- Cuando exista CI, se ejecutará en los PR hacia `main` (y opcionalmente hacia `develop`).
