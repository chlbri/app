# `@bemedev/i18n` API reference

Everything below is verified against `@bemedev/i18n` 1.3.x and `@bemedev/i18n-cli`
1.3.x. Keep this file as the source of truth when the skill and the code disagree.

## Install

```bash
# Use the package manager discovered from the project's lockfile.
<pm> add @bemedev/i18n
<pm> add -D @bemedev/i18n-cli
```

`@bemedev/i18n-cli` peers on `@bemedev/i18n`, so both are needed.

## `create`

```ts
import { create } from '@bemedev/i18n';

// Unnamed machine: the config literal is inferred.
const machine = create(
  dt => ({ localee: 'en', greeting: dt('Hello {name}!') }),
  'en',
);

// Named machine: the CLI registers it and pre-computes its typings.
const named = create(
  'profile',
  dt => ({ localee: 'en', greeting: dt('Hello {name}!') }),
  'en',
);
```

- `create(config | define => config, ...fallbacks)` returns
  `I18n<Config, Fallbacks>`.
- `create('name', config | define => config, ...fallbacks)` returns
  `NamedI18n<'name', LanguageMessages, Fallbacks>`.
- The fallbacks are locales seeded with the base config. They participate in the
  locale fallback chain.
- The named overload **only type-checks when `'name'` exists in the generated
  registry**. Write the machine, run `i18n-cli generate`, then typecheck.
- A named machine's `config` is typed as the broad `LanguageMessages`, not the
  literal config. This matters for `translation.fromMachine` — see below.
- Config leaves may be strings, `dt(...)` messages, numbers or booleans. Numbers and
  booleans are returned as-is and must keep the same primitive type in every locale.

### Statically evaluable config

The CLI does not execute the file. It walks the AST and understands:

- string, number, boolean, null and undefined literals;
- object and array literals, including spreads;
- `dt(...)` calls;
- arrow/function config factories;
- `as const`, `satisfies`, parentheses and non-null wrappers;
- references to top-level variable declarations in the same file.

It does **not** understand computed property names, conditional/logical expressions,
template expressions, imported values or most other calls. Keep the machine config
declarative.

## Machine members

```ts
machine.config; // the base config
machine.translations; // locale -> translation tree
machine.locales; // string[] of installed locales
machine.name; // registered name, for named machines
```

### `translate(key, ...args?)`

Returns a locale resolver that is also callable:

```ts
const invite = machine.translate('greeting', { name: 'Ada' });

invite.to('fr-FR'); // string
invite('fr-FR'); // same string
```

- `key` is a literal path from the config/registry.
- `args` are required when the message has parameters and must be omitted when it has
  none.
- The locale argument is optional; it defaults to the first/fallback locale at
  runtime. Prefer passing the locale explicitly.

### `translateWithLocale(locale, value)`

Direct translation for one locale:

```ts
// No parameters: a bare path is accepted.
machine.translateWithLocale('fr-FR', 'intro.title');

// Parameters: use the { key, args } descriptor.
machine.translateWithLocale('fr-FR', { key: 'greeting', args: { name: 'Ada' } });
```

- `translateWithLocale(locale, { key: '...' })` without `args` is **not** accepted.
  Use the bare key for a no-parameter message, or include `args` for a parameterized
  message.
- For a no-parameter key, both the bare string and `{ key, args: {} }` work.

### `provideTranslation(locale, config | define => config)`

Returns a **new** machine with the locale installed. It copies the existing
translations and preserves the registered name.

```ts
const i18n = machine
  .provideTranslation('fr-FR', dt => ({
    localee: 'fr-FR',
    greeting: dt('Bonjour {name} !'),
  }))
  .provideTranslation('de-DE', { localee: 'de-DE', greeting: 'Hallo {name}!' });
```

- Secondary translations may be partial; missing keys fall back.
- The function form receives `dt` exactly like `create`.
- **Do not pass a `translation.fromMachine(...)` callable directly.** The method
  treats functions as config builders; the callable is invoked with `dt` and throws
  `key.split is not a function`. Pass `<translation>.config`.

## `translation`

```ts
import { translation } from '@bemedev/i18n';

const fr = translation(
  dt => ({ localee: 'fr-FR', greeting: dt('Bonjour {name} !') }),
  'fr-FR',
);

fr('greeting', { name: 'Ada' }); // 'Bonjour Ada !'
fr.config; // the raw translation tree
```

- `translation(config, locale?)` is a callable translator with a `config` property.
- The locale defaults to `'en-US'`.
- The tree is checked structurally but does not require every key of a machine.

### `translation.derived<Config>(...)`

Requires **every** key of `Config` (after `RequiredTranslations`). Use it when you
want a complete translation checked against a literal config:

```ts
import type { ProfileConfig } from './profile.i18n';

const fr = translation.derived<ProfileConfig>(
  dt => ({
    localee: 'fr-FR',
    // every key of ProfileConfig is required
  }),
  'fr-FR',
);
```

### `translation.fromMachine<Machine>(...)`

Same completeness rule, but derives the shape from a machine type:

```ts
import type { ProfileMachine } from './profile.i18n';

const fr = translation.fromMachine<ProfileMachine>(
  dt => ({
    localee: 'fr-FR',
    // every key of ProfileMachine.config is required
  }),
  'fr-FR',
);
```

`fr.config` is the tree to pass to `provideTranslation`.

#### Named-machine caveat

`translation.fromMachine<typeof machine>` only works when `machine` is an **unnamed**
`create(...)` instance whose literal config was inferred.

For a named machine, `typeof machine` is `NamedI18n<Name, LanguageMessages, ...>`;
its `config` is `LanguageMessages`, so `infer18<typeof machine>` collapses to `never`
and every key call becomes a type error. The fix is the type alias pattern used by
the skill:

```ts
const config = (dt: DefineTransition_F) => ({/* literal tree */});

export type ProfileConfig = ReturnType<typeof config>;
export type ProfileMachine = I18n<ProfileConfig, ['en']>;

export const machine = create('profile', config, 'en');
```

Then `translation.fromMachine<ProfileMachine>` keeps literal keys and parameters,
without creating a second runtime machine.

## Message syntax

A message is a string with `{name}` placeholders. A placeholder may carry a formatter
after a colon: `{name:type}`.

| Marker           | Argument type | Options                                       | Example output        |
| ---------------- | ------------- | --------------------------------------------- | --------------------- |
| `{name}`         | anything      | none                                          | `Hello Ada`           |
| `{count:number}` | number        | `number: { count: Intl.NumberFormatOptions }` | `1,234 items`         |
| `{date:date}`    | Date/number   | `date: { date: Intl.DateTimeFormatOptions }`  | `Updated Oct 1, 2023` |
| `{count:plural}` | number        | `plural: { count: { one, other, ... } }`      | `1 item` / `3 items`  |
| `{status:enum}`  | enum keys     | `enum: { status: { key: 'label' } }`          | `Status: shipped`     |
| `{names:list}`   | string[]      | `list: { names: Intl.ListFormatOptions }`     | `Ada, Grace and Lin`  |

### Options

```ts
dt('Updated {date:date}', { date: { date: { dateStyle: 'medium' } } });

dt('{amount:number}', {
  number: { amount: { style: 'currency', currency: 'EUR' } },
});

dt('{count:plural}', {
  plural: {
    count: {
      one: '1 item',
      other: '{?} items',
      // zero/two/few/many are optional CLDR categories
    },
  },
});

dt('Status: {status:enum}', {
  enum: { status: { pending: 'Pending', shipped: 'Shipped' } },
});

dt('Online: {names:list}', {
  list: { names: { style: 'long', type: 'conjunction' } },
});
```

- `plural.other` is mandatory and must contain the `{?}` marker. The marker is
  replaced with the locale-formatted number.
- `enum` options are mandatory; the argument type is the union of enum keys.
- `number`, `date` and `list` options are optional. Omitting them uses the locale's
  default `Intl` formatting.
- A message can contain several placeholders and several formatter types.
- The argument object must contain **only** placeholders that appear in the message.
  Extra arguments crash the substitution (`match!` is `null`), so keep call sites and
  templates in sync.

## Literal leaves

A translation leaf can be:

- a string message, optionally with `{name}` placeholders and formatters;
- a `dt(...)` message of type `CustomMessage`;
- a number;
- a boolean.

Numbers and booleans are not formatted; they are returned as-is and fall back like
other leaves. A secondary locale must use the same primitive type as the base config
(`number` stays `number`, `boolean` stays `boolean`). Falsy leaves such as `0` and
`false` are valid and preserved.

## Structure

Nested objects and arrays are both supported:

```ts
create(
  dt => ({
    nav: { home: 'Home', docs: 'Docs' },
    steps: ['One', 'Two', 'Three'],
    counter: { total: 4, enabled: true },
    'flat.key': 'Also works',
  }),
  'en',
);
```

- Paths use dots: `nav.home`, `steps.[0]`, `flat.key`.
- Literal dotted keys win over traversal. Do not mix a literal `'a.b'` key and a
  nested `{ a: { b } }` tree for the same path.
- Translating a container returns a translated object/array.
- Nested objects and arrays resolve recursively across the locale chain. A secondary
  locale may omit nested properties or array elements; missing leaves fall back to
  the highest-priority locale that defines them.
- When translating a container, pass arguments keyed relative to the requested path:
  `translate('nav', { badge: { count: 2 } })`. Full dot-paths such as
  `{ 'nav.badge': { count: 2 } }` remain accepted as a fallback.
- Number and boolean leaves are included in translated containers and keep their
  primitive types.
- Arrays are best for fixed, ordered copy. For dynamic lists, prefer one key per item
  or a parameterized message.

## Locale fallback

The resolver walks:

1. the requested locale (`fr-CA`);
2. its hyphen parents (`fr`);
3. every installed locale, in insertion order (`en`, ...).

The base locale passed to `create` is installed, so a missing key eventually falls
back to the base text. If no translation matches, the result is `''`. Install locales
that should be selectable, even if they only contain a subset.

Resolution is recursive for containers: nested objects and arrays merge across every
candidate, so untranslated nested properties and missing array elements fall back to
parent or main locales. Leaf values (strings, `CustomMessage`, numbers, booleans) use
the first candidate that defines them; falsy leaves such as `0` and `false` are kept.

## Registry (`i18n-cli`)

`i18n-cli generate` scans `**/*.i18n.ts` for named `create(...)` calls and writes
`i18n.gen.ts`:

```ts
import type { _I18nMessage } from '@bemedev/i18n';

declare module '@bemedev/i18n' {
  interface Register {
    profile: {
      // Every addressable container and leaf path.
      paths:
        | 'form'
        | 'form.title'
        | 'form.submit'
        | 'form.progress'
        | 'status'
        | 'status.saved';

      // Only paths that take parameters.
      params: { 'form.progress': { current: number; total: number } };

      // The translated value type of every path.
      values: {
        form: { title: string; submit: string; progress: string };
        'form.title': string;
        'form.submit': string;
        'form.progress': string;
        status: { saved: string };
        'status.saved': string;
      };

      // Partial locale shape used by provideTranslation.
      translation: Partial<{
        form: { title: _I18nMessage; submit: _I18nMessage; progress: _I18nMessage };
        status: { saved: _I18nMessage };
      }>;
    };
  }
}
```

- The generated file is a normal `.ts` file that must be part of the TypeScript
  program. Add it to `tsconfig.include`, or import it for its side effect.
- The metadata pre-computes number and boolean leaves with their primitive types
  (`'count': number; 'enabled': boolean`).
- Nested objects in `translation` are wrapped in `Partial` and array items allow
  `undefined`, so sparse secondary locales type-check at every depth.
- Container argument types are keyed relative to the requested path.
- The file is deterministic, sorted by machine name and safe to commit if the repo
  tracks generated files.
- The CLI ignores unnamed machines and files that only call
  `translation.fromMachine`.
- A duplicate machine name is skipped with a warning.
- **When no machines are found, the CLI deletes the existing `i18n.gen.ts`.**
- The CLI understands `create` and `createI18n`; the name must be a string literal
  and the config must be statically evaluable.

CLI options:

| Option           | Meaning                                   |
| ---------------- | ----------------------------------------- |
| `--cwd, -c`      | Glob root and output directory.           |
| `--glob, -g`     | Machine glob. Default `**/*.i18n.ts`.     |
| `--excludes, -e` | Extra globs to exclude.                   |
| `--dry-run, -d`  | Print the registry instead of writing it. |

`i18n-cli watch` (alias `dev`) regenerates on change.

## Utility types

```ts
import type {
  ConfigFrom,
  KeysFrom,
  TranslationsFrom,
  TranslationFrom,
  KeyFrom,
} from '@bemedev/i18n/class';
```

- `ConfigFrom<T>` — config of a machine type.
- `KeysFrom<T>` — locale union of a machine type.
- `TranslationsFrom<T>` / `TranslationFrom<T>` — translation trees.
- `KeyFrom<T>` — type-only locale key (deprecated).

Properties prefixed with `__` (`machine.__key`, `machine.__translation`) exist for
typing only and are `undefined` at runtime. Do not use them in application code; the
`Config`/`Machine` alias pattern is safer and readable.

## Quick gotcha list

A named machine only type-checks after `i18n-cli generate` has written its registry
entry. Write the machine, run the CLI, then wire `translate` and typecheck.

1. `i18n.gen.ts` must be in the TypeScript program; otherwise the module augmentation
   never applies and named keys are `string`.
2. `translation.fromMachine<typeof namedMachine>` degrades to `never`; use the
   exported `Machine` alias.
3. Pass `.config` to `provideTranslation`, not the translator callable.
4. `translateWithLocale` needs `{ key, args }` for parameterized messages; a bare key
   is enough for no-parameter messages.
5. Extra arguments crash substitution; missing arguments leave placeholders
   unresolved.
6. `plural.other` must contain `{?}`; `enum` options are mandatory.
7. `i18n-cli` deletes the registry when it finds no machines.
8. `localee` is an ordinary message key used by the examples, not a library reserved
   word.
9. Number and boolean leaves are values, not message templates; they must keep their
   primitive type in every locale.
10. Container translation arguments are keyed relative to the requested path; full
    dot-paths still work as a fallback.
