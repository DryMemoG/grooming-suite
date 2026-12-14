# ADR-0010 · Branding por variables de entorno

**Estado:** Aceptada · **Registrada:** 2026-12-14

## Contexto

El producto es genérico, pero cada negocio que lo adopte querrá su nombre, logo y colores sin que alguien edite código.

## Decisión

`GET /config/branding` devuelve `appName`, `logoUrl`, `primaryColor` y `secondaryColor` a partir de `APP_NAME`, `APP_LOGO_URL`, `APP_PRIMARY_COLOR` y `APP_SECONDARY_COLOR`, validados con `BrandingSchema`. Los clientes lo consultan al iniciar y aplican el tema.

## Consecuencias

- Personalizar un despliegue es cambiar configuración y reiniciar; no hay recompilación.
- El branding es **uno por despliegue**, no por sucursal. Si hiciera falta por sucursal, habría que moverlo a la base y reemplazar esta ADR.
- El endpoint es público (sin autenticación): el tema debe poder cargarse antes del login.
