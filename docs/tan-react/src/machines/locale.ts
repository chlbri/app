import { createMachine } from '@bemedev/app';
import { type } from '@bemedev/app-contract/typings';
import type { ContractEventKeysOf } from '@bemedev/app/contract';
import type { SyncInterpreterFrom } from '@bemedev/app/types';

export const LOCALES = ['en', 'fr-FR', 'es-ES'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'en';
export const LOCALE_CHANGE = 'CHANGE' as const;
export const LOCALE_COOKIE = 'locale';
const ONE_YEAR = 31536000;

/**
 * Adds or updates only the `locale` cookie.
 *
 * Writing to `document.cookie` never replaces the whole cookie jar: the browser
 * parses the assignment as a single cookie and replaces only the entry with the
 * same name and path, so every other cookie stays untouched.
 */
const writeLocaleCookie = (locale: Locale): void => {
  const value = encodeURIComponent(locale);
  document.cookie = `${LOCALE_COOKIE}=${value}; path=/; max-age=${ONE_YEAR}; samesite=lax`;
};

/**
 * Writes the locale to the document synchronously: the `<html lang>` attribute
 * and the persistence cookie.
 *
 * It is exported so callers can persist the choice immediately, even before the
 * machine processes the event.
 *
 * @param locale - Locale to persist.
 */
export const persistLocale = (locale: Locale): void => {
  if (typeof document === 'undefined') return;

  document.documentElement.lang = locale;
  return writeLocaleCookie(locale);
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
    context: type(({ litterals }) => litterals(...LOCALES)),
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
export type LocaleEvent = ContractEventKeysOf<(typeof localeMachine)['contract']>;
