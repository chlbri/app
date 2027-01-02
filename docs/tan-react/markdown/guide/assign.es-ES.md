---
title: 'assign'
summary:
  'Escribir el contexto de forma inmutable: una clave, varias claves, todo el
  contexto o un mapa indexado por evento.'
group: action-helpers
order: 1
tags:
  - acciones
  - assign
  - contexto
---

## Qué hace

`assign` es la única forma autorizada de cambiar el contexto. Devuelve un valor nuevo
y nunca muta el objeto anterior, de modo que una instantánea previa sigue siendo
legible por un suscriptor, un test o un renderizado aún en curso.

`assign` se inyecta mediante el callback de opciones. No se importa desde
`@bemedev/app`:

```ts
machine.provideOptions(({ assign }) => ({
  actions: { increment: assign('count', ({ context }) => context.count + 1) },
}));
```

La clave es **relativa al objeto de contexto**. Use `'count'` o `'user.name'`, no
`'context.count'`.

## Las cuatro formas

### Una clave, una función de valor

```ts
machine.provideOptions(({ assign }) => ({
  actions: {
    louder: assign('volume', ({ context }) => Math.min(10, context.volume + 1)),
  },
}));
```

La función recibe el estado extendido actual y devuelve el siguiente valor para esa
clave.

### Una clave, un mapa sensible al payload

```ts
machine.provideOptions(({ assign }) => ({
  actions: {
    credit: assign('credit', {
      INSERT: ({ context, payload }) => context.credit + payload,
      else: ({ context }) => context.credit,
    }),
  },
}));
```

Las claves del mapa son tipos de evento. La rama correspondiente restringe `payload`
al esquema de ese evento. Añada una rama `else` cuando la acción pueda ejecutarse con
otros eventos.

### Varias claves, una función de tupla

```ts
machine.provideOptions(({ assign }) => ({
  actions: {
    move: assign(['x', 'y'], ({ context }) => [context.x + 1, context.y + 1]),
  },
}));
```

Un array de claves asocia cada clave con el valor en la misma posición de la tupla
devuelta. La función debe devolver un array.

### Una función sin clave que devuelve todo el contexto

```ts
machine.provideOptions(({ assign }) => ({
  actions: {
    reset: assign(({ context }) => ({
      ...context,
      credit: 0,
      product: '',
      message: 'Refunded.',
    })),
  },
}));
```

Un `assign` sin clave reemplaza el contexto por el objeto devuelto. Por eso toda
asignación sin clave expande `...context`; olvidar la expansión elimina los demás
campos.

## Trabajo asíncrono

Las funciones de `assign` son síncronas. Para cargas asíncronas, declara un actor
promesa en el estado y deja que sus transiciones `then` y `catch` actualicen el
contexto:

```ts
// config
loading: {
  actors: {
    loadUser: {
      then: { target: '/done', actions: 'setUser' },
      catch: { target: '/failed', actions: 'setError' },
    },
  },
}

// options
actors: {
  promises: { loadUser: ({ context }) => fetchUser(context.id) },
},
actions: {
  setUser: assign('user', { 'loadUser::then': ({ payload }) => payload }),
  setError: assign('error', { 'loadUser::catch': ({ payload }) => String(payload) }),
}
```

La fuente no bloquea; `loadUser::then` y `loadUser::catch` llevan el valor resuelto y
el motivo del rechazo como payloads tipados. Consulta [Acciones](/docs/actions) para
el ciclo de vida vida completo del actor promesa.

## Reglas

- Las asignaciones son inmutables; nunca escriba `context.credit = 0`.
- Varias acciones `assign` en un mismo array se ejecutan en orden, y cada una ve el
  resultado de la anterior.
- Cuando dos acciones escriben la misma clave, gana la última.
- Una asignación sin clave reemplaza todo el contexto, no un subconjunto.

## Siguientes pasos

- [Contexto y assign](/docs/context) — el capítulo conceptual.
- [action](/docs/action) — efectos secundarios sin actualizar el contexto.
- [batch](/docs/batch) — componer varias actualizaciones del contexto.
