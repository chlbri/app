---
name: jsdoc
description:
  Enforce comprehensive JSDoc documentation standards across TypeScript files. Use
  when adding or refactoring JSDoc comments for methods, properties, classes, types,
  and functions.
---

# JSDoc Guidelines

Enforce complete, rich, and clean JSDoc documentation across TypeScript source files.

## Main Rule

- **Run Lint Verification**: After adding or modifying JSDoc comments on any file,
  check the closest `package.json` (relative to the target file or workspace
  directory). If a `lint` script exists in that `package.json`, run the project's
  lint script/command (using the package manager defined by the repository, e.g.
  `npm run lint`, `pnpm run lint`, `yarn lint`) to validate code quality, formatting,
  and linting standards.

## Rules

### 1. Complete Coverage

- Add JSDoc comments for **all** methods, getters, setters, functions, and
  constructors.
- Add JSDoc comments for **all** class variables and properties (including `private`
  and `protected`).

### 2. Access Modifiers & Naming

- Use TypeScript access modifiers (`private`, `protected`, `public`) instead of
  JavaScript hash `#` private field syntax.
- Maintain consistent property naming conventions (e.g. `__field`).

### 3. Rich `{@linkcode}` References & Categorization

- Use `{@linkcode SymbolName}` to reference class names, method names, property
  names, types, parameters, and return types inside JSDoc descriptions, `@param`,
  `@returns`, and `@see`.
- When referencing a top-level **type**, **interface**, or **class** with
  `{@linkcode ...}`:
  - Prefix with ` type`, ` class`, or ` interface` before the `{@linkcode ...}`
    reference.
  - Example: type {@linkcode MyType}
  - Example: class {@linkcode MyClass}
  - Example: interface {@linkcode MyInterface}
- **Property/Method Exception:** If the `{@linkcode ...}` reference points to a
  property or method of a class, interface, or type (e.g. `MyClass.method`), **do NOT
  prefix with `-- type`, `-- class`, or `-- interface`**.

### 4. `@template` Parameter Typing with `{@linkcode}`

- When using `@template` and you need to type the template parameter using
  `{@linkcode ...}`, put `| {@linkcode TargetType} \`ParamName\`` to type the
  template parameter.
- Wrap the template parameter name in backticks.

Example:

```ts
/**
 * Function type signature for adding options to a configuration object.
 *
 * @template E - Event object type.
 * @template Pc - Private context type.
 * @template | {@linkcode MyType} `Tc` - Public context type.
 * @template Ta - Tag string type.
 * @template Mo - Configuration options type.
 * @template L - Existing options type.
 */
export type AddOptions_F<
  E extends EventObject = EventObject,
  Pc = any,
  Tc extends MyType = MyType,
  Ta extends string = string,
  Mo extends MyConfig = MyConfig,
  L extends MyConfig = MyConfig,
> = <const T extends Mo>(option: AddOptionsParam_F<E, Pc, Tc, Ta, T, L>) => L & T;
```

### 5. `@see` section

This section concerns all main tokens (functions, methods, interfaces, types,
classes, variables, etc...) used inside the elements we want to document. Put only
relevant tokens

### 6. `@see` Reference Deduplication

- **Do NOT list a token in `@see` if it is already mentioned in the JSDoc body
  description, `@param`, or `@returns`.**
- Only include tokens under `@see` if they provide useful context and are **NOT**
  referenced elsewhere in that same JSDoc block.
- Omit the `@see` tag entirely if all relevant symbols are already linked in the
  description or parameter/return tags.

### 7. `@see` Formatting Rules

- **Only one `@see` tag per JSDoc block.** Combine multiple references into a single
  `@see` tag line.
- Example: `@see -- type {@linkcode MyType}`
- Example: `@see {@linkcode MyClass.method}` (no `-- class` prefix because `.method`
  is a property/method).
- When referencing a top-level **type**, **interface**, or **class** with
  `{@linkcode ...}`:
  - Prefix with `-- type`, `-- class`, or `-- interface` before the `{@linkcode ...}`
    reference.
  - Example: -- type {@linkcode MyType}
  - Example: -- class {@linkcode MyClass}
  - Example: -- interface {@linkcode MyInterface}

### 8. Functions with Multiple Signatures (Overloads)

- For functions or methods with multiple overload signatures, **only add JSDoc
  comments to the overload definitions (signatures)**.
- Do **NOT** add JSDoc comments to the implementation signature.

Example:

````ts
/**
 * Reads a key from a {@linkcode Store} and returns a reactive value,
 * re-rendering only when the selected slice changes.
 *
 * Internally delegates to {@linkcode useSync}, which wraps
 * `useSyncExternalStore` with a memoized selector and equality check.
 *
 * @example
 *   ```ts
 *   const store = new Store({ count: 0 });
 *   const count = readValue(store, 'count');
 *   ```;
 *
 * @template T - Type of the stored object.
 * @template K - Key of the selected value.
 *
 * @param store - Source store of type {@linkcode Store}.
 * @param key - Key of the value to read.
 * @param options - Configuration options.
 * @param options.equals - Optional equality comparator function of type
 *   {@linkcode Equals_F}.
 *
 * @returns The current selected value of type `T[K] | undefined`.
 */
export function readValue<T, K extends keyof T>(
  store: Store<T>,
  key: K,
  options?: { equals?: Equals_F<T[K]> },
): T[K] | undefined;

/**
 * Reads a key from a {@linkcode Store} and returns a reactive value of type
 * `T[K]`, initialized with `defaultValue`.
 *
 * @template T - Type of the stored object.
 * @template K - Key of the selected value.
 *
 * @param store - Source store of type {@linkcode Store}.
 * @param key - Key of the value to read.
 * @param options - Configuration options including mandatory `defaultValue`.
 * @param options.defaultValue - Initial value for the subscriber of type `T[K]`.
 *
 * @returns The current selected value of type `T[K]`.
 */
export function readValue<T, K extends keyof T>(
  store: Store<T>,
  key: K,
  options: { equals?: Equals_F<T[K]>; defaultValue: T[K] },
): T[K];

// Implementation below is not documented with JSDoc
export function readValue<T, K extends keyof T>(
  store: Store<T>,
  key: K,
  options: { equals?: Equals_F<T[K]>; defaultValue?: T[K] } = {},
): T[K] | undefined {
  // ...The implementation you want
}
````

### 9. Others

Add also jsdoc to type definitions, even if they are alias

so this :

```ts
//before
//****
export type MyAlias<T, R = T> = MyClass<T, R>;

//after
//****
/**
 * Type alias for -- class MyClass<T, R>.
 *
 * @template {unknown} T - The type of the source.
 * @template {unknown} R - The result type of the operator, defaults to T.
 */

export type MyAlias<T, R = T> = MyClass<T, R>;
```
