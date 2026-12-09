---
title: 'isNotValue'
summary:
  'Comprueba que una ruta del contexto, del contexto privado o del evento no es igual
  a ninguno de varios valores.'
group: guard-helpers
order: 2
tags:
  - guardas
  - helper
---

## Qué hace

`isNotValue(path, ...values)` es la negación de [`isValue`](/docs/is-value): devuelve
`true` cuando el valor en `path` no es igual a **ninguno** de los valores
proporcionados.

```ts
machine.provideOptions(({ isNotValue }) => ({
  guards: {
    isClosed: isNotValue('context.status', 'open', 'pending'),
    isNotEmpty: isNotValue('context.input', ''),
  },
}));
```

`isNotValue` proviene del callback de opciones, como cualquier otra implementación.

## Las rutas son absolutas

Las rutas de los helpers de guarda incluyen su rama: `context.count`,
`pContext.token`, `events`, `events.type` o `events.payload`. Una ruta sin prefijo
como `'count'` leería el evento, no el contexto.

## Igualdad estricta

La comparación es `===`, así que `isNotValue` es la herramienta adecuada para
primitivas. Los objetos y los arrays se comparan por referencia.

## Relación con los otros helpers

`isNotValue` también es la base de los dos helpers de definición:

- [`isDefined(path)`](/docs/is-defined) es `isNotValue(path, undefined, null)`.
- [`isNotDefined(path)`](/docs/is-not-defined) es `isValue(path, undefined, null)`.

## Siguientes pasos

- [isValue](/docs/is-value) — la forma positiva.
- [isDefined](/docs/is-defined) / [isNotDefined](/docs/is-not-defined).
- [guardBatch](/docs/guard-batch) — combinar varios helpers de guarda.
