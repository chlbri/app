---
title: 'isValue'
summary:
  'Comprueba que una ruta del contexto, del contexto privado o del evento es igual a
  uno de varios valores.'
group: guard-helpers
order: 1
tags:
  - guardas
  - helper
---

## Qué hace

`isValue(path, ...values)` construye una guarda que devuelve `true` cuando el valor
en `path` es estrictamente igual a uno de los valores proporcionados.

```ts
machine.provideOptions(({ isValue }) => ({
  guards: {
    isAdmin: isValue('context.role', 'admin'),
    isEditorOrAdmin: isValue('context.role', 'editor', 'admin'),
  },
}));
```

`isValue` proviene del callback de opciones, como cualquier otra implementación.

## Las rutas son absolutas

A diferencia de los helpers de acción como `assign`, las rutas de los helpers de
guarda incluyen su rama:

| Ruta             | Lee                                |
| ---------------- | ---------------------------------- |
| `context.count`  | Una propiedad del contexto público |
| `pContext.token` | Una propiedad del contexto privado |
| `context`        | Todo el objeto de contexto público |
| `pContext`       | Todo el objeto de contexto privado |
| `events`         | El evento actual                   |
| `events.type`    | El tipo del evento actual          |
| `events.payload` | El payload del evento actual       |

Una guarda como `isValue('count', 1)` leería `event.count`, no `context.count`. Usa
siempre el prefijo.

## Igualdad estricta

La comparación es `===`. Es la herramienta adecuada para cadenas de texto, números,
booleanos y `null` / `undefined`. Los objetos y los arrays se comparan por
referencia, así que comparar un registro con un literal recién construido no
coincidirá.

## Payloads de eventos

```ts
machine.provideOptions(({ isValue }) => ({
  guards: {
    isConfirm: isValue('events.type', 'CONFIRM'),
    isSuccess: isValue('events.payload.status', 'success'),
  },
}));
```

## Siguientes pasos

- [isNotValue](/docs/is-not-value) — la negación.
- [isDefined](/docs/is-defined) / [isNotDefined](/docs/is-not-defined) — los atajos
  de `undefined` / `null`.
- [guardBatch](/docs/guard-batch) — combinar varios helpers de guarda.
