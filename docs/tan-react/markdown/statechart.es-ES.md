---
title: 'El concepto de statechart'
summary:
  'Estados, transiciones, guardas, actores — el modelo statechart explicado desde
  cero, mapeado a los tokens de @bemedev/app*.'
kind: guide
level: beginner
tags:
  - conceptos
  - statecharts
date: '2025-11-30'
author: chlbri
order: 1
---

# El concepto de statechart

Los statecharts son una de las formas más antiguas y más probadas de modelar
comportamiento con datos. Este documento explica el concepto desde cero y después
asocia cada idea al token que utiliza la familia `@bemedev/app*`.

---

## 1. ¿Por qué no booleanos?

La mayor parte del código de interfaz y de servicios sigue el comportamiento con
flags sueltos:

```typescript
let isLoading = false;
let hasError = false;
let isIdle = true;
```

Nada impide combinaciones imposibles: `isIdle && isLoading`, un spinner mientras hay
un banner de error abierto, una segunda petición mientras la primera está en curso.
Cada flag nuevo multiplica la superficie de revisión, y cada bug es una combinación
en la que nadie pensó.

Una **máquina de estados finitos** sustituye los flags por una sola idea:

> El sistema está en exactamente **un estado** a la vez, y solo **eventos**
> declarados pueden moverlo a otro estado.

<figure style="margin:1.5rem 0">
<svg xmlns="http://www.w3.org/2000/svg" id="diagram-sc" role="img" viewBox="0 0 700 230" style="display:block;width:100%;height:auto">
<title>Un solo estado a la vez: idle, loading, success o error</title>
<style>
#diagram-sc text { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
#diagram-sc .box { fill: var(--color-mono-panel, #2e2f28); stroke: var(--color-mono-line, #49483e); stroke-width: 1.6; }
#diagram-sc .inner { fill: var(--color-mono-bg, #272822); stroke: var(--color-mono-line, #49483e); stroke-width: 1.6; }
#diagram-sc .state { fill: var(--color-mono-fg, #f8f8f2); font-size: 15px; font-weight: 600; }
#diagram-sc .small { fill: var(--color-mono-fg, #f8f8f2); font-size: 13px; font-weight: 600; }
#diagram-sc .event { fill: var(--color-mono-orange-light, #ffb86c); font-size: 11px; font-weight: 600; letter-spacing: 0.06em; }
#diagram-sc .flow { fill: none; stroke: var(--color-mono-comment, #a09c88); stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; }
#diagram-sc .arrow { fill: var(--color-mono-comment, #a09c88); }
#diagram-sc .note { fill: var(--color-mono-comment, #a09c88); font-size: 12px; }
#diagram-sc .code { fill: var(--color-mono-fg, #f8f8f2); font-size: 12.5px; }
#diagram-sc .accent { fill: var(--color-mono-orange-light, #ffb86c); font-size: 12.5px; }
</style>
<defs>
<marker id="diagram-sc-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
<path class="arrow" d="M0,0 L10,5 L0,10 Z"/>
</marker>
</defs>
<rect class="box" x="40" y="80" width="100" height="48" rx="10"/><text class="state" x="90.0" y="104.0" text-anchor="middle" dominant-baseline="central">idle</text>
<rect class="box" x="250" y="80" width="120" height="48" rx="10"/><text class="state" x="310.0" y="104.0" text-anchor="middle" dominant-baseline="central">loading</text>
<rect class="box" x="530" y="50" width="120" height="44" rx="10"/><text class="state" x="590.0" y="72.0" text-anchor="middle" dominant-baseline="central">success</text>
<rect class="box" x="530" y="130" width="120" height="44" rx="10"/><text class="state" x="590.0" y="152.0" text-anchor="middle" dominant-baseline="central">error</text>
<path class="flow" d="M 140 104 H 246" marker-end="url(#diagram-sc-arrow)"/>
<text class="event" x="193" y="90" text-anchor="middle" dominant-baseline="central">FETCH</text>
<path class="flow" d="M 370 104 H 450"/>
<path class="flow" d="M 450 72 V 152"/>
<path class="flow" d="M 450 72 H 526" marker-end="url(#diagram-sc-arrow)"/>
<path class="flow" d="M 450 152 H 526" marker-end="url(#diagram-sc-arrow)"/>
<text class="event" x="450" y="57" text-anchor="middle" dominant-baseline="central">SUCCESS / ERROR</text>
<path class="flow" d="M 310 128 V 190 H 90 V 132" marker-end="url(#diagram-sc-arrow)"/>
<text class="event" x="200" y="180" text-anchor="middle" dominant-baseline="central">CANCEL</text></svg>
</figure>

`idle && loading` ahora es **imposible por construcción**. El conjunto de situaciones
legales se escribe una vez, y TypeScript lo hace cumplir para siempre.

Un **statechart** amplía esto con lo que el software real necesita: estados anidados
(jerárquicos), transiciones con guardas, transiciones retardadas, actividades de
larga duración, actores externos y estado extendido (contexto). Ese es el modelo que
implementa `@bemedev/app`.

---

## 2. El vocabulario

### 2.1 Estados

Un estado es un nodo con nombre en un árbol. La máquina está siempre dentro de
**exactamente una ruta** por ese árbol.

```typescript
{
  initial: 'active',
  states: {
    active: {
      initial: 'speed_low',
      states: {
        speed_low: {},
        speed_high: {},
      },
    },
  },
}
```

`active.speed_low` es una posición legal. El anidamiento expresa «estos estados solo
existen mientras aquel está activo»: los subestados heredan todas las transiciones
declaradas en su padre.

### 2.2 Eventos y transiciones

Los eventos son señales enviadas desde fuera: `service.send('FETCH')`. Una transición
conecta un evento con un estado destino y, opcionalmente, ejecuta guardas y acciones:

```typescript
on: {
  FETCH: { guards: 'canFetch', actions: 'startRequest', target: '/loading' },
}
```

Solo pueden reaccionar las transiciones del estado activo. Un evento sin transición
correspondiente simplemente se ignora: **sin caídas, sin efectos secundarios a
medias**. Usa `service.can('FETCH')` (o el hook `useCan` de React) para comprobarlo
de antemano.

### 2.3 Estado extendido — el contexto

Algunos datos son demasiado abiertos para los estados (un contador, una lista de
logs, un token). Ese es el **contexto**: datos tipados que viven junto a la máquina,
actualizados **solo** mediante acciones `assign`, legibles desde cada callback y cada
binding.

```typescript
context: type({ count: 'number' });
actions: {
  increment: assign('count', ({ context }) => context.count + 1);
}
```

Regla empírica: si cambia **qué** transiciones son legales, modélalo como estado; si
es payload que viaja acompañando, mantenlo en el contexto.

### 2.4 Guardas

Una guarda es un predicado con nombre que decide si una transición puede dispararse.
Los candidatos se evalúan **de arriba abajo y gana el primero que pasa**:

```typescript
RESPOND: [
  { guards: 'isOk', target: '/success' },
  { guards: 'isRetry', target: '/loading' },
  '/error', // fallback — no guard
];
```

Las guardas son meras preguntas sobre `{ context, event, value, tags }`; nunca mutan
nada. La composición (`and`, `or`) está disponible mediante `guardBatch`.

### 2.5 Acciones

Las acciones son el único lugar donde ocurren efectos: asignan contexto, hablan con
los hijos mediante `sendTo`, reenvían eventos o llaman al mundo exterior de forma
síncrona. El trabajo asíncrono se declara en el estado como un **actor promesa**, no
dentro de una acción. Los estados también declaran acciones `entry` y `exit`. En las
configuraciones, las acciones aparecen como **nombres**; las implementaciones se
adjuntan por separado. Esto es lo que mantiene una configuración serializable y
comprobable.

### 2.6 Transiciones retardadas — `after`

Algunas transiciones no las disparan eventos sino el **tiempo**. `after` dispara una
transición una vez transcurrido un retardo con nombre; salir del estado cancela el
temporizador.

```typescript
loading: {
  after: {
    TIMEOUT: '/error';
  }
}
// options: delays: { TIMEOUT: 8000 }
```

Cuando se declaran varios retardos, **gana el más corto cuya guarda pase**. Los
retardos pueden ser funciones del estado actual (`RETRY_DELAY` que crece con
`context.retryCount`) y admiten límites min/max.

### 2.7 Transiciones sin evento — `always`

`always` se reevalúa cada vez que se entra en un estado, **antes** de cualquier
evento: una puerta tipo router que reposiciona la máquina de inmediato.

```typescript
gate: {
  always: [
    { guards: 'isAdmin', target: '/adminDashboard' },
    { guards: 'isLoggedIn', target: '/dashboard' },
    '/login',
  ],
}
```

### 2.8 Actividades

Una actividad es trabajo de larga duración y repetible ligado al ciclo de vida de un
estado: sondeo, progreso de subida, animaciones. Se inicia al entrar, puede pausarse,
reanudarse o detenerse, y su intervalo **recalcula el retardo en cada pasada**
(cadencia dinámica). Se destruye al salir del estado: ningún temporizador queda
activo.

### 2.9 Actores — emisores e hijos

El modelo unificado de actores cubre todo lo externo:

- **Emisores**: flujos pausables que la máquina _escucha_ (WebSockets, fuentes de
  eventos, observables). La máquina trata sus eventos `next`, `error` y `complete`
  como cualquier otro evento. Los emisores pueden estar limitados a un estado: viven
  solo mientras vive su estado.
- **Hijos**: intérpretes anidados a los que la máquina _habla_ mediante `sendTo`. Un
  hijo mapea su contexto público al `pContext` del padre, lo que da a los sistemas
  jerárquicos un canal de comunicación tipado.

### 2.10 Tags

Los tags son metadatos de cadena en los estados («roles»). En lugar de preguntar
«¿estamos exactamente en `active.speed_low`?», los componentes preguntan «¿estamos en
algo con el tag `busy`?». Los tags fluyen a cada callback de acción y a cada binding
de framework.

### 2.11 Estados finales

Un estado terminal — por convención llamado `final` — marca el final de un flujo. Es
un nodo normal: puede llevar tags e incluso transiciones (un `RESET` de vuelta a
`idle` es un patrón habitual en las demos de esta familia).

---

## 3. Cómo la biblioteca plasma el concepto

| Idea de statechart   | Token en `@bemedev/app*`                                                                |
| -------------------- | --------------------------------------------------------------------------------------- |
| Estado               | nodo `states.<name>`, con `states` anidados e `initial`                                 |
| Evento               | clave de `on`, tipada por `eventsMap`                                                   |
| Transición           | `{ target, guards, actions }` bajo `on`, `after` o `always`                             |
| Estado extendido     | esquema `types.context` + acciones `assign`, valor inicial en `interpret`               |
| Estado privado       | `types.pContext`, mapeado desde los `contexts` de los hijos                             |
| Guarda               | nombre de cadena en la configuración, función en `options.guards`                       |
| Acción               | nombre de cadena en la configuración, función en `options.actions`                      |
| Transición retardada | `after` + `options.delays`                                                              |
| Actividad            | `activities` en un estado, respaldada por `@bemedev/interval3`                          |
| Actor que escucha    | `actors.emitters`, manejadores en la configuración, `() => Pausable<T>` en las opciones |
| Actor que habla      | `actors.children`, impulsado por `sendTo`, informando mediante `pContext`               |
| Metadatos            | `tags` en los nodos de estado                                                           |
| Contrato (tipos)     | `createContract(config, types)` — la única fuente de verdad                             |
| Runtime              | `interpret(machine)` → servicio: `start`, `send`, `stop`, `subscribe`                   |

---

## 4. Qué ocurre en un `send` — el modelo de procesamiento

1. Si el servicio no está iniciado, no ocurre nada.
2. Se consideran las transiciones del **estado activo** (más las heredadas de los
   ancestros).
3. Los candidatos para el evento se evalúan **de arriba abajo**: primero se ejecutan
   las guardas; se selecciona el primer candidato cuyas guardas pasan todas.
   `can(event)` responde a la mitad estructural de esta pregunta — si el estado
   activo declara el evento — sin disparar nada; las guardas solo se evalúan cuando
   el evento se envía realmente.
4. Se ejecutan las **acciones** de la transición y después la máquina se asienta en
   la ruta `target`: los estados que se abandonan ejecutan su limpieza pendiente
   (temporizadores, actividades) y los estados a los que se entra ejecutan sus
   acciones `entry`.
5. Los estados a los que se entra reevalúan `always` (reposicionamiento sin evento) y
   arman sus temporizadores `after` y sus actividades.
6. Se notifica a los suscriptores y a los bindings de framework con el nuevo estado
   (`value`, `context`, `tags`, `status`).

Como los pasos 2 a 5 son iguales para cada evento, todo el comportamiento es
**inspeccionable, reproducible y comprobable**: la misma configuración con las mismas
opciones y la misma secuencia de eventos produce siempre el mismo resultado.

---

## 5. Runtime síncrono y actores promesa

Existe un único runtime: `send` es síncrono y las acciones y guardas son síncronas.

| `send`            | Acciones / guardas | Actores                              | Liberación                               |
| ----------------- | ------------------ | ------------------------------------ | ---------------------------------------- |
| síncrono (`void`) | solo síncronas     | emisores, hijos, **actores promesa** | `Symbol.dispose` / `Symbol.asyncDispose` |

El trabajo asíncrono se declara en el estado como un **actor promesa**. Su fuente
vive en `options.actors.promises` y devuelve una promesa; al asentarse, el runtime
envía el evento interno `${id}::then` / `${id}::catch`, aplica la transición `then` o
`catch` correspondiente y ejecuta `finally` en ambos caminos. La promesa nunca
bloquea la máquina mientras está pendiente. Consulta [Acciones](/docs/actions).

---

## 6. Un ejemplo completo y mínimo

Esta es la máquina que se ejecuta en el playground del sitio de documentación:

```typescript
import { createMachine } from '@bemedev/app';
import { type } from '@bemedev/app-contract/typings';

export const docsMachine = createMachine(
  {
    initial: 'idle',
    states: {
      idle: {
        tags: ['ready'],
        on: { FETCH: { guards: 'canFetch', target: '/loading', actions: 'tick' } },
      },
      loading: {
        tags: ['busy'],
        after: { RESOLVE: { target: '/success', actions: 'setResult' } },
        on: {
          CANCEL: { target: '/idle' },
          FAIL: { target: '/error', actions: 'markError' },
        },
      },
      success: { tags: ['done'], on: { RESET: { target: '/idle' } } },
      error: {
        tags: ['failed'],
        on: { RETRY: { target: '/loading' }, RESET: { target: '/idle' } },
      },
    },
  },
  {
    context: type({ attempts: 'number' }),
    eventsMap: type({
      FETCH: 'never',
      CANCEL: 'never',
      FAIL: 'never',
      RETRY: 'never',
      RESET: 'never',
    }),
  },
).provideOptions(({ assign }) => ({
  actions: {
    tick: assign('attempts', ({ context }) => context.attempts + 1),
    setResult: assign(/* ... */),
    markError: assign(/* ... */),
  },
  guards: { canFetch: ({ context }) => context.attempts < 3 },
  delays: { RESOLVE: 1600 },
}));
```

Todo lo de la lista de conceptos está a la vista: estados y tags, una transición con
guarda impulsada por eventos, un éxito retardado, rutas manuales de error y
cancelación, y un contador en el contexto que demuestra que `assign` se ejecuta en
cada fetch.

---

## 7. Lo que ganas

- **Estados imposibles eliminados**: la clase de bugs por combinación de flags
  desaparece en tiempo de diseño.
- **Un artefacto, muchos consumidores**: el contrato (configuración + tipos) son
  datos puros: alimenta el runtime, el generador de tipos de la CLI, el validador de
  configuración de Valibot, las secuencias de Vitest y los bindings de React/Solid, y
  se puede compartir con capas de API que nunca importan el runtime.
- **Tipado seguro por derivación**: eventos, contexto, tags, rutas y la superficie de
  opciones se **derivan** del contrato; nada se declara dos veces.
- **Comprobabilidad**: las configuraciones son JSON, así que la forma puede
  verificarse sin implementaciones; los servicios son deterministas, así que las
  secuencias de `constructTests` sustituyen el código repetitivo de await/assert
  manuales.
- **Amigable para agentes de IA**: las máquinas como datos puros (con metadatos
  `describe` en 4.0) son legibles y generables por agentes, que es el foco de la
  próxima versión mayor.
