---
title: 'Máquina expendedora'
summary:
  'El crédito se acumula en el contexto, una guarda decide la compra y la entrega es
  una transición retardada real.'
group: machines
order: 2
machine: vending
tags:
  - payloads
  - guardas
  - assign
  - after
---

## La idea

Una máquina expendedora es una pequeña economía. Entra dinero, se elige un producto,
se comprueba un precio y algo físico ocurre tras un retraso. La regla de diseño es
sencilla:

> El dinero es contexto. La compra es un camino.

`credit` es un número en el contexto porque no cambia qué transiciones son legales.
El hecho de que una selección esté permitida lo decide una guarda. La fase de entrega
es un estado porque es un periodo de tiempo real durante el cual la máquina está
ocupada.

## Los estados

| Estado       | Significado                                     | Qué puede ocurrir después                         |
| ------------ | ----------------------------------------------- | ------------------------------------------------- |
| `idle`       | Todavía no hay crédito.                         | `INSERT` → `credited`                             |
| `credited`   | Crédito disponible; otra moneda o una elección. | `INSERT` (permanece); `SELECT`; `CANCEL` → `idle` |
| `dispensing` | La entrega está en curso.                       | `after DROP` → `credited`                         |
| `error`      | La selección no pasó la guarda de precio.       | `ACK` → `credited`; `CANCEL` → `idle`             |

`dispensing` vuelve a `credited`, no a `idle`: tras una compra, el crédito restante
sigue disponible para otra selección.

## Los eventos

| Evento   | Payload                           | Significado                                |
| -------- | --------------------------------- | ------------------------------------------ |
| `INSERT` | `number`                          | Añadir monedas al crédito actual.          |
| `SELECT` | `{ name: string; price: number }` | Intentar comprar un producto a un precio.  |
| `CANCEL` | ninguno                           | Reembolsar y volver a `idle`.              |
| `ACK`    | ninguno                           | Confirmar un error y conservar el crédito. |

## Flujo: añadir crédito

1. Desde `idle`, `INSERT` apunta a `credited` y ejecuta `credit`.
2. En `credited`, `INSERT` no tiene destino. Es una transición interna: la máquina
   permanece en `credited` y suma las nuevas monedas.
3. El estado `credited` lleva las etiquetas `waiting` y `paid`, así que la página
   puede estilizarlo sin leer el nombre exacto del estado.

## Flujo: una compra correcta

1. La página envía `SELECT` con un nombre de producto y un precio.
2. El primer candidato comprueba `canAfford`: `context.credit >= payload.price`.
3. Si pasa, `choose` guarda el nombre del producto y `charge` resta el precio.
4. La máquina entra en `dispensing` y arma `DROP` (1,3 s).
5. Cuando `DROP` se dispara, `deliver` incrementa `purchases`, borra `product`,
   escribe un mensaje y vuelve a `credited`.

La página puede representar la entrega como una fase real porque la máquina está
realmente en `dispensing` durante 1,3 segundos.

## Flujo: una compra rechazada

1. Un `SELECT` con un precio superior al crédito no pasa `canAfford`.
2. Se selecciona el fallback sin guarda: la máquina entra en `error` y ejecuta
   `insufficient`.
3. El crédito **no** cambia. `ACK` vuelve a `credited`, así que el visitante puede
   elegir un artículo más barato o añadir monedas.
4. `CANCEL` desde `error` reembolsa y vuelve a `idle`.

## Mecanismos de statechart

### Eventos con payload

`INSERT` y `SELECT` llevan payload. El esquema `eventsMap` los tipa:

```ts
eventsMap: type({ INSERT: 'number', SELECT: { name: 'string', price: 'number' } });
```

El mapa de acciones restringe el payload al evento correspondiente:

```ts
charge: assign('credit', {
  SELECT: ({ context, payload }) => context.credit - payload.price,
}),
```

### Las guardas deciden, las acciones registran

`canAfford` es pura: lee `credit` y el payload y devuelve un booleano. La resta real
ocurre en `charge`, después de que la guarda haya seleccionado el candidato. La ruta
de error no puede cobrar a medias porque `charge` no forma parte del fallback.

### Las transiciones internas acumulan

`INSERT` dentro de `credited` no tiene `target`. Actualiza el contexto sin salir del
estado. Eso es exactamente lo que significa «añadir otra moneda»: la fase de crédito
continúa, solo cambia la cantidad.

### Un regreso retardado

`dispensing` espera `after: { DROP: ... }`. Salir del estado antes de tiempo
cancelaría el temporizador; aquí nada puede abandonarlo salvo el propio temporizador,
así que la entrega siempre se completa.

## Pruébalo en la página interactiva

- Introduce varias monedas y observa cómo se acumula `credit`.
- Selecciona un artículo que puedas pagar: la página entra en la fase de entrega
  durante 1,3 s.
- Selecciona un artículo que cueste más que el crédito: aparece el estado de error y
  el crédito se conserva.
- Cancela para ver la ruta de reembolso.

## Lee el código

- [Página interactiva](/machines/vending)
- [Código fuente de la máquina](https://github.com/chlbri/app/blob/main/docs/tan-react/src/routes/machines/vending/-machine.ts)
- Conceptos relacionados: [Contexto y assign](/docs/context),
  [Guardas](/docs/guards), [`after`](/docs/time)
