---
title: 'Proceso de pago'
summary:
  'Un embudo sin huecos que se puedan saltar: pasos con guardas, una carrera de
  procesamiento, un recibo y un reinicio global.'
group: machines
order: 9
machine: checkout
tags:
  - embudo
  - guardas
  - after
  - transiciones-raíz
---

## La idea

Un proceso de pago es una secuencia en la que cada paso depende del anterior. El
carrito no puede pasar al envío estando vacío, el pago no se puede saltar, y el
procesamiento debe terminar en exactamente uno de dos resultados. Modelar cada paso
como un estado hace explícita la secuencia; una guarda convierte la regla del carrito
vacío en algo estructural.

## Los estados

| Estado       | Significado                    | Qué puede pasar después                        |
| ------------ | ------------------------------ | ---------------------------------------------- |
| `cart`       | Editar el carrito.             | `ADD`; `NEXT` si `hasItems` → `shipping`       |
| `shipping`   | Introducir los datos de envío. | `NEXT` → `payment`; `BACK` → `cart`            |
| `payment`    | Introducir los datos de pago.  | `PAY` → `processing`; `BACK` → `shipping`      |
| `processing` | Esperar el resultado del pago. | `after APPROVE` → `success`; `FAIL` → `failed` |
| `success`    | El pedido fue aceptado.        | `RETRY` → `cart` (nuevo carrito)               |
| `failed`     | El pago fue rechazado.         | `RETRY` → `processing`; `BACK` → `payment`     |

## Los eventos

| Evento  | Payload  | Significado                                             |
| ------- | -------- | ------------------------------------------------------- |
| `ADD`   | `number` | Añadir un artículo con un precio.                       |
| `NEXT`  | ninguno  | Avanzar en el embudo.                                   |
| `BACK`  | ninguno  | Retroceder un paso.                                     |
| `PAY`   | ninguno  | Iniciar el procesamiento del pago.                      |
| `FAIL`  | ninguno  | El proveedor de pago rechazó el cargo.                  |
| `RETRY` | ninguno  | Reintentar el procesamiento o empezar un carrito nuevo. |
| `RESET` | ninguno  | Volver a un carrito vacío desde cualquier estado.       |

## Flujo: llenar el carrito

1. `cart` acepta `ADD` con un precio.
2. Tres acciones se ejecutan en orden: `addCount` incrementa `items`, `addTotal` suma
   el payload a `total` y `addMessage` escribe un mensaje con el nuevo recuento.
3. `NEXT` está protegido por `hasItems`. Un carrito vacío permanece en `cart` porque
   la guarda falla y ningún candidato coincide.
4. Un carrito no vacío entra en `shipping`.

## Flujo: el embudo

- `shipping` → `NEXT` → `payment`; `BACK` → `cart`.
- `payment` → `PAY` → `processing`; `BACK` → `shipping`.
- `processing` no tiene `NEXT`, `BACK` ni `PAY`. Sus únicos resultados declarados son
  el `APPROVE` retardado y el `FAIL` externo.

El orden lo impone el mapa de transiciones, no solo deshabilitar botones. Un
componente no puede llegar a `payment` desde `cart` porque el estado simplemente no
declara ese movimiento.

## Flujo: el procesamiento

1. `PAY` entra en `processing` y arma `APPROVE` (1,6 s).
2. Si el temporizador se dispara primero, `confirm` escribe un recibo construido a
   partir de `total` e `items`, y la máquina entra en `success`.
3. Si `FAIL` llega primero, `decline` escribe un mensaje y la máquina entra en
   `failed`. Salir de `processing` cancela el `APPROVE` pendiente.
4. En `failed`, `RETRY` vuelve a `processing` y rearma el temporizador; `BACK` vuelve
   a `payment` para que el visitante pueda editar los datos de pago.

Es el mismo patrón de carrera que el [handshake de red](/docs/machines/network): gana
el resultado que llega primero y el perdedor se cancela.

## Flujo: reiniciar desde cualquier lugar

`RESET` se declara en la raíz de la máquina:

```ts
{
  initial: 'cart',
  on: { RESET: { target: '/cart', actions: 'reset' } },
  states: { /* … */ },
}
```

Está disponible en todos los estados, incluido `processing`. La acción `reset`
devuelve un objeto de contexto nuevo, así que el recibo, el recuento y el total se
borran a la vez. Las transiciones raíz son una forma compacta de expresar una salida
global.

## Mecanismos de statechart

### Una guarda, no una regla oculta

`hasItems` es una guarda con nombre:

```ts
guards: {
  hasItems: ({ context }) => context.items > 0;
}
```

La regla del carrito vacío es visible en la configuración y se puede probar de forma
aislada. La página no necesita conocerla para renderizar el embudo; puede
deshabilitar `NEXT` por cortesía, pero la guarda es la autoridad.

### Una transición raíz

`RESET` vive por encima de los estados porque se aplica a todos. En una máquina tan
pequeña, ahorra repetir la transición seis veces.

### Un resultado retardado

`processing` espera a `after APPROVE`, no a un temporizador de la página. El estado
posee el plazo, y salir de él lo cancela. Un pago rechazado no puede recibir después
una aprobación de un temporizador obsoleto.

### El contexto como recibo

`receipt` se deriva en `confirm` a partir del contexto actual:

```ts
receipt: `ORDER-${String(context.total).padStart(5, '0')} · ${context.items} item(s) · ${context.total} €`;
```

El recibo es contexto, no un estado. Dos pedidos exitosos con totales distintos
comparten el mismo estado `success`.

## Pruébalo en la página interactiva

- Pulsa `NEXT` con el carrito vacío: nada avanza.
- Añade artículos y recorre el embudo hacia delante y hacia atrás.
- Paga y deja que se dispare el temporizador de aprobación para ver el recibo.
- Paga otra vez pero pulsa `FAIL` antes del temporizador: la máquina entra en
  `failed` y la aprobación se cancela.
- Pulsa `RESET` desde cualquier paso y comprueba que el carrito está vacío.

## Lee el código

- [Página interactiva](/machines/checkout)
- [Código fuente de la máquina](https://github.com/chlbri/app/blob/main/docs/tan-react/src/routes/machines/checkout/-machine.ts)
- Conceptos relacionados: [Guardas](/docs/guards), [`after`](/docs/time),
  [Eventos y transiciones](/docs/transitions)
