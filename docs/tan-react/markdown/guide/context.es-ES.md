---
title: 'Contexto y assign'
summary:
  'Estado extendido tipado, las sobrecargas de assign, las reglas de pureza y cómo
  decidir qué pertenece al contexto y no a un estado.'
group: concepts
order: 3
tags:
  - contexto
  - assign
---

## Para qué sirve el contexto

Algunos datos son demasiado abiertos para ser un estado: el total de un carrito, un
contador de intentos de PIN, el correo electrónico escrito en un formulario, una
lista de logs. Estos datos son el **contexto**: valores tipados que viven junto a la
máquina y acompañan a cada estado.

```ts
const vendingMachine = createMachine(config, {
  context: type({ credit: 'number', product: 'string', message: 'string' }),
  eventsMap: type({ INSERT: 'number', SELECT: { name: 'string', price: 'number' } }),
  sync: true,
});
```

El esquema no es decorativo. Tipa cada callback. Las implementaciones las proporciona
el callback de opciones: `provideOptions` aquí, o `addOptions` / `createOptions` en
otras configuraciones:

```ts
vendingMachine.provideOptions(({ assign }) => ({
  guards: {
    canAfford: { SELECT: ({ context, payload }) => context.credit >= payload.price },
  },
  actions: {
    credit: assign('credit', {
      INSERT: ({ context, payload }) => context.credit + payload,
    }),
  },
}));
```

`assign` no se importa desde `@bemedev/app`. Como cada helper de acción, se inyecta
como parámetro del callback de opciones.

El compilador sabe que `context.credit` es un número, que `payload` es un número para
`INSERT`, y que `payload` tiene un `name` y un `price` para `SELECT`.

## Valores iniciales

El contexto se proporciona al crear el servicio, no en la configuración:

```ts
const service = interpret(vendingMachine, {
  context: { credit: 0, product: '', message: 'Insert a coin.' },
});
```

Cada clave del esquema debe proporcionarse. Una nueva llamada a `interpret` crea una
sesión nueva con valores nuevos. La definición de la máquina permanece inmutable y
compartible.

## Las formas de assign

`assign` es la única forma autorizada de cambiar el contexto. Admite cuatro formas, y
la forma importa:

### 1. Una clave, una función de valor

```ts
vendingMachine.provideOptions(({ assign }) => ({
  actions: {
    louder: assign('volume', ({ context }) => Math.min(10, context.volume + 1)),
  },
}));
```

La función recibe el contexto actual y devuelve el siguiente valor para esa clave.

### 2. Una clave, un mapa indexado por evento

```ts
vendingMachine.provideOptions(({ assign }) => ({
  actions: {
    credit: assign('credit', {
      INSERT: ({ context, payload }) => context.credit + payload,
    }),
  },
}));
```

La clave externa restringe a qué evento pertenece la actualización, de modo que
`payload` tiene el tipo correcto. Esta es la forma que hay que usar siempre que el
siguiente valor dependa del payload de un evento.

### 3. Una función sin clave que devuelve todo el contexto

```ts
vendingMachine.provideOptions(({ assign }) => ({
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

Un `assign` sin clave debe devolver el objeto de contexto **completo**. Por eso cada
asignación sin clave de esta guía empieza por `...context`. Olvidar el spread elimina
silenciosamente los demás campos.

### 4. Varias claves, una función de tupla

```ts
vendingMachine.provideOptions(({ assign }) => ({
  actions: {
    move: assign(['x', 'y'], ({ context }) => [context.x + 1, context.y + 1]),
  },
}));
```

El array de claves empareja cada clave con el valor que está en la misma posición del
array devuelto.

## El contexto nunca se muta

Esta es la regla que mantiene honesto al modelo:

```ts
// Never do this.
context.credit = 0;
```

`assign` devuelve un valor nuevo; no muta el objeto anterior. Eso garantiza que un
snapshot de estado anterior siga siendo legible: por un suscriptor, por un test, por
un render aún en curso.

Las acciones que necesitan leer y escribir varios campos suelen ser sin clave y
esparcir el contexto actual. Varias acciones `assign` pequeñas también pueden
componerse en un array; se ejecutan en orden y cada una recibe el resultado de la
anterior.

## Contexto frente a estado

Aplica [la regla del capítulo sobre estados](/docs/states#states-versus-context): si
un valor cambia **qué transiciones son legales**, es un estado. Si es payload, es
contexto.

Dos ejemplos lo hacen concreto:

- En el [termostato](/docs/machines/thermostat), `target` y `current` son contexto:
  son números que van junto a la máquina. `heating` y `cooling` son estados porque
  cambian qué transiciones son legales.
- En la [lavadora](/docs/machines/washing), `doorOpen` es contexto, pero lo usa una
  guarda sobre `START`. La transición sigue declarada por el estado `idle`; la
  bandera es una precondición, no un estado. La alternativa —un estado para cada
  combinación de puerta y lavadora— multiplicaría el grafo.

## Las actualizaciones del contexto también notifican

Una transición interna que solo asigna contexto no abandona el estado, pero sí
produce un nuevo snapshot de estado. Los suscriptores y los bindings de React se
ejecutan de nuevo. Así es como un contador de crédito puede actualizar la interfaz
mientras la máquina permanece en `credited`.

Los selectores mantienen esos renders acotados:

```tsx
const credit = hooks.state({ selector: snapshot => snapshot.context.credit });
```

El binding compara el valor seleccionado con igualdad profunda, de modo que un cambio
en `message` no vuelve a renderizar un componente que solo lee `credit`.

## Contexto privado

Existe un segundo esquema, `pContext`, para datos que no deben exponerse a los
suscriptores. Lo usan los actores para comunicar estado privado. Para el contexto de
interfaz normal, usa `context`; recurre a `pContext` solo cuando un valor sea
genuinamente interno a una máquina hija.

## Siguientes pasos

- [Guardas](/docs/guards) — leer el contexto antes de que se dispare una transición.
- [Acciones](/docs/actions) — acciones simples frente a `assign`.
- [Máquina expendedora](/docs/machines/vending) — crédito, guardas y una entrega
  diferida.
- [Termostato](/docs/machines/thermostat) — dos valores de temperatura, dos modos
  explícitos.
