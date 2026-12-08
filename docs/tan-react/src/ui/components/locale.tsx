import { useService } from '@bemedev/app-reactjs';
import { useRouteContext } from '@tanstack/react-router';
import { createIsomorphicFn } from '@tanstack/react-start';
import { getCookie } from '@tanstack/react-start/server';
import { useCallback } from 'react';

import {
  DEFAULT_LOCALE,
  LOCALE_CHANGE,
  LOCALES,
  persistLocale,
  type Locale,
} from '#/machines/locale';
import { useStartMachine } from '#/ui/helpers';

export { LOCALES, type Locale };

const LOCALE_LABELS: ReadonlyArray<{ value: Locale; label: string }> = [
  { value: 'en', label: 'English' },
  { value: 'fr-FR', label: 'Français' },
  { value: 'es-ES', label: 'Español' },
];

const isLocale = (value: unknown): value is Locale =>
  typeof value === 'string' && (LOCALES as readonly string[]).includes(value);

export const readStoredLocale = (): Locale => {
  if (typeof document === 'undefined') return DEFAULT_LOCALE;

  const match = document.cookie.match(/(?:^|;\s*)locale=([^;]+)/);
  const value = match?.[1] ? decodeURIComponent(match[1]) : DEFAULT_LOCALE;

  return isLocale(value) ? value : DEFAULT_LOCALE;
};

/**
 * Reads the persisted locale in both environments.
 *
 * On the server the browser sends the cookie as a request header; on the client
 * it is read from `document.cookie`.
 */
export const readLocaleCookie = createIsomorphicFn()
  .server((): Locale => {
    const value = getCookie('locale');
    return isLocale(value) ? value : DEFAULT_LOCALE;
  })
  .client((): Locale => readStoredLocale());

/** Current locale and the event that switches it, read from `localeMachine`. */
export const useLocale = () => {
  const service = useRouteContext({
    from: '__root__',
    select: s => s.localeService,
  });
  const hooks = useService(service);
  const locale = hooks.state({ selector: ({ context }) => context as Locale });

  const setLocale = useCallback(
    (next: Locale) => {
      // Persist before dispatching so the cookie changes in the same tick as
      // the user action, even if the service has not started yet.
      persistLocale(next);
      service.send({ type: LOCALE_CHANGE, payload: next });
    },
    [service],
  );

  return { locale, setLocale };
};

/**
 * Starts the locale service and restores the cookie choice after hydration.
 *
 * The service is created once in the router context, so this component is the
 * only place that needs to replay the stored locale into the machine.
 */
export const LocaleSync = () => {
  const service = useRouteContext({
    from: '__root__',
    select: s => s.localeService,
  });

  useStartMachine(service);
  return null;
};

/** Compact language picker for the site header. */
export const LocaleSwitcher = () => {
  const { locale, setLocale } = useLocale();

  return (
    <label className='inline-flex items-center'>
      <span className='sr-only'>Language</span>
      <select
        value={locale}
        onChange={event => setLocale(event.target.value as Locale)}
        className='border-mono-line bg-mono-panel text-mono-dim hover:text-mono-fg focus-visible:outline-mono-orange-light w-fit cursor-pointer rounded-xl border px-2 py-1.5 font-mono text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2'
      >
        {LOCALE_LABELS.map(item => (
          <option key={item.value} value={item.value}>
            {item.label}
          </option>
        ))}
      </select>
    </label>
  );
};
