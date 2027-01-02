import { interpret } from '@bemedev/app';
import type { InterpreterFrom } from '@bemedev/app/types';
import { CoffeeMachine } from '@bemedev/machines/coffee';

/**
 * Reactive interpreter type running {@linkcode CoffeeMachine} and exposing its
 * state and context to React.
 */
export type CoffeeService = InterpreterFrom<typeof CoffeeMachine>;

/**
 * Creates a coffee service with four units of water and beans, an empty cup
 * resting on the tray and no cups pulled yet.
 *
 * @returns A new service of type {@linkcode CoffeeService}.
 */
export const createCoffeeService = () =>
  interpret(CoffeeMachine, {
    context: {
      recipe: 'none',
      cup: 'empty',
      cupTone: 'dark',
      shakes: 0,
      water: 4,
      beans: 4,
      cups: 0,
      message: 'Press a recipe. The grinder is waiting.',
    },
  });
