---
name: probar-endpoints
description: Prueba los endpoints de la API de grooming_suite contra localhost:3000 y muestra, por cada uno, qué se envió (método, URL, headers, body) y qué devolvió (status y JSON). Usar al terminar o modificar un endpoint, o cuando el usuario pida "probá los endpoints".
---

# Probar endpoints de grooming_suite

## Cómo ejecutar
Las herramientas de shell de Claude NO alcanzan el `localhost` de la PC del usuario. La vía que funciona es el **navegador integrado** (same-origin, sin CORS, con cookies):

1. Verificar que la API corre: `pnpm --filter @grooming-suite/api dev` (puerto 3000).
2. `request_access` a `http://localhost:3000` y `navigate` a `http://localhost:3000/health`.
3. Ejecutar un script con `javascript_tool` que haga `fetch(..., {credentials:'include'})` para cada request de la colección, y devuelva un arreglo `{name, request, response}`.
4. Las credenciales de prueba son SOLO de la DB local de desarrollo (seed). No pedir ni usar credenciales reales.

## Qué mostrar al usuario (por cada endpoint)
- **Lo que envié:** método, URL, headers (el token acortado: `Bearer eyJ…`) y body (la contraseña como `***`).
- **Lo que devolvió:** status y JSON (accessToken acortado).
- **Veredicto:** si coincide con lo esperado, y cualquier rareza observada.

Presentarlo como tabla resumen (endpoint, status esperado vs obtenido) y debajo el detalle de los que fallen o sean interesantes. No volcar los 20 JSON completos si todo salió bien.

## Orden del flujo
Health → Branding → Login incorrecto (401) → Login → Listar sin token (401) → Listar → Crear → Obtener → Editar → Eliminar (204, soft delete) → Refresh → Logout → Refresh tras logout (401).

## Fuente de verdad
La colección versionada está en `apps/api/docs/postman/`. **Al crear un endpoint nuevo:**
1. Agregar su request (con tests) a `grooming_suite.postman_collection.json` y a la colección en Postman ("grooming_suite").
2. Agregarlo al flujo de este Skill y a la tabla de endpoints de `apps/api/README.md`.
3. Incluir casos negativos (sin token, sin permiso, body inválido).

## Reglas
- Nunca commitear passwords: `adminPassword` va vacío en el environment exportado.
- Los datos de prueba creados se limpian al final (DELETE) o se avisa cuáles quedaron.
- Si el navegador no puede abrir localhost, decirlo claro y dar los comandos para que el usuario corra la colección en Postman o con `newman`.
