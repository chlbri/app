import { createMachine } from '@bemedev/app';

import { KEYS, SECRET } from './constants';
import contract from './contract.fsm';

/**
 * Door lock state machine built on the door-lock contract.
 */
export const DoorLockMachine = createMachine(contract).provideOptions(
  ({ assign }) => ({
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
      closeDoor: assign(
        'message',
        () => 'Door closed. The bolt is still retracted.',
      ),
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
  }),
);
