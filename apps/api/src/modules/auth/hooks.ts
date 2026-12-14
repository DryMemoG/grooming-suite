import type { FastifyReply, FastifyRequest } from 'fastify';

export async function authenticate(request: FastifyRequest, reply: FastifyReply) {
  try {
    await request.jwtVerify();
  } catch {
    reply.code(401).send({ error: 'No autenticado' });
  }
}

export function requirePermission(permission: string) {
  return async function (request: FastifyRequest, reply: FastifyReply) {
    const { permisos } = request.user;
    if (permisos.includes('*') || permisos.includes(permission)) return;
    reply.code(403).send({ error: 'No tenés permiso para esta acción' });
  };
}