import { createMachine } from '@bemedev/app';
import { type } from '@bemedev/app-contract/typings';

/** Demo keypad code compared against incoming `CODE` payloads. */
export const SECRET = '1984';

/** Keys shown on the keypad, entered in row-major order. */
export const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', '↵'];

/**
 * A keypad door lock.
 *
 * The philosophy of this machine: **the door has no "partially open" state**.
 * It is locked, unlocked, open, or in alarm. A code is payload data; the
 * guard compares it with the secret, and three wrong codes divert the whole
 * door to `alarm`.
 */
export const doorLockMachine = createMachine(
  {
    initial: 'locked',
    states: {
      locked: {
        tags: ['locked', 'secure'],
        on: {
          PRESS: [
            {
              guards: 'entryAccepted',
              target: '/unlocked',
              actions: ['clearAttempts', 'rememberEntry', 'clearEntry', 'accepted'],
            },
            {
              guards: 'entryWillLockOut',
              target: '/alarm',
              actions: ['rememberEntry', 'clearEntry', 'lockOut'],
            },
            {
              guards: 'entryRejected',
              actions: [
                'incrementAttempts',
                'rememberEntry',
                'clearEntry',
                'wrongCode',
              ],
            },
            { guards: 'entryCleared', actions: 'clearEntry' },
            { guards: 'entryAppendable', actions: 'appendEntry' },
          ],
        },
      },
      unlocked: {
        tags: ['unlocked', 'secure'],
        on: {
          OPEN: { target: '/opened', actions: 'openDoor' },
          LOCK: { target: '/locked', actions: 'lockDoor' },
        },
      },
      opened: {
        tags: ['open', 'secure'],
        on: {
          CLOSE: { target: '/unlocked', actions: 'closeDoor' },
          LOCK: { actions: 'mustCloseFirst' },
        },
      },
      alarm: {
        tags: ['alarm', 'failed'],
        on: { RESET: { target: '/locked', actions: 'resetAlarm' } },
      },
    },
  },
  {
    context: type({
      attempts: 'number',
      lastCode: 'string',
      entry: 'string',
      message: 'string',
    }),
    eventsMap: type({
      PRESS: 'string',
      OPEN: 'never',
      CLOSE: 'never',
      LOCK: 'never',
      RESET: 'never',
    }),
    sync: true,
  },
).provideOptions(({ assign }) => ({
  actions: {
    clearAttempts: assign('attempts', () => 0),
    accepted: assign('message', () => 'Code accepted. The deadbolt retracted.'),
    incrementAttempts: assign('attempts', ({ context }) => context.attempts + 1),
    rememberEntry: assign('lastCode', ({ context }) => context.entry),
    clearEntry: assign('entry', () => ''),
    appendEntry: assign('entry', {
      PRESS: ({ context, payload }) => (context.entry + payload).slice(0, 4),
    }),
    wrongCode: assign('message', () => 'Wrong code. The bolt did not move.'),
    lockOut: assign('message', () => 'Three failures. The keypad is in alarm.'),
    openDoor: assign('message', () => 'Door open. Mind the threshold.'),
    closeDoor: assign('message', () => 'Door closed. The bolt is still retracted.'),
    mustCloseFirst: assign('message', () => 'Close the door before locking it.'),
    lockDoor: assign('message', () => 'Deadbolt engaged. The door is secure.'),
    resetAlarm: assign(({ context }) => ({
      ...context,
      attempts: 0,
      lastCode: '',
      entry: '',
      message: 'Alarm cleared. Enter the code again.',
    })),
  },

  guards: {
    entryAccepted: {
      PRESS: ({ context, payload }) => payload === '↵' && context.entry === SECRET,
    },

    entryWillLockOut: {
      PRESS: ({ context, payload }) => {
        const out =
          payload === '↵' &&
          context.entry.length > 0 &&
          context.entry !== SECRET &&
          context.attempts >= 2;

        return out;
      },
    },

    entryRejected: {
      PRESS: ({ context, payload }) =>
        payload === '↵' && context.entry.length > 0 && context.entry !== SECRET,
    },

    entryCleared: { PRESS: ({ payload }) => payload === '⌫' },

    entryAppendable: {
      PRESS: ({ context, payload }) => {
        const out =
          KEYS.includes(payload) &&
          payload !== '⌫' &&
          payload !== '↵' &&
          context.entry.length < 4;

        return out;
      },
    },
  },
}));
