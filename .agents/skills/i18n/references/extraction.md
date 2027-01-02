# Extracting strings from `.tsx` pages

## Scope

Only `.tsx` files. Treat `.ts` page data as a **manual** extension when it feeds
visible copy (a data module imported by the page). Never scan Markdown.

## Inventory with the scanner

```bash
node .agents/skills/i18n/scripts/scan-tsx.mjs <path>
node .agents/skills/i18n/scripts/scan-tsx.mjs <path>/<Page>.tsx --json
```

`<path>` is any folder or `.tsx` file in the current repository (for example a route
folder such as `<src>/routes/<page>`, a feature folder or a single component).

The scanner reports:

- `text` — JSX text nodes;
- `attr:<name>` — string values of `aria-label`, `aria-description`, `alt`, `title`,
  `placeholder`, `label`, `description`, `tooltip`, `errorMessage`, `emptyMessage`
  and similar user-facing props;
- `expr` — string literals in JSX child expressions, including conditional branches
  and fallbacks;
- `expr:dynamic` — template literals with `${...}` interpolation (manual work);
- `expr:concat` — `+` concatenation (likely needs one whole message);
- `attr:<name>:dynamic` — interpolated attribute values.

It intentionally skips generated files, tests, stories and text inside `<code>`,
`<pre>`, `<kbd>`, `<samp>`, `<script>` and `<style>`. It also filters obvious URLs,
filenames, import paths and hex colours.

The scanner is only an aid. Read the whole file and catch what it cannot:

- object/array data rendered by the page;
- `document.title = ...`;
- route metadata (`head: () => ({ meta: [...] })` in TanStack Router or equivalent);
- state values used as messages (`setError('...')`, toast payloads);
- multi-line template literals and concatenations;
- strings imported from `.ts` files.

## Translate or skip

| Kind                                                 | Action    | Examples                                                           |
| ---------------------------------------------------- | --------- | ------------------------------------------------------------------ |
| JSX text                                             | Translate | `<h1>Welcome</h1>`, `<>Save changes</>`                            |
| User-facing attributes                               | Translate | `aria-label='Close'`, `placeholder='Search'`, `alt='Team photo'`   |
| Visible string literals in expressions               | Translate | `{loading ? 'Loading…' : 'Done'}`, `{name \|\| 'Anonymous'}`       |
| Form labels, help text, empty states, errors, toasts | Translate | `No results`, `Invalid email`, `Saved`                             |
| `title`/`description` in route metadata              | Manual    | `head: () => ({ meta: [{ title: '...' }] })`                       |
| Brand/product names                                  | Decide    | Real brand names and third-party logos — keep unless the user asks |
| Code, commands, file names, URLs                     | Skip      | `<pm> add`, `src/app.tsx`, `https://...`                           |
| Route paths, query keys, event names                 | Skip      | `/settings`, `?challenge=`, `START`, `SELECT`                      |
| CSS classes, IDs, data/test attributes               | Skip      | `className`, `id`, `data-testid`, `key`                            |
| `role`, `aria-hidden`, `aria-controls`, `tabIndex`   | Skip      | Structural attributes                                              |
| Numbers, dates and counts that are only data         | Skip      | A chart value; translate only its label                            |
| Markdown prose                                       | Skip      | `.md`, `.mdx`, content collections                                 |

If a string is ambiguous, look at how it is rendered and ask: "Would a user read this
as language?" If yes, translate it.

## Key naming

Use semantic keys, grouped by section:

```ts
dt => ({
  hero: {
    title: 'Build better forms',
    subtitle: 'Model behaviour instead of tracking flags.',
    primaryCta: 'Get started',
    secondaryCta: 'Read the docs',
  },
  form: {
    progress: dt('Step {current:number} of {total:number}'),
    submit: 'Save changes',
    saved: dt('Saved {count:number} of {total:number} fields'),
  },
  errors: {
    required: 'This field is required',
    network: 'The network request failed',
  },
});
```

Rules:

1. **Stable**: changing the copy must not change the key.
2. **Semantic**: `hero.primaryCta`, not `text1` or `buildBetterForms`.
3. **Scoped**: one machine per page/domain, so the root can be omitted. Prefix shared
   sections (`header.nav.home`, `footer.license`).
4. **Consistent casing**: `camelCase` segments; dots only as path separators.
5. **One sentence per leaf**. If a sentence contains a link or `<strong>`, split at
   the boundary (see below) or use separate keys; never concatenate translated
   fragments.
6. **No duplicate leaves** unless the copy genuinely differs by context. Reuse a
   shared key when the meaning and grammar are identical.
7. **Arrays** for fixed ordered copy (`steps: ['One', 'Two', 'Three']`); keys per
   item for dynamic lists.
8. **Primitive leaves** are allowed for localized data: use a number or boolean leaf
   when the rendered value itself is numeric/boolean (`count: 3`, `enabled: true`).
   Keep translatable labels and sentences as strings; secondary locales must use the
   same primitive type.

## Parameterization

| Before                                                   | After                                                                                           |
| -------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `<p>Hello {name}</p>`                                    | `dt('Hello {name}')` → `translate('greeting', { name })`                                        |
| `<p>{count} items</p>`                                   | `dt('{count:number} items')` → `translate('items', { count })`                                  |
| `{count === 1 ? '1 item' : `${count} items`}`            | `dt('{count:plural}', { plural: { count: { one: '1 item', other: '{?} items' } } })`            |
| `Updated {date.toLocaleDateString()}`                    | `dt('Updated {date:date}', { date: { date: { dateStyle: 'medium' } } })`                        |
| `Status: {status === 'pending' ? 'Pending' : 'Shipped'}` | `dt('Status: {status:enum}', { enum: { status: { pending: 'Pending', shipped: 'Shipped' } } })` |
| `Online: {names.join(', ')}`                             | `dt('Online: {names:list}', { list: { names: { type: 'conjunction' } } })`                      |

Guidelines:

- Put the **whole** sentence in the message, including punctuation and surrounding
  words.
- Use `number` for formatted counts/amounts, `plural` for grammatical number, `date`
  for dates/times, `list` for enumerations and `enum` for labels driven by a finite
  union.
- The argument object must contain only placeholders that are present in the message.
  Extra arguments throw at runtime.
- Do not use a formatter marker without its options when the marker requires them:
  `enum` and `plural` always need options; `number`, `date` and `list` options are
  optional.
- For a boolean label, use two keys or an enum; do not translate `'true'`/`'false'`.
  A boolean leaf (`enabled: true`) is for localized data, not for label copy.
- Secondary locales may omit nested object properties and array elements; the runtime
  merges translations recursively and falls back to parent or main locales.
- When translating a whole object or array, argument keys are relative to the
  requested path (for example `translate('form', { progress: { current: 1 } })`).

## JSX patterns

### Plain text

```tsx
// Before
<h1>Account settings</h1>

// After
<h1>{translate('form.title').to(locale)}</h1>
```

### Adjacent text and inline elements

```tsx
// Before
<p>
  Read the <a href='/docs'>handbook</a> for the full story.
</p>
```

The library returns strings, not JSX. Split at the element boundary:

```tsx
<p>
  {translate('intro.readBefore').to(locale)}
  <a href='/docs'>{translate('intro.handbook').to(locale)}</a>
  {translate('intro.readAfter').to(locale)}
</p>
```

Keep the surrounding spaces inside the keys (`'Read the '` /
`' for the full story.'`) or add explicit `{' '}` in JSX. Do not build the sentence
with `+`.

### Conditional copy

```tsx
// Before
<span>{isLoading ? 'Loading…' : 'Ready'}</span>

// After
<span>
  {translate(isLoading ? 'status.loading' : 'status.ready').to(locale)}
</span>
```

Both branches must be keys. Do not translate only one side.

### Attributes

```tsx
// Before
<button aria-label='Close dialog'>×</button>

// After
<button aria-label={translate('dialog.close').to(locale)}>×</button>
```

Translate `aria-label`, `aria-description`, `alt`, `title`, `placeholder`, `label`,
`description` and tooltip/help props when they contain copy. Leave `role`,
`aria-hidden`, `aria-controls`, `id`, `data-*`, `className`, `href`, `to`, `src` and
`key` alone.

### Entities and whitespace

- Decode entities (`&amp;` → `&`, `&nbsp;` → space, `&copy;` → `©`) when moving text
  into a message.
- Collapse JSX line breaks/indentation to single spaces.
- Keep intentional trailing/leading spaces when a text node is adjacent to an
  element.

### Rich text

The library does not parse HTML or JSX. If the copy needs a link, bold word or inline
code:

1. Split into keys around the markup, or
2. Keep the markup in JSX and translate each text fragment, or
3. Use a placeholder and render the element outside the translated string.

Never pass translated HTML through `dangerouslySetInnerHTML`.

## Data arrays and imperative strings

A `.tsx` page often renders copy from a local array:

```tsx
const PLANS = [{ name: 'Pro plan', blurb: 'Everything you need to ship faster.' }];
```

The scanner will not see this because it is not JSX. Options:

- Move the copy into the machine and keep only IDs/numbers in the data array;
- Or keep the data array and translate each string at render time.

Prefer the first option when the data is purely presentational. Keep business data
(prices, codes, dates) in `.ts` and translate only its labels.

For `document.title` and route metadata, see `references/react.md`.

## Quality guidelines

- Translate meaning and intent, not word for word.
- Preserve placeholders exactly (`{name}`, `{count:plural}`) and keep punctuation
  appropriate for the target locale.
- Keep brand names, code samples and product names unchanged unless the user asks
  otherwise.
- Use the target locale's plural categories through `plural`; do not hardcode
  English's one/other logic.
- Keep UI strings concise; long translations can break layouts.
- Use consistent terminology across the page and the app.
- Do not translate strings that are already translated or already come from the
  machine.

## Markdown is out of scope

Do **not** apply this skill to `.md`, `.mdx` or content-collection Markdown. Those
files are prose, not `.tsx` UI. If a `.tsx` page renders Markdown, leave the Markdown
body alone and translate only the TSX chrome: buttons, labels, empty states, headings
defined in TSX, and accessibility text.
