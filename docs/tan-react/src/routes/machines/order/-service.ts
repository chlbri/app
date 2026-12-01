import { interpret } from '@bemedev/app';
import type { SyncInterpreterFrom } from '@bemedev/app/types';
import { orderMachine } from './-machine';

export type OrderService = SyncInterpreterFrom<typeof orderMachine>;

export const createOrderService = () =>
  interpret(orderMachine, {
    context: {
      orderId: 'ORD-2048',
      moves: 0,
      message: 'Order received. The warehouse queue is warm.',
    },
  });
