import { createMachine } from '@bemedev/app';
import { type } from '@bemedev/app-contract/typings';
import type { ContractEventKeys } from '@bemedev/app/contract';
import type { SyncInterpreterFrom } from '@bemedev/app/types';

/** Locales supported by the documentation site. */
export const LOCALES = ['en', 'fr-FR', 'es-ES'] as const;

export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = 'en';

/** Event that selects a locale; its payload is the locale itself. */
export const LOCALE_CHANGE = 'CHANGE' as const;

/**
 * Writes the locale to the document synchronously: the `<html lang>` attribute
 * and the persistence cookie.
 *
 * It is exported so callers can persist the choice immediately, even before the
 * machine processes the event.
 *
 * @param locale - Locale to persist.
 */
export const persistLocale = (locale: Locale) => {
  if (typeof document === 'undefined') return;

  document.documentElement.lang = locale;
  document.cookie = `locale=${locale}; path=/; max-age=31536000; samesite=lax`;
};

/**
 * Locale selection as an atomic machine: the current locale lives in the
 * machine context, so switching it re-renders every subscriber immediately.
 *
 * The `persist` action runs after every switch and stores the choice in a
 * cookie, so the next request can render the same language.
 */
export const localeMachine = createMachine(
  { on: { CHANGE: { actions: ['setLocale', 'persist'] } } },

  {
    context: type('string'),
    eventsMap: type(({ litterals }) => ({ CHANGE: litterals(...LOCALES) })),
    sync: true,
  },
).provideOptions(({ action, assign }) => ({
  actions: {
    setLocale: assign({ CHANGE: ({ payload }) => payload }),
    persist: action({ CHANGE: ({ payload }) => persistLocale(payload) }),
  },
}));

export type LocaleService = SyncInterpreterFrom<typeof localeMachine>;
export type LocaleEvent = ContractEventKeys<(typeof localeMachine)['contract']>;
