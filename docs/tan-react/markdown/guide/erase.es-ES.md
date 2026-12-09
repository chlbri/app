---
title: 'erase'
summary: 'Elimina claves del contexto o borra todo el contexto.'
group: action-helpers
order: 8
tags:
  - acciones
  - contexto
---

## Qué hace

`erase(...keys)` pone en `undefined` las claves de contexto indicadas, lo que las
elimina del contexto. Las claves son **relativas al objeto de contexto**:

```ts
machine.provideOptions(({ erase }) => ({
  actions: { clearError: erase('error'), clearUserEmail: erase('user.email') },
}));
```

Use `'error'` o `'user.email'`, no `'context.error'`.

## Varias claves

`erase` acepta cualquier número de claves en una sola llamada:

```ts
machine.provideOptions(({ erase }) => ({
  actions: { clearForm: erase('name', 'email', 'age') },
}));
```

El mismo resultado puede expresarse con [`batch`](/docs/batch):

```ts
machine.provideOptions(({ batch, erase }) => ({
  actions: { clearForm: batch(erase('name'), erase('email'), erase('age')) },
}));
```

## Borrarlo todo

Llamar a `erase()` sin claves reemplaza todo el contexto por `undefined`:

```ts
machine.provideOptions(({ erase }) => ({ actions: { wipe: erase() } }));
```

Prefiera un [`assign`](/docs/assign) sin clave explícito cuando el siguiente contexto
tenga una forma conocida; es más claro que borrar el objeto y reconstruirlo.

## Siguientes pasos

- [filter](/docs/filter) — eliminar elementos de un array o entradas de un registro.
- [assign](/docs/assign) — escribir valores nuevos.
- [batch](/docs/batch) — combinar varias eliminaciones.
