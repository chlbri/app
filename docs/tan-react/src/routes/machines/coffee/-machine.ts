import { createMachine } from '@bemedev/app';
import { type } from '@bemedev/app-contract/typings';

/**
 * A compound coffee machine.
 *
 * The philosophy of this machine: **a recipe is a nested journey**.
 * `brewing` is a compound state whose child states run in order —
 * grinding, extracting, pouring. Leaving the parent cancels the whole
 * journey, which is exactly what `CANCEL` does.
 *
 * The cup has its own little life. Brewing fills it, `DRINK` retires it
 * from the tray, and a three-second `after` delay returns it, empty, to
 * the same position.
 */
export const coffeeMachine = createMachine(
  {
    initial: 'ready',
    states: {
      off: { tags: ['off'], on: { POWER: '/ready' } },
      ready: {
        tags: ['ready'],
        on: {
          POWER: '/off',
          ESPRESSO: [
            { guards: 'canBrew', target: '/brewing', actions: 'espresso' },
            { target: '/maintenance', actions: 'needStock' },
          ],
          LATTE: [
            { guards: 'canBrew', target: '/brewing', actions: 'latte' },
            { target: '/maintenance', actions: 'needStock' },
          ],
          CLEAN: '/cleaning',
          RESTOCK: { actions: 'restock' },
          DRINK: [{ guards: 'cupFull', target: '/drinking', actions: 'drink' }],
        },
      },
      drinking: {
        tags: ['busy', 'drinking'],
        after: { RETURN: { target: '/ready', actions: 'returnCup' } },
        on: { POWER: { target: '/off', actions: 'returnCup' } },
      },
      brewing: {
        tags: ['busy'],
        initial: 'grinding',
        on: {
          CANCEL: { target: '/ready', actions: ['discard', 'shakeCup'] },
          POWER: { target: '/off', actions: 'discard' },
        },
        states: {
          grinding: { after: { GRIND: '/brewing/extracting' } },
          extracting: { after: { EXTRACT: '/brewing/pouring' } },
          pouring: { after: { POUR: { target: '/ready', actions: 'finish' } } },
        },
      },
      cleaning: {
        tags: ['busy', 'maintenance'],
        after: { WASH: { target: '/ready', actions: 'cleaned' } },
        on: { CANCEL: '/ready' },
      },
      maintenance: {
        tags: ['maintenance', 'failed'],
        on: { RESTOCK: { target: '/ready', actions: 'restock' }, POWER: '/off' },
      },
    },
  },
  {
    context: type({
      recipe: 'string',
      cup: 'string',
      cupTone: 'string',
      shakes: 'number',
      water: 'number',
      beans: 'number',
      cups: 'number',
      message: 'string',
    }),
    eventsMap: type({
      POWER: 'never',
      ESPRESSO: 'never',
      LATTE: 'never',
      CLEAN: 'never',
      CANCEL: 'never',
      RESTOCK: 'never',
      DRINK: 'never',
    }),
    sync: true,
  },
).provideOptions(({ assign }) => ({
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
}));
