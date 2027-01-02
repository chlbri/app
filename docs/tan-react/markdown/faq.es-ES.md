---
title: 'FAQ — preguntas y respuestas'
summary:
  'Todas las preguntas que una persona puede plantear razonablemente sobre la familia
  @bemedev/app*, agrupadas por tema.'
kind: qa
level: beginner
tags:
  - faq
  - soporte
date: '2025-11-30'
author: chlbri
order: 0
---

# FAQ — preguntas y respuestas

Todas las preguntas que una persona puede plantear razonablemente sobre la familia
`@bemedev/app*`, agrupadas por tema. Si tu pregunta es sobre un término, consulta
primero el [`glossary`](./glossary.md); si es sobre el modelo, consulta el
[concepto de statechart](./statechart.md).

**Ir a:** [Primeros pasos](#primeros-pasos) · [Conceptos](#conceptos) ·
[Contratos y tipos](#contratos-y-tipos) ·
[Acciones, guardas y retardos](#acciones-guardas-y-retardos) · [Actores](#actores) ·
[Herramientas](#herramientas) · [Frameworks](#frameworks) · [Migración](#migración) ·
[Solución de problemas](#solución-de-problemas)

---

## Primeros pasos

### ¿Qué es `@bemedev/app`?

Una familia de bibliotecas TypeScript para construir **máquinas de estados finitos**
con una API declarativa y completamente tipada. Las máquinas se escriben como datos
puros (estados, transiciones, nombres de guardas, nombres de acciones), las
implementaciones se proporcionan por separado y la superficie de tipado se deriva de
un **contrato**, la única fuente de verdad para toda la familia.

### ¿Qué necesito instalar?

```bash
pnpm add @bemedev/app
```

Requisitos: **Node.js ≥ 24**, **TypeScript ≥ 6.0**, **solo ESM**. Para frameworks:
React ≥ 18 para `@bemedev/app-reactjs`.

### ¿Qué paquete debo importar en el día a día?

Normalmente solo `@bemedev/app`. Reexporta la API de opciones (y también los helpers
compartidos bajo `/bemedev`), así que una sola dependencia cubre el runtime. Añade
`@bemedev/app-reactjs` o `@bemedev/app-solidjs` para los bindings, `@bemedev/app-cli`
para la generación de código, `@bemedev/app-vitest` para las pruebas y
`@bemedev/app-valibot` para la validación de configuración.

### ¿Es solo ESM?

Sí. Los paquetes se publican como módulos ESM y el repositorio apunta a versiones
modernas de Node (≥ 24) y TypeScript (≥ 6); no se distribuyen versiones CommonJS.

### ¿Cuál es la licencia?

MIT.

### ¿Dónde puedo verlo funcionando?

- Demo de ReactJS: <https://bemedev-app-reactjs.vercel.app>
- Demo de SolidJS: <https://app-solidjs.vercel.app>
- El sitio de documentación en [`../tan-react`](../tan-react) ejecuta máquinas en
  vivo en la página.

---

## Conceptos

### ¿Cuál es la diferencia entre una máquina y un intérprete?

La máquina es la **definición**: datos puros y una superficie de opciones, inertes
por naturaleza. El intérprete (también llamado **servicio**) es el **runtime** creado
por `interpret(machine, { context })`: mantiene el contexto, procesa eventos,
programa temporizadores y notifica a los suscriptores. Una misma máquina puede
respaldar cualquier número de servicios independientes.

### ¿Qué es un contrato y por qué es «la única fuente de verdad»?

Un contrato es un objeto congelado `{ config, types, descriptions, describe }`
producido por `createContract`. Lleva la configuración de la máquina además de **toda
la superficie de tipado**: contexto, contexto privado, mapa de eventos, mapa de
actores, tags, rutas y la superficie de opciones. Cada clase de máquina e intérprete
se parametriza con él, así que nada se tipa dos veces. Como no contiene
implementaciones, es seguro compartirlo con capas de API que nunca importan el
runtime.

### ¿Por qué las acciones y las guardas se referencian por nombres de cadena?

Cuatro razones, tomadas directamente del diseño:

1. La configuración sigue siendo **serializable a JSON**.
2. Las implementaciones son **intercambiables** sin tocar la configuración.
3. Las pruebas pueden verificar la **forma de la configuración** con independencia de
   los efectos secundarios.
4. La CLI puede **extraer estáticamente todos los nombres** y generar tipos
   TypeScript precisos a partir del AST.

### ¿Cuál es la diferencia entre `context` y `pContext`?

`context` es el estado extendido público: los datos que tu máquina posee y modifica
con `assign`. `pContext` es el **contexto privado**: estado que fluye de los
intérpretes hijos hacia su padre a través del mapeo `contexts` del hijo. Ambos se
declaran con esquemas en `types`.

### ¿Para qué sirven los tags?

Los tags son metadatos de cadena en los nodos de estado
(`loading: { tags: ['busy'] }`). Permiten que las acciones y los componentes decidan
según **roles** («¿estamos en algo busy?») en lugar de rutas exactas, y son legibles
en cada callback de acción y en cada binding de framework.

### ¿Qué significan `on`, `after` y `always`?

- `on`: transiciones impulsadas por eventos; `service.send('FETCH')` las dispara.
- `after`: transiciones retardadas; se disparan automáticamente una vez transcurrido
  un retardo con nombre; salir del estado cancela el temporizador.
- `always`: transiciones sin evento; se reevalúan en cada entrada al estado, antes de
  cualquier evento, como una puerta que reposiciona la máquina.

### ¿Cómo ejecuto trabajo asíncrono?

Existe un único runtime con un `send` síncrono. Declara un **actor promesa** en el
estado (`actors: { load: { then, catch, finally } }`) y proporciona su fuente en
`actors.promises`. La fuente se inicia después de las acciones de entrada del estado
y nunca bloquea la máquina; al asentarse, el runtime aplica `then` o `catch` y
siempre ejecuta `finally`. Consulta [Acciones](/docs/actions).

### ¿Cuál es la diferencia entre emisores e hijos?

Ambos son **actores**, pero la dirección difiere:

- Un **emisor** es un flujo pausable que la máquina _escucha_: `() => Pausable<T>`
  con manejadores `next` / `error` / `complete`. Nunca recibe eventos de la máquina.
- Un **hijo** es un intérprete anidado al que la máquina _habla_ mediante `sendTo`.
  Puede responder mediante eventos y mapear su contexto al `pContext` del padre.

### ¿En qué se diferencia de XState?

Ambos están inspirados en statecharts y son jerárquicos. Las decisiones distintivas
aquí:

- **Contract-first**: la configuración y toda su superficie de tipado viven en un
  paquete de contrato autocontenido y compartible; la capa de API puede consumir los
  tipos sin el runtime.
- **Configuraciones serializables a JSON**: nombres de cadena en todas partes, sin
  implementaciones en línea, sin comportamiento oculto en la definición.
- **Generación de tipos por CLI**: un parser AST registra máquinas y contratos en
  tipos ambiente, de modo que los nombres se resuelven en todas partes sin cadenas de
  imports.
- **Una familia de paquetes pequeños** (opciones, validación con valibot, secuencias
  de vitest) en lugar de un único framework, y un runtime lo bastante pequeño para
  empaquetarse donde importa.

---

## Contratos y tipos

### ¿Cómo obtienen los eventos sus tipos de payload?

Del esquema `eventsMap`: `type({ LOGIN: 'undefined', TOGGLE: 'string' })`. `'never'`
significa que el evento no acepta payload. El mismo esquema produce la firma de
`send`, la unión de eventos (`ContractEventsOf`) y los argumentos de los callbacks de
acción.

### ¿Cómo se tipa el contexto?

A través del esquema `context` en `types`: primitivas, objetos anidados y
`array(...)`. El valor inicial se proporciona en el momento de `interpret` y
TypeScript lo comprueba contra el `ContractContextOf` derivado.

### ¿Qué es la interfaz `Register`?

Una interfaz ampliable que asocia **nombres registrados** con sus superficies de
tipado. La CLI la rellena generando `app.gen.ts` (máquinas) y `app.contract.gen.ts`
(contratos). Después de eso, `createMachine('auth', ...)` y
`createContract('auth', ...)` resuelven sus tipos mediante la entrada ambiente
correspondiente.

### ¿Cómo registro una máquina o un contrato para la CLI?

- Máquinas: una llamada `createMachine(...)` exportada por defecto en un archivo
  `*.machine.ts` o `*.fsm.ts`; usa la forma **con nombre**
  `createMachine('auth', config, types)` para que el registro tenga una clave.
- Contratos: una llamada **con nombre** `createContract('auth', ...)` exportada por
  defecto en un archivo `*.contract.ts`. La forma sin nombre no es detectable, porque
  no lleva nombre.

Después, ejecuta `app-cli generate` (máquinas, por defecto) o
`app-cli generate --contract` (solo contratos).

### ¿Tengo que usar la CLI?

No. La CLI existe para que los nombres se resuelvan de forma **ambiente**, lo más
útil en bases de código grandes donde las cadenas de imports acabarían dando vueltas.
Siempre puedes pasar el contrato explícitamente (`createMachine(authContract)`) y
omitir la generación.

---

## Acciones, guardas y retardos

### ¿Cómo actualizo el contexto?

Con el helper de acción `assign`, la única vía autorizada:

```typescript
assign('count', ({ context }) => context.count + 1);
```

`assign(key, map)` despacha según el evento recibido con un fallback `else`.

### ¿Pueden las acciones leer el evento y su payload?

Sí: cada callback de acción recibe `{ context, event, value, tags }` (y `payload`
cuando el evento lo lleva). Los mapas `assign` por evento se indexan por el nombre
del evento.

### ¿Cómo ejecuto varias acciones en una misma transición?

Pasa un array: `actions: ['validate', 'save', 'log']`. Se ejecutan en orden.

### ¿Cómo se componen las guardas?

Los arrays en línea significan «todas deben pasar». Para lógica más rica usa
`guardBatch` con grupos `and` / `or`, evaluados por el `reduceGuards` del runtime.
Las guardas son síncronas; pon las comprobaciones asíncronas en actores promesa.

```typescript
SUBMIT: [
  { guards: 'isOk', target: '/success' },
  { guards: 'isRetry', target: '/loading' },
  '/error',
];
```

### ¿Cómo funcionan las transiciones retardadas?

Declara `after` en el estado y proporciona el retardo por nombre en las opciones:

```typescript
loading: {
  after: {
    RESOLVE: '/success';
  }
}
// provideOptions(() => ({ delays: { RESOLVE: 1600 } }))
```

Con varios retardos, **gana el más corto cuya guarda pase**. Un retardo también puede
ser una función del estado actual (`({ context }) => context.retryCount * 1000`) con
límites min/max opcionales.

### ¿Cómo cancelo una transición retardada?

Sal del estado (`on: { CANCEL: '/idle' }`) y el intérprete cancelará los
temporizadores pendientes al salir. Esa es toda la respuesta; no hay API manual de
temporizadores.

### ¿Cuándo uso una actividad en lugar de `after`?

`after` es un temporizador **de un solo uso**. Una actividad es trabajo
**recurrente** ligado al ciclo de vida de un estado (sondeo, progreso), con acciones
de pausa/reanudación/parada y un retardo que **se recalcula en cada pasada**:
cadencia dinámica por diseño.

---

## Actores

### ¿Cómo conecto un flujo (WebSocket, observable…)?

Como un **emisor**: declara sus manejadores en la configuración, impleméntalo en las
opciones como `() => Pausable<T>`. La máquina reacciona a `next` / `error` /
`complete` como a cualquier otro evento. Los emisores pueden estar limitados a un
estado: se inician al entrar y se liberan al salir.

```typescript
actors: {
  emitters: { feed: { next: { actions: 'push' }, error: { actions: 'logError' } } },
}
```

### ¿Cómo ejecuto trabajo asíncrono (fetch, peticiones)?

Como un **actor promesa**: declara `then` / `catch` / `finally` en el estado y
proporciona la fuente bajo `actors.promises`. La promesa no bloquea y se inicia al
entrar en el estado, después de las acciones de entrada;
`actorsMap: type({ promises: { load: { then: '…', catch: '…' } } })` tipa los
payloads `load::then` / `load::catch`.

### ¿Cómo hablar con una máquina hija?

Con `sendTo` en una acción:

```typescript
sendTo({ to: 'worker', event: { type: 'PING' } });
```

Las respuestas del hijo llegan como eventos declarados en su configuración
(`on: { PONG: ... }`), y su contexto puede mapearse a tu `pContext` mediante
`contexts`.

---

## Herramientas

### ¿Cómo valido una configuración de máquina en tiempo de ejecución?

Con `@bemedev/app-valibot`: colecciones de esquemas que validan destinos, tipos de
nodo, transiciones, acciones, guardas y actores **antes de la instanciación**; útil
en pruebas y en tiempo de build para detectar configuraciones malformadas cuanto
antes.

### ¿Cómo pruebo las máquinas?

Dos niveles:

1. **Forma de la configuración**: como las configuraciones son datos puros,
   verifícalas directamente, sin implementaciones ni temporizadores.
2. **Comportamiento del servicio**: ejecuta un intérprete real. El `constructTests`
   de `@bemedev/app-vitest` genera la secuencia send/tick/assert de forma
   declarativa, eliminando el código repetitivo de `await` manuales.

### ¿Qué hace `app-cli watch`?

Regenera los archivos ambiente en cada cambio. También crea un esqueleto
`createContract` en los archivos `*.contract.ts` recién creados. Ejecuta
`app-cli watch --contract` para el modo de solo contratos.

---

## Frameworks

### ¿Cómo lo uso con React?

`@bemedev/app-reactjs` vincula un servicio al árbol de componentes.
`useService(service)` devuelve `{ state, can, isInside }`:

```tsx
const hooks = useService(service);
const value = hooks.state({ selector: s => s.value });
const canStart = hooks.can('START');
```

Los hooks independientes `useState`, `useCan` y `useIsInside` aceptan el servicio
directamente, y `useCan`/`useIsInside` exponen los combinadores `.or` / `.and`. Los
re-renders están protegidos por comparación profunda; `selector`, `equals` y
`stateEquals` te dan control total.

### ¿Cómo lo uso con Solid?

`@bemedev/app-solidjs` refleja los hooks como señales: `createService`,
`createState`, `createCan`, `createIsInside`.

### ¿Cómo encajan los servicios con SSR / TanStack Start?

Créalos por petición en el contexto del router y léelos mediante `useRouteContext`,
el patrón que usan las aplicaciones de demo y documentación de la propia familia.
Inícialos desde un efecto de cliente; el estado inicial se renderiza igual en el
servidor y después toma el relevo la instancia del cliente.

---

## Migración

### ¿Qué rompe en 4.0.0?

`description` se elimina de **todos los tokens**, incluidas las acciones, y la forma
`{ name, description }` (`Describer`) ya no se acepta. Referencia acciones y guardas
por su nombre de cadena simple; los estados, actores, actividades y transiciones
pierden el campo sin más. Las descripciones pasan al método `describe` (disponible
tanto en contratos como en máquinas), lo que mantiene las configuraciones como datos
puros mientras las herramientas y los agentes pueden seguir leyendo los metadatos a
demanda. La versión 3.3.1 no cambió ningún comportamiento del runtime: anunció el
cambio para que la migración pudiera empezar.

### Estoy actualizando desde 3.2.x, ¿algo más?

`@bemedev/app-utils-bemedev` ya no es una dependencia peer. Importa los helpers
compartidos desde `@bemedev/app-contract/bemedev` (reexportados por
`@bemedev/app/bemedev`) y elimina el paquete antiguo de tu instalación.

---

## Solución de problemas

### `send()` no hace nada. ¿Por qué?

Comprueba, en orden:

1. ¿Está el servicio **iniciado**? `service.start()` debe haberse ejecutado.
2. ¿Existe una transición para ese evento en el **estado activo** (o en uno de sus
   ancestros)?
3. ¿La está rechazando una **guarda**? `service.can(event)` solo te dice que el
   estado activo declara una transición para el evento; las guardas se evalúan cuando
   se envía el evento, así que un `true` de `can` no garantiza que la transición se
   dispare. Inspecciona la guarda y el contexto que lee.

### Los eventos se tipan como `any` / mal. ¿Por qué?

La salida de la CLI está desactualizada o falta. Ejecuta `app-cli generate`
(`--contract` para contratos) o reinicia `app-cli watch`. Asegúrate también de haber
usado la forma con nombre (`createMachine('auth', ...)`); el generador no puede
descubrir las formas sin nombre.

### TypeScript rechaza mi configuración con errores de claves extra.

Las configuraciones están estrictamente tipadas (`NoExtraKeysConfig`): las claves
desconocidas son errores de compilación, que es como se detectan antes del runtime
erratas como `tag` en lugar de `tags`.

### La máquina no avanza después de entrar en un estado.

Dos sospechosos habituales: una guarda `always` que nunca pasa (sin coincidencia no
ocurre nada) o una transición retardada que espera un retardo que nunca se
proporcionó en `options.delays`. Inspecciona `service.can(...)` y los retardos
armados.

### Mi actividad sigue ejecutándose después de salir del estado.

No debería: el intérprete libera los actores limitados al estado al salir. Si
iniciaste trabajo manualmente dentro de una acción (en lugar de declarar una entrada
en `activities`), muévelo a una actividad real para que el runtime gestione el ciclo
de vida por ti.
