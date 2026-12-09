---
title: 'Glosario'
summary: 'Cada término utilizado en la familia @bemedev/app*, por orden alfabético.'
kind: guide
level: beginner
tags:
  - referencia
  - vocabulario
date: '2025-11-30'
author: chlbri
order: 3
---

# Glosario

Cada término utilizado en la familia `@bemedev/app*`, por orden alfabético. Cada
entrada indica dónde vive el término (config, types, opciones o binding) para que
siempre sepas qué token estás consultando.

---

## A

### `action`

Un efecto secundario con nombre que se ejecuta cuando se toma una transición, cuando
se entra (`entry`) o se sale (`exit`) de un estado, o cuando un actor emite. En la
config de una máquina, las acciones se referencian **solo por su nombre como cadena**
— las implementaciones se proporcionan por separado mediante `provideOptions`,
`addOptions` o `createOptions`.

```typescript
// config — names only
on: { LOGIN: { target: '/authenticated', actions: 'log' } }

// options — implementations
provideOptions(({ action }) => ({
  actions: { log: action(({ event }) => console.log(event)) },
}))
```

La biblioteca principal incluye helpers de acción: `assign`, la acción simple
`action`, `sendTo`, `resend`/`forceSend`, helpers de lote y de bucle,
`filter`/`erase`, las acciones del ciclo de vida de las actividades (`pause`,
`resume`, `stop`) y acciones asíncronas para máquinas asíncronas.

### `activity`

Trabajo de larga duración y cancelable asociado a un estado, declarado en
`activities`. Se apoya en `@bemedev/interval3`, un intervalo cancelable cuyo retraso
se **recalcula en cada pasada** (cadencia dinámica). Las actividades exponen un ciclo
de vida de pausa/reanudación/parada que controla el intérprete, y su ciclo de vida
puede observarse mediante las acciones de ciclo de vida correspondientes.

```typescript
polling: {
  activities: { POLL: 'refresh' },
  on: {
    PAUSE: { actions: 'pausePoll' },
    RESUME: { actions: 'resumePoll' },
    STOP: { actions: 'stopPoll' },
  },
}
```

### `actor`

El término genérico para el **trabajo externo** al que se conecta una máquina. Dos
tipos:

| Actor      | Forma                    | Dirección                  | Control      |
| ---------- | ------------------------ | -------------------------- | ------------ |
| `emitters` | `() => Pausable<T>`      | Fuente → máquina (escucha) | ninguno      |
| `children` | `() => Interpreter<...>` | Bidireccional (diálogo)    | API `sendTo` |

Los actores se declaran en la config por nombre y se implementan en la sección
`actors` de las opciones. Véanse `emitter`, `child`, `actorsMap`, `sendTo`.

### `after`

Transiciones temporizadas (retrasadas). Las claves son **nombres de retraso** (o
valores fijos); la transición se dispara automáticamente cuando el retraso
transcurre. Cuando se declaran varios retrasos, **gana el más corto cuya guarda se
cumple**.

```typescript
idle: {
  after: {
    POLL: '/refreshing';
  }
}
// delays: { POLL: 5000 } — provided in the options
```

Salir del estado antes de que transcurra el retraso cancela el temporizador
pendiente.

### `always`

Transiciones sin evento, evaluadas **cada vez que se entra en un estado**, antes de
procesar cualquier evento. Los candidatos se evalúan de arriba abajo; gana la primera
guarda que se cumple. Una cadena circular de transiciones `always` se trata como una
operación nula (no-op).

```typescript
gate: {
  always: [
    { guards: 'isAdmin', target: '/adminDashboard' },
    { guards: 'isLoggedIn', target: '/dashboard' },
    '/login', // catch-all fallback
  ],
}
```

### `ambient types`

Declaraciones de TypeScript fusionadas globalmente, sin imports. La CLI escribe
`app.gen.ts` (máquinas) y `app.contract.gen.ts` (contratos), que aumentan la interfaz
`Register` de `@bemedev/app-contract/registry`. Una máquina o un contrato con nombre
resuelve entonces toda su superficie de tipado a través de esa entrada ambiental —
sin necesidad de una cadena de imports. Véase `Register`.

### `app.gen.ts` / `app.contract.gen.ts`

Archivos generados que produce `@bemedev/app-cli`. `app.gen.ts` registra máquinas
(llamadas `createMachine('name', ...)` encontradas en archivos `*.machine.ts` /
`*.fsm.ts`) y `app.contract.gen.ts` registra contratos (llamadas
`createContract('name', ...)` encontradas en archivos `*.contract.ts`). Ambos
alimentan la interfaz `Register`.

### `assign`

El helper de acción principal para actualizar el **contexto**. `assign(key, fn)`
escribe una clave del contexto; `assign(key, map)` despacha según el evento recibido
con un fallback `else`.

```typescript
provideOptions(({ assign }) => ({
  actions: {
    increment: assign('count', ({ context }) => context.count + 1),
    log: assign('logs', {
      LOGIN: ({ context, payload }) => [...context.logs, payload],
      else: ({ context }) => context.logs,
    }),
  },
}));
```

### `actorsMap`

Parte de los **types** de la máquina: un esquema que describe los eventos y payloads
de cada actor, de modo que los emisores y los hijos estén completamente tipados. Se
declara como `types.actorsMap` y se puede leer como
`ContractActorsMap<typeof contract>`.

---

## B

### `betterTimeout`

Utilidad interna de `@bemedev/app`: un timeout cancelable con un manejador `onError`
y un límite `maxTime`. Sustenta las transiciones retrasadas. Se exporta para uso
avanzado.

### `BetterSet<T>`

Un `Set` extendido que incluye `@bemedev/app`, con soporte de intersecciones por
clave (`common`, `byId`) y otras operaciones de conjuntos que usa el runtime. Se
exporta como utilidad interna.

### `buildHelpers`

Constructor de helpers basado en el contrato, de `@bemedev/app-options`, que produce
los helpers de creación de opciones sin necesidad de una instancia de máquina. Véase
`createOptions`.

---

## C

### `child`

Un actor que es un **intérprete anidado**. El padre lo crea mediante
`actors.children.<name>` y se comunica con él con `sendTo`; el hijo puede responder
tratando los eventos declarados en su config. El contexto público de un hijo puede
proyectarse en el `pContext` del padre mediante `contexts`.

```typescript
actors: {
  children: {
    worker: {
      src: 'workerMachine',
      on: { PONG: { actions: 'notify' } },
    },
  },
},
```

### `CLI`

`@bemedev/app-cli`. Comandos:

- `generate` — escaneo puntual de los archivos de máquina (`*.machine.ts`,
  `*.fsm.ts`), escribiendo `app.gen.ts`.
- `generate --contract` — escanea solo los archivos `*.contract.ts`, escribiendo
  `app.contract.gen.ts`.
- `watch` / `watch --contract` — regenera en cada cambio; además genera un esqueleto
  de `createContract` cuando aparece un nuevo archivo `*.contract.ts` vacío.

La CLI analiza el código fuente con un AST (`parseTree`), por lo que el registro es
estático y fiable.

### `config`

La definición de la máquina: **datos JSON puros y serializables**. Estados,
transiciones, nombres de guardas, nombres de acciones, nombres de retrasos — nunca
implementaciones.

```typescript
{
  initial: 'idle',
  states: {
    idle: { on: { FETCH: { guards: 'canFetch', target: '/loading' } } },
    loading: { after: { TIMEOUT: '/error' } },
    success: {},
    error: { always: [{ guards: 'hasRetry', target: '/idle' }] },
  },
}
```

Estrictamente tipada: las claves desconocidas se rechazan en tiempo de compilación
(`NoExtraKeysConfig`).

### `constructTests`

Helper de `@bemedev/app-vitest`. Construye una secuencia de prueba declarativa para
un intérprete — enviar eventos, tick, comprobar — eliminando el código repetitivo de
`await` y aserciones en las suites de Vitest.

### `context`

El **estado público extendido** de la máquina — los datos que cambian con el tiempo.
Su forma se declara con un esquema en `types.context`; los valores iniciales se
indican en el momento de `interpret`; las actualizaciones ocurren exclusivamente
mediante acciones `assign`.

```typescript
interpret(machine, { context: { count: 0, logs: [] } });
```

Se lee como `ContractContext<typeof contract>`.

### `contract`

La **única fuente de verdad**. Un objeto congelado que produce `createContract` y que
contiene la `config` de la máquina junto con toda su superficie de tipado (`context`,
`pContext`, `eventsMap`, `actorsMap`, `sync`, los `events`, `tags` y `paths`
inferidos, y la superficie de `options`). **No** contiene implementaciones, por lo
que puede compartirse con capas de API y consumidores que solo necesitan los tipos.

```typescript
const contract = createContract(config, types);
const machine = createMachine(contract);
type Events = ContractEvents<typeof contract>;
```

También disponible con nombre: `createContract('auth', config, types)` — el nombre
solo existe a nivel de tipos y selecciona la entrada correspondiente de `Register`.

### `createCan` / `createIsInside`

Los bindings de SolidJS de `@bemedev/app-solidjs`: señales que responden «¿se puede
enviar este evento?» y «¿está la máquina dentro de este estado?». Reflejo de los
hooks `useCan` / `useIsInside` de React.

### `createMachine`

Fábrica central de `@bemedev/app`. Acepta un contrato, o una config más los types.
Devuelve un `SyncMachine` cuando `types.sync` es `true`, y un `AsyncMachine` en caso
contrario. Las máquinas exponen `provideOptions`, `addOptions`, `createOptions` y
(4.0) `describe`.

### `createOptions`

Fábrica de `@bemedev/app-options` que construye el objeto de opciones **solo a partir
del contrato** — sin necesidad de una instancia de máquina:

```typescript
const options = createOptions(authContract)(({ assign }) => ({
  actions: { increment: assign('count', ({ context }) => context.count + 1) },
}));
```

Los plugins se componen con `.use(plugin)`.

### `createService` / `createState`

Los bindings de SolidJS de `@bemedev/app-solidjs`: `createService` vincula un
intérprete al árbol de componentes, `createState` selecciona una porción del estado
como señal.

### `createUtilities`

Helper de `@bemedev/app-plugins` que construye las **utilidades** de plugin
disponibles dentro de `createOptions` (los helpers que se pasan a tus fábricas de
opciones, como `same`). Los plugins amplían esta superficie de utilidades.

---

## D

### `delay`

Una duración con nombre que usan las transiciones `after` y las actividades. Se
proporciona en el mapa `delays` de las opciones como número, o como función del
estado actual para una **cadencia dinámica**:

```typescript
provideOptions(() => ({
  delays: { POLL: 5000, RETRY_DELAY: ({ context }) => context.retryCount * 1000 },
}));
```

Los límites de retraso (mín/máx) se admiten en los retrasos definidos como función.
función.

### `describe`

Asocia descripciones orientadas a personas y agentes a **cualquier token** (general,
estados, acciones, eventos, …) sin contaminar la config. Está disponible tanto en
contratos como en máquinas; las llamadas son acumulativas y la jerarquía fusionada se
tipa con `DescriptionProps`. En 4.0.0 sustituye a todos los campos `description`
inline.

```typescript
authContract.describe({
  general: ['Authenticates a user'],
  states: { '/idle': ['Waits for a login attempt'] },
  actions: { login: ['Calls the auth API'] },
});
```

### `Describer`

La forma de objeto `{ name, description }` de las acciones en 3.x. **Eliminada en
4.0.0** — las acciones y guardas se referencian por su nombre simple como cadena y
las descripciones pasan a `describe`.

---

## E

### `emitter`

Un actor que es un **flujo pausable** al que la máquina escucha. Se declara en la
config con manejadores `next`, `error` y `complete`; se implementa en las opciones
como `() => Pausable<T>`. Los emisores nunca reciben eventos de la máquina — son
fuentes de solo lectura. Pueden estar limitados a un estado (se inician al entrar en
un estado y se liberan al salir).

```typescript
actors: {
  emitters: {
    ticker: {
      next: { actions: 'accumulate' },
      complete: { actions: 'onDone' },
    },
  },
},
```

### `entry` / `exit`

Acciones que se ejecutan al entrar o salir de un estado. Se declaran en el nodo de
estado por nombre y se implementan como cualquier otra acción.

```typescript
loading: { entry: ['startSpinner'], exit: ['stopSpinner'] }
```

### `event`

La única forma de desencadenar trabajo desde fuera:
`service.send('FETCH', payload?)`. Los nombres de evento y las formas de payload
provienen del esquema `eventsMap`. La máquina reacciona haciendo coincidir el evento
con las transiciones `on` de sus estados activos, de arriba abajo, primero los
candidatos con guardas.

### `eventsMap`

Parte de los **types** de la máquina: un esquema que asigna a cada nombre de evento
su tipo de payload — `'never'` (no acepta payload), `'undefined'`, `'string'`,
esquemas de objeto, … Determina tanto la firma de `send` como la unión de eventos
(`ContractEvents`).

---

## F

### `final state`

Un estado terminal **por convención** — normalmente llamado `final`. Es un nodo de
estado normal: puede llevar tags y, si hace falta, declarar transiciones (la demo del
contador permite `RESET` desde `final`).

---

## G

### `guard`

Un predicado con nombre que condiciona una transición. Se referencia como cadena en
la config y se implementa en el mapa `guards` de las opciones. Las guardas
personalizadas son funciones simples de `{ context, event, value, tags }`; los
predicados asíncronos están permitidos en máquinas asíncronas. Varias guardas en una
misma transición deben cumplirse todas; la composición (`and`, `or`) está disponible
mediante `guardBatch` y objetos de guarda inline.

```typescript
on: {
  SUBMIT: [{ guards: 'isOk', target: '/success' }, { guards: 'isRetry', target: '/loading' }, '/error'],
}
```

### `guardBatch`

Helper para componer guardas de forma declarativa con grupos `and` / `or`, evaluados
por `reduceGuards` del runtime.

---

## I

### `initial state`

El punto de partida de la máquina: la clave `initial` de nivel superior, más un
`initial` por cada nivel anidado. El intérprete entra en la ruta inicial completa al
arrancar.

### `interpreter` (también conocido como `service`)

La instancia en tiempo de ejecución que produce `interpret(machine, { context })`.
Mantiene el contexto, procesa eventos, programa temporizadores, se suscribe a los
actores y notifica a los suscriptores. Ciclo de vida: `start()` → `send(...)` →
`stop()`; se puede liberar mediante `Symbol.asyncDispose` (las máquinas síncronas
también admiten `Symbol.dispose`).

Entre sus miembros: `value` (valor de la ruta de estado actual), `context`, `status`,
`state`, `can(event)`, `subscribe(...)` y `send`.

---

## M

### `machine`

El artefacto compilado de una config y su contrato: un `SyncMachine` o un
`AsyncMachine`. Una máquina es un dato inerte con una superficie de opciones — el
**intérprete** es quien le da vida.

### `MachineOptions`

La superficie de implementación de una máquina:
`{ actions, guards, delays, actors }`. Para las máquinas y contratos registrados (con
nombre), las claves se restringen con la entrada de `Register`, de modo que una
implementación ausente es un error de compilación.

---

## N

### `names, not references`

La regla de diseño: las configs referencian acciones, guardas, retrasos y actores por
**nombre como cadena**. Consecuencias: las configs son serializables en JSON, las
implementaciones son intercambiables, la forma de la config se puede probar de forma
aislada y la CLI puede extraer estáticamente cada nombre para generar tipos precisos.

---

## O

### `options`

El conjunto de implementaciones (acciones, guardas, retrasos, actores) asociado a una
máquina o a un intérprete. Se asocia con `machine.provideOptions(...)` /
`machine.addOptions(...)` / `machine.createOptions(...)`, o se construye de forma
independiente con `createOptions(contract)`. Las llamadas múltiples se fusionan.

### `on`

Transiciones desencadenadas por eventos. Gana el primer candidato cuya guarda se
cumple; una cadena suelta es un atajo que solo indica el destino.

---

## P

### `parseTree`

El analizador AST dentro de `@bemedev/app-cli` que lee estáticamente los archivos de
máquinas y contratos, extrayendo nombres, configs y types para alimentar al
generador.

### `pContext`

El **contexto privado**: estado que fluye de los hijos hacia su padre. Se declara con
`types.pContext`; los hijos proyectan su contexto público en él mediante su mapeo
`contexts`. Se lee como `ContractPContext<typeof contract>`.

### `Pausable<T>`

El contrato de flujo que devuelven los emisores: una fuente que el intérprete puede
pausar y reanudar. Véase `emitter`.

### `paths`

Todas las rutas de estado que declara una config, como unión de cadenas — por ejemplo
`'/' | '/idle' | '/authenticated/loading'`. Se lee como
`ContractPaths<typeof contract>` / `StatePaths<T>`.

### `plugin`

Una unidad que amplía las utilidades disponibles dentro de `createOptions`. El
runtime y los addons integrados están en `@bemedev/app-plugins` (`createUtilities`,
`same`); los plugins opcionales como `swap` están en `@bemedev/app-bemedev-plugins` y
se activan con `.use(...)`.

### `provideOptions` / `addOptions`

Métodos de máquina (y de intérprete) para asociar implementaciones. `provideOptions`
devuelve la máquina para encadenar llamadas; las llamadas repetidas fusionan las
opciones. `addOptions` de un intérprete enriquece un servicio en ejecución.

### `partialCall` / `toArray` / `trueO`

Helpers de tipos y de ejecución incluidos en `@bemedev/app-utils-bemedev` y
reexportados desde `@bemedev/app-contract/bemedev` (y `@bemedev/app/bemedev`).
Sostienen los helpers de opciones y el sistema de tipado.

---

## R

### `Register`

La interfaz ampliable que asocia los nombres registrados con sus superficies de
tipado. La rellenan los archivos generados `app.gen.ts` / `app.contract.gen.ts`. Un
`createMachine('auth', ...)` o un `createContract('auth', ...)` con nombre resuelve
sus tipos mediante la entrada correspondiente.

### `resend` / `forceSend`

Helpers de acción que (re)envían un evento a la propia máquina — `resend` respeta las
guardas, `forceSend` las omite.

### `reduceGuards`

Evaluador interno que reduce los lotes de guardas (árboles `and` / `or`) a un único
booleano cuando se procesa una transición.

---

## S

### `same`

Utilidad de plugin integrada en `@bemedev/app-plugins`: conserva el comportamiento
anterior cuando una implementación no se sobrescribe — útil para parches parciales de
opciones.

### `sendTo`

Helper de acción para comunicarse con un actor **hijo** por su nombre:

```typescript
actions: {
  forwardPing: sendTo({ to: 'worker', event: { type: 'PING' } }),
}
```

### `service`

Sinónimo de **intérprete** en esta documentación y en los bindings de React/Solid
(`useService`). Véase `interpreter`.

### `state`

Un nodo del árbol `states` de la config. Un nodo de estado puede declarar: `states`
anidados e `initial`, transiciones `on`/`after`/`always`, acciones `entry`/`exit`,
`activities`, `actors` y `tags`.

### `StatePaths` / `ContractPaths`

Helpers de tipos que resuelven la unión de todas las rutas de estado de una config o
un contrato.

### `swap`

Plugin opcional de `@bemedev/app-bemedev-plugins`. Convierte una función de varios
argumentos en una función de un solo argumento de estado, mapeando cada índice de
parámetro a una ruta del contexto — se usa para guardas, acciones y retrasos
calculados a partir del contexto.

```typescript
const isAdult = swap((age: number) => age >= 18)({ '[0]': '[0].context.age' });
```

### `sync machine`

Una máquina cuyo `types.sync` es `true`: `send` es síncrono, las acciones y guardas
son síncronas y se admite `Symbol.dispose`. Sin ese indicador, la máquina es
**asíncrona**: `send` devuelve una promesa y se permiten acciones, guardas y actores
asíncronos.

---

## T

### `tag`

Metadatos de cadena asociados a un nodo de estado. Los tags del estado activo se
pueden leer en cada callback de acción (`{ tags }`) y en los bindings de framework,
lo que permite que la UI y la lógica se ramifiquen por roles en lugar de por rutas
exactas.

```typescript
loading: {
  tags: ['busy'];
}
```

### `target`

El destino de una transición: una ruta de estado. Las configs de esta familia usan
tanto nombres simples como rutas absolutas `'/a/b'`.

### `transition`

La arista entre estados. Tres variantes: `on` (por evento), `after` (por retraso),
`always` (sin evento). Una transición lleva `guards` y `actions` opcionales, y un
`target`.

### `type` (constructor de esquemas)

El constructor de esquemas que se usa en `types` (de `@bemedev/app-contract/typings`,
reexportado por `@bemedev/app`). Declara el contexto, los payloads de eventos y los
mapas de actores:

```typescript
createMachine(config, {
  context: type(({ array }) => ({ count: 'number', logs: array({ id: 'string' }) })),
  eventsMap: type({ START: 'never' }),
  sync: true,
});
```

Cadenas primitivas: `'string'`, `'number'`, `'boolean'`, `'any'`, `'never'`,
`'undefined'`, además de `array(...)` y esquemas de objeto anidados.

---

## U

### `useService`

Hook de `@bemedev/app-reactjs` que vincula un intérprete a un árbol de React.
Devuelve `{ state, can, isInside }`:

- `state({ selector, equals, stateEquals })` — porción seleccionada, que se vuelve a
  renderizar cuando cambia según la igualdad profunda.
- `can(...events)` — con los combinadores `.or` / `.and`.
- `isInside(...states)` — con los combinadores `.or` / `.and`.

### `useState` / `useCan` / `useIsInside`

Hooks de React independientes de `@bemedev/app-reactjs` que aceptan el servicio
directamente. Véase `useService` para conocer sus formas.

---

## V

### `valibot integration`

`@bemedev/app-valibot`: una colección de esquemas que validan las configs de máquina
en tiempo de ejecución — destinos, tipos de nodo, transiciones, acciones, guardas,
actores — antes de instanciar una máquina. Útil en tiempo de build o de pruebas para
detectar cuanto antes las configs mal formadas.

---

## W

### `watch`

Modo de la CLI (`app-cli watch`, `app-cli watch --contract`) que regenera los
archivos `app.gen.ts` / `app.contract.gen.ts` en cada cambio y genera un esqueleto
`createContract` para los archivos `*.contract.ts` recién creados.
