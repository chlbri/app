import { createMachine } from '@bemedev/app';
import { type } from '@bemedev/app-contract/typings';
import type { ContractEventKeys } from '@bemedev/app/contract';
import type { SyncInterpreterFrom } from '@bemedev/app/types';

/** Locales supported by the documentation site. */
export const LOCALES = ['en', 'fr-FR', 'es-ES'] as const;

export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = 'en';

export const LOCALE_EVENTS = ['EN', 'FR', 'ES'] as const;

/**
 * Locale selection as a state machine: one state per language.
 *
 * The `persist` action runs after every switch and stores the choice in a
 * cookie, so the next request can render the same language.
 */
export const localeMachine = createMachine(
  {
    initial: 'en',
    on: {
      EN: { target: '/en', actions: 'persist' },
      FR: { target: '/fr-FR', actions: 'persist' },
      ES: { target: '/es-ES', actions: 'persist' },
    },
    states: { en: {}, 'fr-FR': {}, 'es-ES': {} },
  },
  { eventsMap: type({ EN: 'never', FR: 'never', ES: 'never' }), sync: true },
).provideOptions(({ action }) => ({
  actions: {
    persist: action(({ value }) => {
      if (typeof document === 'undefined') return;

      const locale = value as Locale;
      document.documentElement.lang = locale;
      document.cookie = `locale=${locale}; path=/; max-age=31536000; samesite=lax`;
    }),
  },
}));

export type LocaleService = SyncInterpreterFrom<typeof localeMachine>;
export type LocaleEvent = ContractEventKeys<(typeof localeMachine)['contract']>;

/** Event that selects each locale. */
export const LOCALE_EVENT: Record<Locale, LocaleEvent> = {
  en: 'EN',
  'fr-FR': 'FR',
  'es-ES': 'ES',
};
