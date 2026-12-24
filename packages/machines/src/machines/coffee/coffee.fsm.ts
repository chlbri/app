import { createMachine } from '@bemedev/app';

import contract from './contract.fsm';

/**
 * Coffee state machine built on the coffee contract.
 */
export const CoffeeMachine = createMachine(contract).provideOptions(
  ({ assign }) => ({
    actions: {
      espresso: assign(({ context }) => ({
        ...context,
        recipe: 'espresso',
        cup: 'empty',
        cupTone: 'dark',
        water: context.water - 1,
        beans: context.beans - 1,
        message: 'Grinding a fine espresso dose…',
      })),
      latte: assign(({ context }) => ({
        ...context,
        recipe: 'latte',
        cup: 'empty',
        cupTone: 'light',
        water: context.water - 1,
        beans: context.beans - 1,
        message: 'Steaming milk for a lighter latte…',
      })),
      finish: assign(({ context }) => ({
        ...context,
        cups: context.cups + 1,
        cup: 'full',
        message:
          context.cupTone === 'light'
            ? 'Latte ready. Pale, milky and warm.'
            : 'Espresso ready. Dark and warm.',
      })),
      drink: assign(({ context }) => ({
        ...context,
        cup: 'none',
        message: `Sipping the ${context.recipe}. The tray is empty for a moment.`,
      })),
      returnCup: assign(({ context }) => ({
        ...context,
        cup: 'empty',
        message: 'Cup returned to its spot, empty and ready.',
      })),
      discard: assign(({ context }) => ({
        ...context,
        cup: 'empty',
        message: 'Brew cancelled. The puck goes to waste.',
      })),
      shakeCup: assign('shakes', ({ context }) => context.shakes + 1),
      needStock: assign('message', () => 'Water or beans are empty. Restock me.'),
      restock: assign(({ context }) => ({
        ...context,
        water: 6,
        beans: 6,
        message: 'Tanks refilled. Ready to brew again.',
      })),
      cleaned: assign('message', () => 'Descaling complete. Ready for another cup.'),
    },
    guards: {
      canBrew: ({ context }) => context.water >= 1 && context.beans >= 1,
      cupFull: ({ context }) => context.cup === 'full',
    },
    delays: { GRIND: 1_000, EXTRACT: 1_400, POUR: 900, WASH: 2_000, RETURN: 3_000 },
  }),
);
