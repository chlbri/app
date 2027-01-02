---
title: 'Instalación'
summary:
  'Requisitos, selección de paquetes y la configuración de extremo a extremo más
  pequeña que produce una máquina en funcionamiento.'
group: start
order: 3
tags:
  - instalación
  - paquetes
install:
  - '@bemedev/app'
  - '@bemedev/app-reactjs'
---

## Requisitos

El runtime es independiente del framework. Los bindings de React requieren React 18 o
superior, y la cadena de herramientas del repositorio apunta a Node.js 22 o superior.
Se recomienda encarecidamente el modo estricto de TypeScript: la mayor parte del
valor de la familia está en los tipos derivados.

```bash
node --version
# v22.x or newer
```

## Elige tus paquetes

La mayoría de las aplicaciones necesitan dos paquetes: `@bemedev/app` y
`@bemedev/app-reactjs`. Usa el instalador de arriba para añadirlos con pnpm, bun, npm
o yarn.

`@bemedev/app` reexporta las API principales de opciones, así que una sola
dependencia basta para el runtime. Añade los demás solo cuando los necesites:

| Necesidad                                       | Paquete                 |
| ----------------------------------------------- | ----------------------- |
| Un contrato compartido con una capa de API      | `@bemedev/app-contract` |
| Crear opciones sin una instancia de máquina     | `@bemedev/app-options`  |
| Generación de tipos/registro con la CLI         | `@bemedev/app-cli`      |
| Validación de config con Valibot                | `@bemedev/app-valibot`  |
| Secuencias declarativas de pruebas de servicios | `@bemedev/app-vitest`   |
| Bindings de Solid                               | `@bemedev/app-solidjs`  |

## Una máquina mínima

Crea `counter.machine.ts`:

```ts
import { createMachine } from '@bemedev/app';
import { type } from '@bemedev/app-contract/typings';

export const counterMachine = createMachine(
  {
    initial: 'idle',
    states: {
      idle: {
        on: {
          START: { guards: 'canStart', target: '/running', actions: 'setStarted' },
        },
      },
      running: {
        after: { FINISH: { target: '/done', actions: 'finish' } },
        on: { CANCEL: { target: '/idle', actions: 'reset' } },
      },
      done: { on: { RESET: { target: '/idle', actions: 'reset' } } },
    },
  },
  {
    context: type({ runs: 'number', message: 'string' }),
    eventsMap: type({ START: 'never', CANCEL: 'never', RESET: 'never' }),
  },
).provideOptions(({ assign }) => ({
  actions: {
    setStarted: assign(({ context }) => ({
      ...context,
      runs: context.runs + 1,
      message: 'Running…',
    })),
    finish: assign('message', () => 'Finished by a delayed transition.'),
    reset: assign(({ context }) => ({
      ...context,
      message: `Reset after ${context.runs} run(s).`,
    })),
  },
  guards: { canStart: ({ context }) => context.runs < 3 },
  delays: { FINISH: 1_500 },
}));
```

Hay tres detalles que conviene observar:

- `send` es síncrono: el estado y los suscriptores se actualizan de inmediato. El
  trabajo asíncrono vive en actores promesa.
- `eventsMap` es la fuente de verdad de los tipos. Cada evento que se envía al
  servicio se comprueba contra ella.
- `actions`, `guards` y `delays` viven en `provideOptions`, no en la config. La
  config solo lleva sus nombres.

## Interprétala

```ts
import { interpret } from '@bemedev/app';

import { counterMachine } from './counter.machine';

const service = interpret(counterMachine, {
  context: { runs: 0, message: 'Waiting.' },
});

service.start();
service.send('START');
console.log(service.value); // 'running'
console.log(service.context.message); // 'Running…'

// The delayed transition moves it to 'done' after 1.5 s.
setTimeout(() => console.log(service.value), 1_600);

// Release timers and subscriptions when the session ends.
service.stop();
```

`interpret` no inicia la máquina. `start()` entra en la ruta inicial, ejecuta las
acciones de entrada, arma los temporizadores `after` y evalúa las transiciones
`always`. Antes de eso no ocurre nada.

## Añade React

```tsx
import { useService } from '@bemedev/app-reactjs';
import { useEffect } from 'react';

import { counterMachine } from './counter.machine';

const service = interpret(counterMachine, {
  context: { runs: 0, message: 'Waiting.' },
});

export function Counter() {
  const hooks = useService(service);
  const value = hooks.state({ selector: state => state.value });
  const message = hooks.state({ selector: state => state.context.message });

  useEffect(() => {
    service.start();
    return service.stop;
  }, []);

  return (
    <section>
      <p>state: {String(value)}</p>
      <p>{message}</p>
      <button onClick={() => service.send('START')}>Start</button>
    </section>
  );
}
```

El componente no posee un booleano `isRunning`. Selecciona `state.value`, que cambia
cuando —y solo cuando— cambia la máquina.

## Herramientas opcionales

### TypeScript

Activa `strict`. Los esquemas están diseñados para mostrar en tiempo de compilación
las cargas útiles de eventos no válidas y los campos de contexto que faltan.

### CLI

Si quieres registro ambiente de máquinas y tipos generados:

```bash
pnpm add -D @bemedev/app-cli
pnpm exec app-cli generate
```

La CLI analiza los archivos `*.machine.ts` / `*.fsm.ts` y escribe `app.gen.ts`. Un
modo de contrato (`app-cli generate --contract`) escribe `app.contract.gen.ts` en su
lugar. Consulta el capítulo [Tipado y contratos](/docs/typing) para el pipeline
completo.

### Validación y pruebas

```bash
pnpm add -D @bemedev/app-valibot @bemedev/app-vitest
```

Valibot valida una config antes de la instanciación; el paquete de Vitest convierte
un servicio en una secuencia declarativa de aserciones. Ambos son opcionales, y ambos
se tratan en [Probar un flujo](/docs/flow-testing).

## Verifica la configuración

Ejecuta el compilador de TypeScript antes de tocar la UI:

```bash
pnpm exec tsc --noEmit
```

Después, inicia la máquina en un pequeño script y envía un evento. Si `service.value`
cambia, el runtime y los tipos están de acuerdo. Si no, revisa primero dos cosas: que
se llamó a `start()` y que el evento lo declara el estado **activo**.

## Siguientes pasos

- [Tu primera máquina](/docs/first-machine) — una construcción guiada, archivo por
  archivo.
- [Estados](/docs/states) — la forma de la configuración.
- [Servicios](/docs/services) — el ciclo de vida completo del intérprete.
