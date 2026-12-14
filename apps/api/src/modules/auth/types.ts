import '@fastify/jwt';

declare module '@fastify/jwt' {
  interface FastifyJWT {
    payload: { sub: string; rol: string; sucursalId?: string; permisos: string[] };
    user: { sub: string; rol: string; sucursalId?: string; permisos: string[] };
  }
}