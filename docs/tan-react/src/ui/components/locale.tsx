import type { Fn } from '@bemedev/app';
import { useService } from '@bemedev/app-reactjs';
import { useRouteContext } from '@tanstack/react-router';
import { createIsomorphicFn } from '@tanstack/react-start';
import { getCookie, getRequestHeader } from '@tanstack/react-start/server';
import { useCallback } from 'react';

import {
  DEFAULT_LOCALE,
  LOCALE_COOKIE,
  LOCALES,
  type Locale,
} from '#/machines/locale';

import { translate } from '../shared.i18n';
import type { FC } from './types';

export { LOCALES, type Locale };

const LOCALE_LABELS: ReadonlyArray<{ value: Locale; label: string }> = [
  { value: 'en', label: 'English' },
  { value: 'fr-FR', label: 'Français' },
  { value: 'es-ES', label: 'Español' },
];

/**
 * Maps a language tag onto a supported locale, matching the exact tag first and
 * then its primary subtag, so `fr-CA` resolves to `fr-FR` and `en-GB` to `en`.
 */
const matchLocale = (value: string | null | undefined): Locale | undefined => {
  if (!value) return undefined;

  const tag = value.trim().toLowerCase();
  if (!tag || tag === '*') return undefined;

  const exact = LOCALES.find(locale => locale.toLowerCase() === tag);
  if (exact) return exact;

  const [language] = tag.split('-');
  return LOCALES.find(locale => locale.toLowerCase().split('-')[0] === language);
};

/** Parses an `Accept-Language` header into tags ordered by descending quality. */
const parseAcceptLanguage = (header: string | null | undefined): string[] => {
  if (!header) return [];

  return header
    .split(',')
    .map((part, index) => {
      const [tag, ...params] = part.trim().split(';');
      const quality = params
        .map(param => param.trim())
        .find(param => param.startsWith('q='));
      const weight = quality ? Number(quality.slice(2)) : 1;

      return {
        index,
        tag: tag.trim(),
        weight: Number.isFinite(weight) ? weight : 0,
      };
    })
    .filter(item => item.weight > 0)
    .sort((a, b) => b.weight - a.weight || a.index - b.index)
    .map(item => item.tag);
};

const firstSupported = (tags: Iterable<string>): Locale | undefined => {
  for (const tag of tags) {
    const locale = matchLocale(tag);
    if (locale) return locale;
  }
  return undefined;
};

/** Detects the preferred supported locale from the browser's language settings. */
const detectBrowserLocale = (): Locale | undefined => {
  if (typeof navigator === 'undefined') return undefined;

  const languages = navigator.languages?.length
    ? navigator.languages
    : [navigator.language];
  return firstSupported(languages);
};

export const readStoredLocale = (): Locale => {
  if (typeof document === 'undefined') return DEFAULT_LOCALE;

  const pattern = new RegExp(`(?:^|;\\s*)${LOCALE_COOKIE}=([^;]+)`);
  const match = document.cookie.match(pattern);
  const value = match?.[1] ? decodeURIComponent(match[1]) : undefined;
  return matchLocale(value) ?? detectBrowserLocale() ?? DEFAULT_LOCALE;
};

/**
 * Reads the persisted locale in both environments, falling back to the
 * browser's preferred language and finally to {@link DEFAULT_LOCALE}.
 *
 * On the server the browser sends the cookie and the `Accept-Language` header;
 * on the client the cookie is read from `document.cookie` and the preference
 * from `navigator.languages`.
 */
export const readLocaleCookie = createIsomorphicFn()
  .server((): Locale => {
    const stored = matchLocale(getCookie(LOCALE_COOKIE));
    if (stored) return stored;

    const header = getRequestHeader('accept-language');
    return firstSupported(parseAcceptLanguage(header)) ?? DEFAULT_LOCALE;
  })
  .client((): Locale => readStoredLocale());

/** Current locale and the event that switches it, read from `localeMachine`. */
export const useLocale = () => {
  const service = useRouteContext({
    from: '__root__',
    select: s => s.localeService,
  });

  const hooks = useService(service);
  const setLocale = useCallback(service.sender('CHANGE'), [service]);
  const Locale = hooks.wrap(s => s.context);

  const effect = (fn: Fn<[Locale], void>) => {
    return hooks.effect(s => s.context, fn);
  };
  return { setLocale, effect, Locale };
};

/** Compact language picker for the site header. */
export const LocaleSwitcher: FC = () => {
  const { setLocale, Locale } = useLocale();

  return (
    <Locale>
      {locale => (
        <label className='inline-flex items-center'>
          <span className='sr-only'>{translate('language.label').to(locale)}</span>
          <select
            value={locale}
            onChange={e => setLocale(e.target.value as Locale)}
            className='border-mono-line bg-mono-panel text-mono-dim hover:text-mono-fg focus-visible:outline-mono-orange-light w-fit cursor-pointer rounded-xl border font-mono text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2'
          >
            {LOCALE_LABELS.map(item => (
              <option key={item.value} value={item.value} className='p-2'>
                {item.label}
              </option>
            ))}
          </select>
        </label>
      )}
    </Locale>
  );
};
