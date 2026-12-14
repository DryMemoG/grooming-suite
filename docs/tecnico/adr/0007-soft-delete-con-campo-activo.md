# ADR-0007 · Borrado lógico con el campo `activo`

**Estado:** Aceptada · **Registrada:** 2026-12-14

## Contexto

Clientes, mascotas y citas se relacionan con historial (citas pasadas, ventas). Borrar físicamente un cliente rompería esa historia o la arrastraría en cascada.

## Decisión

`DELETE` no elimina la fila: pone `activo = false` y responde `204`. Los listados filtran `activo: true`.

## Consecuencias

- Se conserva el historial y es posible reactivar.
- **Cada consulta nueva debe acordarse de filtrar `activo`.** Hoy `GET /clientes/:id` no lo hace (ver [07](../07-problemas-conocidos.md#deuda-tecnica-y-limites-conocidos)).
- Los datos personales de un cliente desactivado siguen en la base; si hubiera obligación de borrado definitivo, se necesitará un proceso aparte.
