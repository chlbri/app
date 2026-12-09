---
title: 'Un evento, paso a paso'
summary:
  'Una traza completa de send(): normalización del evento, recolección de candidatos,
  guardas, acciones, salida/entrada, estabilización y notificación.'
group: flows
order: 2
tags:
  - flujo
  - runtime
  - transiciones
---

## Un envío concreto

Vamos a trazar un evento a través de la máquina expendedora:

```ts
service.send({ type: 'SELECT', payload: { name: 'Cola', price: 1.5 } });
```

Al principio, el servicio está en `credited` con `credit: 2`. Seguimos el runtime en
orden.

## Paso 1 — normalizar el evento

El servicio acepta tanto un nombre de evento directo como un objeto:

```ts
service.send('SELECT'); // no payload
service.send({ type: 'SELECT', payload: { name: 'Cola', price: 1.5 } });
```

El evento normalizado tiene un `type` y un `payload` opcional. Si el servicio no está
iniciado, el procesamiento se detiene aquí: una máquina sin estado activo no tiene
transiciones legales.

## Paso 2 — recolectar candidatos

El estado activo es `credited`. El runtime recolecta todas las transiciones para
`SELECT` declaradas por `credited` y por sus ancestros (no hay ninguno en esta
máquina plana).

```ts
SELECT: [
  { guards: 'canAfford', target: '/dispensing', actions: ['choose', 'charge'] },
  { target: '/error', actions: 'insufficient' },
];
```

El orden importa. `canAfford` se considera antes que el fallback. Si el array
estuviera invertido, el fallback siempre ganaría.

## Paso 3 — evaluar las guardas

Se ejecuta la guarda del primer candidato:

```ts
canAfford: {
  SELECT: ({ context, payload }) => context.credit >= payload.price,
}
```

`2 >= 1.5` se cumple. El candidato queda seleccionado. Si la guarda hubiera fallado,
se habría seleccionado el segundo candidato —que no tiene guarda— y la máquina habría
pasado a `error`.

Las guardas son puras. Todavía no ha cambiado nada: el contexto, el estado y los
temporizadores están exactamente como antes del paso 3.

## Paso 4 — ejecutar las acciones

El candidato seleccionado ejecuta `choose` y `charge`, en el orden del array:

```ts
choose: assign('product', { SELECT: ({ payload }) => payload.name }),
charge: assign('credit', {
  SELECT: ({ context, payload }) => context.credit - payload.price,
}),
```

Después de `choose`, `context.product` es `'Cola'`. Después de `charge`,
`context.credit` es `0.5`. Ambas actualizaciones son valores, no mutaciones de la
instantánea anterior.

Si una acción lanzara una excepción, la transición no se completaría limpiamente. Por
eso las acciones deben ser pequeñas y los efectos secundarios deben inyectarse en
lugar de fijarse en el código.

## Paso 5 — salir y entrar

La máquina sale de `credited`, ejecuta las acciones `exit` de ese estado, entra en
`dispensing` y ejecuta sus acciones `entry` (ninguna en esta máquina).

La entrada en `dispensing` arma su transición retardada:

```ts
dispensing: {
  after: { DROP: { target: '/credited', actions: 'deliver' } },
}
```

El retardo `DROP` es de 1300 ms. Ahora hay un temporizador pendiente. Si la máquina
sale de `dispensing` antes de que se dispare, el temporizador se cancelará.

## Paso 6 — estabilizar `always`

El estado en el que se acaba de entrar puede declarar transiciones `always`. El
runtime las evalúa ahora, antes de devolver el control. En esta máquina no hay
ninguna, así que la máquina permanece en `dispensing`.

Si `always` moviera la máquina, sus guardas se ejecutarían y se entraría
inmediatamente en su destino. Así se estabiliza un estado de router sin ningún
evento.

## Paso 7 — notificar a los suscriptores

La nueva instantánea — `value: 'dispensing'`, contexto actualizado, tags — se publica
a todos los suscriptores. El binding de React compara las porciones seleccionadas y
solo vuelve a renderizar los componentes cuya selección cambió.

```tsx
const credit = hooks.state({ snapshot => snapshot.context.credit }); // 0.5
const value = hooks.state({ snapshot => snapshot.value }); // 'dispensing'
```

## El resto del flujo

Tras 1300 ms, el temporizador `DROP` se dispara. Es el mismo modelo de procesamiento
con un disparador distinto:

1. Se selecciona la transición retardada de `DROP`.
2. Ejecuta `deliver`, que incrementa `purchases`, vacía `product` y establece un
   mensaje.
3. La máquina sale de `dispensing` y vuelve a entrar en `credited`.
4. Los suscriptores reciben la nueva instantánea.

La máquina vuelve a `credited` con el crédito restante, no a `idle`. La ruta de
compra regresa al estado donde otra selección es legal.

## Qué demuestra la traza

| Pregunta                                                         | Respuesta                                                     |
| ---------------------------------------------------------------- | ------------------------------------------------------------- |
| ¿La interfaz puede saltarse la guarda?                           | No. La guarda se ejecuta cuando se envía el evento.           |
| ¿Una acción puede cambiar qué candidato gana?                    | No. Las guardas se ejecutan antes que las acciones.           |
| ¿Un temporizador obsoleto puede mover un estado que ya abandonó? | No. Salir del estado lo cancela.                              |
| ¿Un suscriptor puede ver una actualización a medias?             | No. La instantánea se publica después de la estabilización.   |
| ¿Se puede ignorar el evento en silencio?                         | Solo si no hay ningún candidato declarado o ninguno coincide. |

Estas garantías son lo que hace que un servicio sea inspeccionable. No hay una
segunda actualización oculta, ni debounce, ni un renderizado diferido del estado de
la máquina.

## A dónde ir después

- [Eventos y transiciones](/docs/transitions) — el lado de la configuración de este
  flujo.
- [Guardas](/docs/guards) — la selección de candidatos en profundidad.
- [El bucle de temporizadores](/docs/flow-time) — la mitad retardada de esta traza.
- [Máquina expendedora](/docs/machines/vending) — la versión en vivo de este
  recorrido.
