---
title: 'batch'
summary: 'Ejecuta varias acciones en orden como una sola acción con nombre.'
group: action-helpers
order: 3
tags:
  - acciones
  - composición
---

## Qué hace

`batch` agrupa acciones en una sola acción. Las acciones se ejecutan de forma
secuencial y cada una ve el contexto producido por la anterior, de modo que las
acciones posteriores pueden leer las escrituras anteriores.

```ts
machine.provideOptions(({ assign, batch, erase }) => ({
  actions: {
    resetForm: batch(
      erase('name'),
      erase('email'),
      assign('step', () => 'identify'),
    ),
  },
}));
```

Una transición solo necesita referenciar el nombre externo:

```ts
on: {
  RESET: { actions: 'resetForm' },
}
```

## Orden de ejecución

`batch` conserva el orden en que se pasan:

```ts
machine.provideOptions(({ assign, batch }) => ({
  actions: {
    doubleIncrement: batch(
      assign('count', ({ context }) => context.count + 1),
      assign('count', ({ context }) => context.count + 1),
    ),
  },
}));
```

La segunda asignación lee el valor escrito por la primera; el resultado es
`count + 2`. Si dos acciones escriben la misma clave y ninguna la lee, gana la última
escritura.

## Acciones no definidas

Las entradas `undefined` se omiten. Esto permite componer de forma segura acciones
que pueden no existir, por ejemplo al leer implementaciones desde `_legacy`:

```ts
machine.provideOptions(({ batch }, { _legacy }) => ({
  actions: { twice: batch(_legacy.actions.increment, _legacy.actions.increment) },
}));
```

## Siguientes pasos

- [_for](/docs/for) — repetir un bloque completo un número fijo de veces.
- [_while](/docs/while) — repetir un bloque mientras se cumpla un predicado.
- [Orden](/docs/actions#order) — cómo se secuencian los arrays de acciones.
