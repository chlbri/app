# React and router wiring

The library has no React bindings. Keep the integration small: a locale context or a
locale state, the machine's typed `translate`, and a locale switcher. Do not add a
second i18n runtime.

`<alias>` below is the path alias discovered from the current repository's
`tsconfig.json` (for example `@/`, `~` or similar). Replace it and adjust every path
to match the existing layout of the project you are working in.

## Locale type

Derive the union from the composed machine so adding a locale updates the type
automatically:

```ts
// <alias>/i18n/profile.ts
export type Locale = (typeof i18n)['locales'][number];
```

If several machines share the same locales, define the union once (for example in
`<src>/i18n/locales.ts`) and reuse it. Keep the machine's `locales` list and the
union in sync.

## Locale as an `@bemedev/app` state machine (preferred when the app already uses it)

When the app already uses `@bemedev/app`, do **not** add a React context provider.
Model the locale as machine states and expose the service through the app's existing
router/service context.

```ts
// <alias>/machines/locale.ts
import { createMachine } from '@bemedev/app';
import { type } from '@bemedev/app-contract/typings';

export const LOCALES = ['en', 'fr-FR', 'es-ES'] as const;
export type Locale = (typeof LOCALES)[number];

export const LOCALE_EVENT = {
  en: 'EN',
  'fr-FR': 'FR',
  'es-ES': 'ES',
} as const satisfies Record<Locale, string>;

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
```

Create one service in the root route/component context, start it with the runtime
helper the app already uses, and expose a `useLocale` hook. The router calls below
are illustrative; adapt them to the router installed in the project.

```tsx
import { LOCALE_EVENT, LOCALES, type Locale } from '<alias>/machines/locale';
// <alias>/i18n/locale.tsx
import { useService } from '@bemedev/app-reactjs';
import { useRouteContext } from '@tanstack/react-router';
import { useCallback, useEffect } from 'react';

const readCookieLocale = (): Locale => {
  const match = document.cookie.match(/(?:^|;\s*)locale=([^;]+)/);
  const value = match?.[1] ? decodeURIComponent(match[1]) : 'en';
  return (LOCALES as readonly string[]).includes(value) ? (value as Locale) : 'en';
};

export const useLocale = () => {
  const service = useRouteContext({
    from: '__root__',
    select: s => s.localeService,
  });
  const hooks = useService(service);
  const locale = hooks.state({ selector: ({ value }) => value as Locale });

  const setLocale = useCallback(
    (next: Locale) => service.send(LOCALE_EVENT[next]),
    [service],
  );

  return { locale, setLocale };
};

/** Starts the service and replays the stored cookie after hydration. */
export const LocaleSync = () => {
  const service = useRouteContext({
    from: '__root__',
    select: s => s.localeService,
  });
  // Use the app's existing helper for starting a service, if one exists.
  // Otherwise start it here with the runtime's start API.
  useEffect(() => {
    service.start?.();
    const stored = readCookieLocale();
    if (stored !== service.value) service.send(LOCALE_EVENT[stored]);
  }, [service]);

  return null;
};
```

```tsx
// <src>/routes/__root.tsx
context: () => ({
  localeService: createLocaleService(), // service made from `localeMachine`
}),

shellComponent: RootShell,

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang='en' suppressHydrationWarning>
      <body>
        <LocaleSync />
        {children}
      </body>
    </html>
  );
}
```

Rules:

- One state per locale, one event per locale. State names are the locale codes.
- Persist the cookie from a machine action, not from component effects.
- `useLocale()` subscribes through `useService`; there is no provider to wrap.
- `LocaleSync` starts the service and replays the cookie after hydration, so SSR and
  the first client render agree. Read the cookie in `beforeLoad` and seed the service
  only if server-rendered language is required.
- Only adopt the state-machine shape if the app already has an `@bemedev/app`
  runtime; do not mix in a second locale state carried by React context.

## Locale context (fallback when there is no state-machine runtime)

A context that stores only the locale is enough. Pages keep using the machine's typed
`translate`:

```tsx
// <alias>/i18n/locale.tsx
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

// Use './locales' instead when several machines share the same union.
import type { Locale } from './profile';

const LOCALE_COOKIE = 'locale';

type LocaleContextValue = { locale: Locale; setLocale: (locale: Locale) => void };

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({
  children,
  initialLocale = 'en',
}: {
  children: ReactNode;
  initialLocale?: Locale;
}) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    document.documentElement.lang = next;
    document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
  }, []);

  const value = useMemo(() => ({ locale, setLocale }), [locale, setLocale]);

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  const value = useContext(LocaleContext);
  if (!value) throw new Error('useLocale must be used inside <LocaleProvider>');
  return value;
}
```

Then a page uses the fully typed call:

```tsx
import { useLocale } from '<alias>/i18n/locale';
import { translate } from '<alias>/i18n/profile';

export function AccountForm() {
  const { locale } = useLocale();

  return (
    <section>
      <h1>{translate('form.title').to(locale)}</h1>
      <button>{translate('form.submit').to(locale)}</button>
      <p>{translate('form.progress', { current: 1, total: 3 }).to(locale)}</p>
    </section>
  );
}
```

This is the least magical option:

- keys, arguments and the locale union are checked by the machine;
- no casts and no second translation state;
- a page can import a different machine without changing the provider.

### Do not re-wrap `translate`

`translate(key, args)` returns a **locale resolver**, not a string. The resolver is
callable and has a `.to` method; both take the locale and return the text.

A helper such as `const t = (key, args) => translate(key, args).to(locale)` looks
convenient, but its type loses the key-to-arguments correlation: `Parameters`
collapses the generic signature into a union, so a parameterized key can be called
without its arguments. Keep `.to(locale)` at the call site, or wrap only specific
keys in page-level helpers. Do not cast a generic bound `t` back to
`typeof translate` either: that makes the return type a resolver again and JSX will
reject it.

## Locale switcher

```tsx
import { useLocale } from '<alias>/i18n/locale';
import type { Locale } from '<alias>/i18n/profile';

const LOCALES: ReadonlyArray<{ value: Locale; label: string }> = [
  { value: 'en', label: 'English' },
  { value: 'fr-FR', label: 'Français' },
  { value: 'de-DE', label: 'Deutsch' },
];

export function LocaleSwitcher() {
  const { locale, setLocale } = useLocale();

  return (
    <label>
      <span className='sr-only'>Language</span>
      <select
        value={locale}
        onChange={event => setLocale(event.target.value as Locale)}
      >
        {LOCALES.map(item => (
          <option key={item.value} value={item.value}>
            {item.label}
          </option>
        ))}
      </select>
    </label>
  );
}
```

- The language names in the switcher are intentionally written in their own language
  (`Français`, `Deutsch`); do not translate them into the current UI language.
- Translate the screen-reader label (`Language`) through a shared/common machine, or
  keep it in the app's base language if there is no shared machine.
- Use a `<select>` or buttons with `aria-pressed`; never a div with a click handler.

## SSR and hydration

Client-only locale detection causes hydration mismatches and bad SEO. Prefer a cookie
read on the server.

Generic shape (adapt to the router and root-route API installed in the project):

```tsx
import { LocaleProvider } from '<alias>/i18n/locale';
import { readLocaleCookie } from '<alias>/i18n/server';
// <src>/routes/__root.tsx
import { createRootRoute, Outlet } from '@tanstack/react-router';

export const Route = createRootRoute({
  beforeLoad: async () => ({ locale: await readLocaleCookie() }),
  component: Root,
});

function Root() {
  const { locale } = Route.useRouteContext();

  return (
    <LocaleProvider initialLocale={locale}>
      <Outlet />
    </LocaleProvider>
  );
}
```

- `readLocaleCookie` is a server function that reads the `locale` cookie and
  validates it against the supported locales.
- The returned value is a string, so it is serializable through route context.
- Set `<html lang={locale}>` in the root document/shell. Some routers expose a
  `shellComponent`; adapt the attribute there.
- When the user switches locale, update the cookie and
  `document.documentElement.lang`. If the app supports full page reloads, reload;
  otherwise let React re-render.
- For TanStack Start, consult the installed version's docs for server functions and
  the root shell. The shape above is intentionally minimal.

If a cookie is not possible, initialize with the base locale on the server and update
from `localStorage` in an effect. Accept that the first paint is in the base locale
and document it; do not read `localStorage` during render.

## `head` and `document.title`

Route metadata is user-facing but not JSX. The scanner does not see it.

- If the router gives `head` access to the locale (loader data or route context),
  translate title/description with the same machine keys.
- Otherwise keep SEO metadata in the base language and say so explicitly.
  Half-translated metadata is worse than consistently base-language metadata.
- `document.title` assignments in effects must use a translated key and the current
  locale. Do not concatenate translated fragments.

Conceptual example (adapt the route factory and `head` signature to the router
version installed in the project):

```tsx
export const Route = createFileRoute('/<page>/')({
  loader: () => ({ locale: readLocaleCookie() }),
  head: ({ loaderData }) => ({
    meta: [
      { title: translate('meta.title').to(loaderData.locale) },
      {
        name: 'description',
        content: translate('meta.description').to(loaderData.locale),
      },
    ],
  }),
});
```

For `document.title`:

```tsx
useEffect(() => {
  document.title = translate('meta.title').to(locale);
}, [locale]);
```

## Rich text

The library returns strings. For a sentence with a link or `<strong>`:

- split at the boundary into keys around the element; or
- translate the fragments and keep the JSX markup.

Example:

```tsx
<p>
  {translate('intro.readBefore').to(locale)}
  <a href='/docs'>{translate('intro.handbook').to(locale)}</a>
  {translate('intro.readAfter').to(locale)}
</p>
```

Never use `dangerouslySetInnerHTML` with translated content.

## Existing provider

If the app already has a locale provider or a route-level locale, reuse it:

- Keep the existing storage and routing behavior.
- Import the machine's `translate` and read the existing locale.
- Do not add `LocaleProvider` a second time.
- If the existing provider exposes a `t` function from another library, do not wrap
  it around `@bemedev/i18n`; either migrate the call sites or keep the existing
  library and skip this skill. Mixing two runtimes is a bug factory.

## Checklist

- [ ] Locale union derived from the composed machine.
- [ ] In a `@bemedev/app` project, one locale **machine/service**; in a plain React
      app, one context provider or the app's existing one.
- [ ] `translate(key, args).to(locale)` used at call sites; no lossy generic `t`
      wrapper.
- [ ] Locale switcher is accessible and persists the choice.
- [ ] `<html lang>` updated with the locale.
- [ ] SSR renders the stored locale; no `localStorage` read during render. With a
      locale machine, replay the cookie from an effect after hydration unless you
      seed the service in `beforeLoad`.
- [ ] `head`/`document.title` handled consistently.
- [ ] Rich text split into keys, not injected as HTML.
