# Changelog

## CHANGELOG

<details>
<summary>

## **[4.1.7] - 12/12/2026** => _11:27_

</summary>

### Breaking Changes

- **Deprecation**: `@bemedev/app-plugins` is deprecated and will be removed in the
  next minor version `4.2.0`. Plugins and utilities are dropped from `@bemedev/app`
  in favour of a new way of adding plugins. `4.1.7` is the last version of this
  library and it will not be compatible with `4.2.*` and later versions.

### Dependencies

- **Workspace Dependencies**: bump version to 4.1.7 to align with the workspace
  release of `@bemedev/app`. No runtime change.

</details>

<br/>

<details>
<summary>

## **[4.1.6] - 10/12/2026** => _23:23_

</summary>

### Fixes

- **Guard key resolution**: replace `KeysMatching` from `@bemedev/decompose` with an
  internal `SafeKeysMatching` that stops recursion on `any` properties, fixing
  infinite type recursion for loose machine contexts.

</details>

<br/>

<details>
<summary>

## **[4.1.5] - 09/12/2026** => _09:09_

</summary>

### Dependencies

- **Workspace Dependencies**: bump version to 4.1.5 to align with the workspace
  release of `@bemedev/app`. No runtime change.

</details>

<br/>

<details>
<summary>

## **[4.1.3] - 04/12/2026** => _07:22_

</summary>

### Dependencies

- **Workspace Dependencies**: bump version to 4.1.3 to align with the workspace
  release of `@bemedev/app`. No runtime change.

</details>

<br/>

<details>
<summary>

## **[4.1.0] - 01/12/2026** => _02:17_

</summary>

### Dependencies

- **Workspace Dependencies**: Bump version to 4.1.0 to align with the workspace
  release of `@bemedev/app`. No runtime change.

</details>

<br/>

<details>
<summary>

## **[4.0.2] - 30/11/2026** => _19:50_

</summary>

### Breaking changes

- **Family-wide 4.0.0**: the breaking changes announced in 3.3.1 are now released.
  `description` is removed from every token — **actions included** — and the
  `{ name, description }` (`Describer`) form is no longer accepted. Descriptions move
  to the `describe` method available on contracts and machines.

### Dependencies

- **Workspace Dependencies**: Bump version to 4.0.2 to align with the workspace
  release of `@bemedev/app`.

</details>

<br/>

<details>
<summary>

## **[3.3.1] - 26/11/2026** => _18:31_

</summary>

### Breaking changes

- **4.0.0 roadmap — AI agents first** (upcoming): the next major of the
  `@bemedev/app` family — `@bemedev/app-contract` included — focuses on AI agents and
  removes `description` from **every** token — **actions included** — in contracts
  and machines alike. The `{ name, description }` (`Describer`) form is no longer
  accepted: actions and guards are referenced by their plain string name, while
  states, actors, activities and transitions keep their shape minus the field.
  Descriptions for any token are added with the new `describe` method, available on
  both contracts and machines.
- **ESM-only**: the CommonJS export conditions were removed from every subpath.
- **Peer removed**: `@bemedev/app-utils-bemedev` is no longer a peer; the addons now
  import the shared helpers from `@bemedev/app-contract/bemedev`.

</details>

<br/>

<details>
<summary>

## **[3.2.0] - 25/11/2026** => _04:14_

</summary>

### Features

- **`createUtilities`**: build the lazy plugin map of a utility module, caching the
  result per addons object and resolving `sync`/`async` entries on first access.
- **`same`**: declare one implementation for both execution modes.
- **`RESOLVE`**: resolve the whole utility map eagerly and synchronously.
- **Addons**: expose the built-in helper map (`assign`, `filter`, `erase`, `batch`,
  `_for`, `_while`, `_doWhile`, `guardBatch`, `sendTo`, activity and timer helpers)
  with contract-derived types.
- **Subpaths**: ship `addons`, `bemedev`, `decompose`, `internal`, `same`, `types`
  and `typings`.
- **`AnyMachine`**: describe the machine surface with contract-derived properties.

### Dependencies

- Depend on `@bemedev/app-contract` and `@bemedev/decompose`, and peer on
  `@bemedev/app-utils-bemedev` and `@bemedev/typings`.

- <u>Test coverage **_100%_**</u>

</details>

<br/>
