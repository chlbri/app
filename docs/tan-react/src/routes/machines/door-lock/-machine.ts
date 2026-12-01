import { createMachine } from '@bemedev/app';
import { type } from '@bemedev/app-contract/typings';

/** Demo keypad code compared against incoming `CODE` payloads. */
const SECRET = '1984';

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
          CODE: [
            {
              guards: 'correct',
              target: '/unlocked',
              actions: ['clearAttempts', 'remember', 'accepted'],
            },
            { guards: 'willLockOut', target: '/alarm', actions: 'lockOut' },
            {
              target: '/locked',
              actions: ['incrementAttempts', 'remember', 'wrongCode'],
            },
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
          LOCK: { target: '/locked', actions: 'lockDoor' },
        },
      },
      alarm: {
        tags: ['alarm', 'failed'],
        on: { RESET: { target: '/locked', actions: 'resetAlarm' } },
      },
    },
  },
  {
    context: type({ attempts: 'number', lastCode: 'string', message: 'string' }),
    eventsMap: type({
      CODE: 'string',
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
    remember: assign('lastCode', { CODE: ({ payload }) => payload }),
    wrongCode: assign('message', () => 'Wrong code. The bolt did not move.'),
    lockOut: assign('message', () => 'Three failures. The keypad is in alarm.'),
    openDoor: assign('message', () => 'Door open. Mind the threshold.'),
    closeDoor: assign('message', () => 'Door closed. The bolt is still retracted.'),
    lockDoor: assign('message', () => 'Deadbolt engaged. The door is secure.'),
    resetAlarm: assign(({ context }) => ({
      ...context,
      attempts: 0,
      lastCode: '',
      message: 'Alarm cleared. Enter the code again.',
    })),
  },
  guards: {
    correct: { CODE: ({ payload }) => payload === SECRET },
    willLockOut: ({ context }) => context.attempts >= 2,
  },
}));
