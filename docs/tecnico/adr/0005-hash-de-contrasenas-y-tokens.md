# ADR-0005 · Argon2id para contraseñas, SHA-256 para refresh tokens

**Estado:** Aceptada · **Registrada:** 2026-12-14

## Contexto

Las contraseñas las elige un humano (poca entropía) y deben resistir ataques por fuerza bruta si se filtra la base. Los refresh tokens, en cambio, son aleatorios de 64 bytes.

## Decisión

- **Contraseñas:** Argon2id con `memoryCost` 19456 KiB, `timeCost` 2, `parallelism` 1 (parámetros mínimos recomendados por OWASP). No bcrypt.
- **Refresh tokens:** SHA-256 simple del valor aleatorio.
- Mismo mensaje y estado (`401 Credenciales inválidas`) para email inexistente, usuario inactivo y contraseña incorrecta.

## Consecuencias

- Argon2 en un token de alta entropía solo sumaría costo de CPU en cada renovación, sin ganancia de seguridad real.
- Argon2 requiere compilar un módulo nativo: está en `allowBuilds`.
- Falta limitar intentos de login (pendiente).
