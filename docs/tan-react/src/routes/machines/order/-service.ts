import { interpret } from '@bemedev/app';
import type { SyncInterpreterFrom } from '@bemedev/app/types';
import { OrderMachine } from '@bemedev/machines/order';

/**
 * Interpreter service type for the {@linkcode OrderMachine} pipeline.
 */
export type OrderService = SyncInterpreterFrom<typeof OrderMachine>;

/**
 * Creates a fresh order interpreter seeded with a newly placed order.
 *
 * @returns A new type {@linkcode OrderService} waiting at the warehouse shelf.
 */
export const createOrderService = () =>
  interpret(OrderMachine, {
    context: {
      orderId: 'ORD-2048',
      moves: 0,
      message: 'Order received. The warehouse queue is warm.',
    },
  });
