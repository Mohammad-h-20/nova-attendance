import { AsyncLocalStorage } from 'node:async_hooks';
import { Prisma } from '@prisma/client';
import { prisma } from './prisma';

const context = new AsyncLocalStorage<Prisma.TransactionClient>();
export const database = () => context.getStore() || prisma;
// One transaction covers validation, state changes and their audit/notification effects.
export async function transaction<T>(work: () => Promise<T>): Promise<T> {
  if (context.getStore()) return work();
  return prisma.$transaction(async tx => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(823041)`;
    return context.run(tx, work);
  }, { timeout: 30000, maxWait: 15000 });
}
