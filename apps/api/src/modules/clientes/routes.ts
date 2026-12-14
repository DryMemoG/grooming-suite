import type { FastifyInstance } from 'fastify';
import { CreateClienteSchema, UpdateClienteSchema } from '@grooming-suite/shared';
import { prisma } from '../../lib/prisma.js';
import { authenticate, requirePermission } from '../auth/hooks.js';

export async function clientesRoutes(app: FastifyInstance) {
  app.get(
    '/clientes',
    { preHandler: [authenticate, requirePermission('clientes.ver')] },
    async (request) => {
      const { sucursalId } = request.user;
      return prisma.cliente.findMany({
        where: { activo: true, ...(sucursalId ? { sucursalId } : {}) },
        orderBy: { nombre: 'asc' },
      });
    },
  );

  app.post(
    '/clientes',
    { preHandler: [authenticate, requirePermission('clientes.crear')] },
    async (request, reply) => {
      const body = CreateClienteSchema.parse(request.body);

      const cliente = await prisma.cliente.create({
        data: { ...body, registradoPorId: request.user.sub },
      });

      return reply.code(201).send(cliente);
    },
  );
    app.get(
    '/clientes/:id',
    { preHandler: [authenticate, requirePermission('clientes.ver')] },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const cliente = await prisma.cliente.findUnique({
        where: { id },
        include: { mascotas: { where: { activo: true } } },
      });

      if (!cliente) {
        return reply.code(404).send({ error: 'Cliente no encontrado' });
      }
      return cliente;
    },
  );

  app.patch(
    '/clientes/:id',
    { preHandler: [authenticate, requirePermission('clientes.editar')] },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const body = UpdateClienteSchema.parse(request.body);

      const cliente = await prisma.cliente
        .update({ where: { id }, data: body })
        .catch(() => null);

      if (!cliente) {
        return reply.code(404).send({ error: 'Cliente no encontrado' });
      }
      return cliente;
    },
  );

  app.delete(
    '/clientes/:id',
    { preHandler: [authenticate, requirePermission('clientes.eliminar')] },
    async (request, reply) => {
      const { id } = request.params as { id: string };

      const cliente = await prisma.cliente
        .update({ where: { id }, data: { activo: false } })
        .catch(() => null);

      if (!cliente) {
        return reply.code(404).send({ error: 'Cliente no encontrado' });
      }
      return reply.code(204).send();
    },
  );
}