---
title: 'Servicios'
summary:
  'El ciclo de vida del intérprete: interpret, start, send, pause, stop, subscribe y
  las reglas de propiedad de una sesión.'
group: concepts
order: 10
tags:
  - interpreter
  - services
  - lifecycle
---

## La máquina es inerte; el servicio no

Una máquina es una configuración tipada más una superficie de opciones. No contiene
un estado actual, un valor de contexto ni un temporizador. El servicio sí:

```ts
import { interpret } from '@bemedev/app';

const service = interpret(machine, { context: { count: 0, message: 'Waiting.' } });
```

`interpret` crea una **sesión**. Cada llamada es independiente: su propio contexto,
su propio estado actual, sus propios temporizadores, sus propios suscriptores. Por
eso una ruta puede crear un servicio nuevo en cada visita, y por eso dos pruebas no
se contaminan entre sí.

## Ciclo de vida

| Llamada                           | Qué ocurre                                                                                                                            |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `interpret(machine, { context })` | Crea el servicio. El estado es legible; la máquina aún no reacciona.                                                                  |
| `start()`                         | Entra en la ruta inicial, ejecuta las acciones de entrada, arma los temporizadores `after`, inicia las actividades y evalúa `always`. |
| `send(event)`                     | Procesa un evento a través del modelo de transición.                                                                                  |
| `pause()`                         | Pausa los temporizadores y las actividades sin liberar el estado.                                                                     |
| `resume()`                        | Los reanuda desde la posición de pausa.                                                                                               |
| `stop()`                          | Cancela los temporizadores y las actividades, y libera las suscripciones. El estado sigue siendo legible.                             |
| `dispose()`                       | La ruta de liberación estructurada (`Symbol.dispose` / `Symbol.asyncDispose`).                                                        |

Antes de `start()`, `send()` no hace nada. Es intencional: una máquina que no ha
entrado en su estado inicial todavía no tiene transiciones legales.

## Leer el estado

El servicio expone la instantánea actual mediante algunas propiedades:

```ts
service.value; // active state value
service.context; // current public context
service.tags; // tags carried by the active configuration
service.status; // runtime status: idle, starting, started, paused, working, sending, stopped or busy
service.state; // the complete snapshot used by subscribers and bindings
```

Las páginas deberían preferir la instantánea completa mediante los selectores de
React. Los scripts y las pruebas pueden leer las propiedades directamente.

## Enviar eventos

```ts
service.send('START');
service.send({ type: 'SELECT', payload: { name: 'Cola', price: 1.5 } });
```

El servicio comprueba el estado activo, evalúa las guardas en orden, ejecuta las
acciones si un candidato coincide y se establece en el destino. Si ningún candidato
coincide, no ocurre nada: ni error ni acción parcial.

`send` es síncrono y devuelve `void`: el estado y los suscriptores se actualizan
antes de que `send` retorne. El trabajo asíncrono ocurre en **actores promesa**,
declarados en el estado e iniciados después de sus acciones de entrada; consulta
[Acciones](/docs/actions).

## Suscripciones

`subscribe` registra un listener para los cambios de estado:

```ts
const subscription = service.subscribe(snapshot => {
  console.log(snapshot.value, snapshot.context);
});

service.start();
service.send('START');

subscription.unsubscribe();
```

Los suscriptores reciben la nueva instantánea después de cada transición y de cada
actualización interna del contexto. El enlace de React usa el mismo canal, con
comparación profunda para evitar renderizados innecesarios.

Un suscriptor registrado **antes** de `start()` recibe el estado inicial una vez al
arrancar. Después, observa los cambios que ocurren tras la suscripción. Si necesita
el valor actual sin esperar una transición, lea `service.state`.

## Pausa y reanudación

`pause()` resulta útil para una máquina que debe retener sus temporizadores mientras
una pestaña está oculta o un modal está abierto. La máquina conserva su valor y su
contexto; simplemente deja de procesar el tiempo hasta `resume()`.

Pausar no es lo mismo que un **estado** en pausa. Un estado en pausa forma parte del
comportamiento de la máquina (el estado `paused` del pomodoro conserva la fase y el
tiempo restante). El `pause()` del servicio es una cuestión de tiempo de ejecución
que se aplica a toda la sesión.

## Propiedad

Un servicio es un recurso. Decida quién lo posee y cuándo muere:

- **Propiedad del componente** — créelo en el componente, inícielo en un efecto y
  deténgalo en la limpieza del efecto.
- **Propiedad de la ruta** — créelo en el contexto de ruta, de modo que la navegación
  cree una sesión nueva y salir destruya la anterior. Todas las páginas de la galería
  usan este patrón.
- **Propiedad de la prueba** — créelo en la prueba, inícielo, compruebe y deténgalo.

Nunca cree un servicio en un singleton a nivel de módulo, salvo que la aplicación
necesite realmente una sesión compartida. Un singleton hace que las pruebas dependan
del orden y que dos páginas montadas se disputen un mismo estado.

## Una sesión completa

```ts
import { interpret } from '@bemedev/app';

const service = interpret(machine, { context: { count: 0, message: 'Waiting.' } });

const unsubscribe = service.subscribe(snapshot => {
  console.log('next', snapshot.value);
});

service.start();
service.send('START');

// Later, when the page or the test ends:
unsubscribe.unsubscribe();
service.stop();
```

## A dónde ir a continuación

- [Enlaces de React](/docs/react) — proyectar el servicio en los componentes.
- [Del servicio a la pantalla](/docs/flow-react) — el flujo de renderizado en
  detalle.
- [Probar un flujo](/docs/flow-testing) — secuencias de servicio con Vitest.
