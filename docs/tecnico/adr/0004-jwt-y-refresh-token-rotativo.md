# ADR-0004 · JWT de corta vida y refresh token opaco rotativo

**Estado:** Aceptada · **Registrada:** 2026-12-14

## Contexto

Los clientes (web, Android, iOS) no manejan cookies de sesión de forma uniforme. La seguridad de autenticación debe ser lo más robusta posible, con mitigación explícita del robo de tokens.

## Decisión

- **Access token:** JWT de 15 minutos, expiración absoluta, en el header `Authorization`, guardado en memoria por el cliente.
- **Refresh token:** cadena aleatoria opaca de 30 días. Se guarda hasheado; se **rota en cada uso** y, si se presenta uno ya usado o revocado, se **revocan todos** los tokens del usuario.
- **Web:** el refresh token viaja en cookie `httpOnly` + `sameSite=strict` + `path=/auth` (+ `secure` en producción). **Móvil:** irá en el cuerpo y se guardará en Keychain/Keystore.

## Consecuencias

- Un token robado sirve como máximo para una renovación antes de que el reuso lo delate.
- El access token no se puede revocar antes de vencer; la corta duración acota ese riesgo.
- Se necesita una tabla `refresh_tokens` y limpieza de tokens vencidos (pendiente).
- Alternativa descartada: sesiones clásicas con cookie, por la dificultad con clientes nativos.
