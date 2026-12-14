# ADR-0006 · Permisos granulares guardados en el rol

**Estado:** Aceptada · **Registrada:** 2026-12-14

## Contexto

Un grooming tiene roles distintos (administrador, groomer, recepción) con acceso parcial a clientes, mascotas, citas, ventas. Un sistema de roles fijos queda corto; uno con tablas de permisos relacionales es más de lo que el proyecto necesita ahora.

## Decisión

`Rol.permisos` es un arreglo de texto con el formato `recurso.accion` (por ejemplo `clientes.crear`). `*` otorga todo y es del Administrador. Los permisos se copian dentro del JWT y se verifican con el hook `requirePermission('recurso.accion')`.

## Consecuencias

- Verificar un permiso no toca la base.
- Un cambio de permisos de un rol tarda hasta 15 minutos (o un refresh) en llegar a las sesiones abiertas.
- Los permisos son texto libre: un error de tipeo no falla, solo deniega. El vocabulario se mantiene documentado en [05](../05-autenticacion-y-permisos.md#vocabulario-de-permisos).
- Si más adelante hacen falta permisos por usuario o jerarquías, se migra a tablas y se reemplaza esta ADR.
