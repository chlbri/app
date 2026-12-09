---
title: 'isNotDefined'
summary:
  'Comprueba que una ruta del contexto, del contexto privado o del evento es
  undefined o null.'
group: guard-helpers
order: 4
tags:
  - guardas
  - helper
---

## Qué hace

`isNotDefined(path)` construye una guarda que devuelve `true` cuando el valor en
`path` es `undefined` o `null`.

```ts
machine.provideOptions(({ isNotDefined }) => ({
  guards: {
    tokenMissing: isNotDefined('pContext.token'),
    noSelection: isNotDefined('context.selected'),
  },
}));
```

`isNotDefined` proviene del callback de opciones, como cualquier otra implementación.

## Las rutas son absolutas

Las rutas de los helpers de guarda incluyen su rama: `context.count`,
`pContext.token`, `events`, `events.type` o `events.payload`.

## Qué cuenta como ausente

Solo cuentan `undefined` y `null`. La cadena vacía, `0`, `false` y un array vacío
están **definidos**, así que `isNotDefined` devuelve `false` para ellos.

```ts
// false: '' is defined
isNotDefined('context.name');

// true: the key is missing
isNotDefined('context.missing');
```

`isNotDefined` se implementa como `isValue(path, undefined, null)`.

## Siguientes pasos

- [isDefined](/docs/is-defined) — la negación.
- [isValue](/docs/is-value) / [isNotValue](/docs/is-not-value) — comparar con valores
  específicos.
- [guardBatch](/docs/guard-batch) — combinar varios helpers de guarda.
