import { interpret } from '@bemedev/app';
import type { SyncInterpreterFrom } from '@bemedev/app/types';
import { coffeeMachine } from './-machine';

export type CoffeeService = SyncInterpreterFrom<typeof coffeeMachine>;

export const createCoffeeService = () =>
  interpret(coffeeMachine, {
    context: {
      recipe: 'none',
      water: 4,
      beans: 4,
      cups: 0,
      message: 'Press a recipe. The grinder is waiting.',
    },
  });
