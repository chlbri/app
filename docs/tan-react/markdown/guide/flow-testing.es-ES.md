---
title: 'Probar un flujo'
summary:
  'Convierte un servicio en una secuencia determinista de Vitest con constructTests,
  helpers personalizados y temporizadores simulados.'
group: flows
order: 5
tags:
  - flow
  - testing
  - vitest
install:
  - '@bemedev/app-vitest'
installDev: true
---

## El servicio ya se puede probar

Como una máquina es configuración pura y sus implementaciones se inyectan, una prueba
no necesita un navegador, un DOM ni una instantánea de un componente. Necesita un
servicio y una lista de eventos.

El paquete opcional `@bemedev/app-vitest` convierte esa lista en una secuencia
declarativa.

## Instalación

Usa el instalador de arriba para añadir `@bemedev/app-vitest` como dependencia de
desarrollo. El paquete espera `@bemedev/app` y Vitest en el proyecto. Está diseñado
para el servicio, no para un binding de framework concreto.

## La secuencia más pequeña

```ts
import { interpret } from '@bemedev/app';
import { constructTests } from '@bemedev/app-vitest';
import { describe, test } from 'vitest';

import { counterMachine } from './counter.machine';

describe('counter machine', () => {
  const service = interpret(counterMachine, {
    context: { runs: 0, message: 'Waiting.' },
  });

  const { start, send, useStateValue, stop } = constructTests(service);

  test(...start());
  test(...useStateValue('idle'));
  test(...send('START'));
  test(...useStateValue('running'));
  test(...stop());
});
```

Cada helper devuelve una tupla `[name, callback]`. Al expandirla dentro de
`test(...)` se obtiene una prueba normal de Vitest con un nombre descriptivo. El
índice de la secuencia es lo que hace que las pruebas se ejecuten en orden sin dejar
de tener un nombre individual.

## Verificar el contexto

Los helpers integrados verifican valores de estado y tags. Para el contexto, el
callback `helper` puede crear una aserción tipada:

```ts
const { start, send, useStateValue, checkMessage, stop } = constructTests(
  service,
  ({ contexts }) => ({
    checkMessage: contexts(snapshot => snapshot.context.message, 'message'),
  }),
);

test(...start());
test(...send('START'));
test(...checkMessage('Running…'));
test(...stop());
```

`contexts(selector, name)` compara el valor seleccionado con el esperado e incluye el
nombre en el título de la prueba.

## Probar los retrasos

Una transición retardada necesita tiempo. Usa los temporizadores simulados de Vitest
y el helper `waiter` del paquete:

```ts
import { afterAll, describe, test, vi } from 'vitest';

vi.useFakeTimers();

describe('request machine', () => {
  const service = interpret(requestMachine, {
    context: { attempts: 0, message: 'Waiting.' },
  });

  const { start, send, wait, useStateValue, stop } = constructTests(
    service,
    ({ waiter }) => ({ waitResolve: waiter(1_600) }),
  );

  test(...start());
  test(...send('FETCH'));
  test(...useStateValue('loading'));
  test(...waitResolve());
  test(...useStateValue('success'));
  test(...stop());
});

afterAll(() => vi.useRealTimers());
```

Cuando los temporizadores simulados están activos, el waiter los avanza en lugar de
esperar. Sin temporizadores simulados, espera en tiempo real. Ambos modos ejecutan la
misma secuencia.

## Probar la ruta de cancelación

Las pruebas más valiosas son las que demuestran que un temporizador **no se dispara**
después de abandonar un estado:

```ts
test(...start());
test(...send('FETCH'));
test(...useStateValue('loading'));
test(...send('CANCEL'));
test(...useStateValue('idle'));
test(...waitResolve());
test(...useStateValue('idle')); // still idle: the timer was cancelled
test(...stop());
```

Esa última aserción es la prueba de regresión de la regla de duración de estados
descrita en [el bucle del temporizador](/docs/flow-time). Fallaría si abandonar el
estado no cancelara el retraso pendiente.

## Emisores de eventos personalizados

Si una prueba envía repetidamente el mismo evento con payload, un emisor
personalizado mantiene legible la secuencia:

```ts
const { sendSelect } = constructTests(service, ({ sender }) => ({
  sendSelect: sender('SELECT'),
}));

test(...sendSelect({ name: 'Cola', price: 1.5 }));
```

El emisor está tipado por el mapa de eventos de la máquina, así que el payload se
comprueba en tiempo de compilación.

## Qué verificar

Una prueba de servicio útil suele cubrir cinco cosas:

1. **el estado inicial** — `start()` y luego `useStateValue('idle')`;
2. **la ruta feliz** — los eventos que llegan al estado terminal;
3. **la ruta con guardas** — los mismos eventos con un payload o un contexto que no
   pasa una guarda;
4. **la ruta de cancelación** — salir antes de que se dispare una transición
   retardada;
5. **la limpieza** — `stop()` para que ningún temporizador se filtre a la siguiente
   prueba.

No verifiques detalles de implementación (qué acción se ejecutó y en qué orden) a
menos que ese orden forme parte del contrato. Verifica el estado observable, el
contexto y los tags.

## Un servicio por archivo de prueba

Un servicio posee temporizadores y suscripciones. Créalo una vez por archivo de
prueba si la secuencia es lineal, o una vez por prueba si las pruebas necesitan
sesiones independientes. Nunca compartas un servicio entre archivos de prueba; Vitest
puede ejecutarlos en paralelo.

## Siguientes pasos

- [Services](/docs/services) — el ciclo de vida que se prueba.
- [El bucle del temporizador](/docs/flow-time) — las reglas que protegen las pruebas.
- [Pomodoro](/docs/machines/pomodoro) — el patrón de estados gemelos, que merece
  probarse explícitamente.
- [Handshake de red](/docs/machines/network) — la carrera entre un timeout y un
  evento.
