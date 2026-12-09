---
title: 'Cómo funciona la biblioteca'
summary:
  'El pipeline del contrato a la aplicación: las 10 bibliotecas, las 3 capas, la
  generación de código de la CLI y el ciclo de vida del intérprete.'
kind: guide
level: intermediate
tags:
  - arquitectura
  - pipeline
date: '2025-11-30'
author: chlbri
order: 2
---

# Cómo funciona la biblioteca

Una idea impulsa toda la familia `@bemedev/app*`:

> **Escribir las máquinas como datos puros, conectar las implementaciones por
> separado, generar los tipos automáticamente.**

Este documento recorre ese pipeline de principio a fin — desde un archivo de contrato
hasta una aplicación React en funcionamiento — y explica cómo encajan las diez
bibliotecas.

---

## 1. El pipeline de un vistazo

<figure style="margin:1.5rem 0">
<svg xmlns="http://www.w3.org/2000/svg" id="diagram-hiw" role="img" viewBox="0 0 800 500" style="display:block;width:100%;height:auto">
<title>Pipeline de bibliotecas, del contrato a la aplicación</title>
<style>
#diagram-hiw text { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
#diagram-hiw .box { fill: var(--color-mono-panel, #2e2f28); stroke: var(--color-mono-line, #49483e); stroke-width: 1.6; }
#diagram-hiw .inner { fill: var(--color-mono-bg, #272822); stroke: var(--color-mono-line, #49483e); stroke-width: 1.6; }
#diagram-hiw .state { fill: var(--color-mono-fg, #f8f8f2); font-size: 15px; font-weight: 600; }
#diagram-hiw .small { fill: var(--color-mono-fg, #f8f8f2); font-size: 13px; font-weight: 600; }
#diagram-hiw .event { fill: var(--color-mono-orange-light, #ffb86c); font-size: 11px; font-weight: 600; letter-spacing: 0.06em; }
#diagram-hiw .flow { fill: none; stroke: var(--color-mono-comment, #a09c88); stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; }
#diagram-hiw .arrow { fill: var(--color-mono-comment, #a09c88); }
#diagram-hiw .note { fill: var(--color-mono-comment, #a09c88); font-size: 12px; }
#diagram-hiw .code { fill: var(--color-mono-fg, #f8f8f2); font-size: 12.5px; }
#diagram-hiw .accent { fill: var(--color-mono-orange-light, #ffb86c); font-size: 12.5px; }
</style>
<defs>
<marker id="diagram-hiw-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
<path class="arrow" d="M0,0 L10,5 L0,10 Z"/>
</marker>
</defs>
<rect class="box" x="20" y="20" width="760" height="54" rx="10"/>
<rect class="box" x="20" y="110" width="760" height="54" rx="10"/>
<rect class="box" x="20" y="200" width="760" height="54" rx="10"/>
<rect class="box" x="20" y="290" width="760" height="54" rx="10"/>
<text class="code" x="380" y="47" text-anchor="end" dominant-baseline="central">*.contract.ts</text>
<path class="flow" d="M 400 47 H 476" marker-end="url(#diagram-hiw-arrow)"/>
<text class="accent" x="500" y="47" text-anchor="start" dominant-baseline="central">app.contract.gen.ts</text>
<text class="note" x="440" y="30" text-anchor="middle" dominant-baseline="central">app-cli generate --contract</text>
<text class="code" x="380" y="137" text-anchor="end" dominant-baseline="central">createOptions(contract).use(plugin)(...)</text>
<path class="flow" d="M 400 137 H 476" marker-end="url(#diagram-hiw-arrow)"/>
<text class="accent" x="500" y="137" text-anchor="start" dominant-baseline="central">options (actions, guards, …)</text>
<text class="code" x="380" y="227" text-anchor="end" dominant-baseline="central">createMachine(contract).provideOptions(...)</text>
<path class="flow" d="M 400 227 H 476" marker-end="url(#diagram-hiw-arrow)"/>
<text class="accent" x="500" y="227" text-anchor="start" dominant-baseline="central">machine</text>
<text class="code" x="380" y="317" text-anchor="end" dominant-baseline="central">interpret(machine)</text>
<path class="flow" d="M 400 317 H 476" marker-end="url(#diagram-hiw-arrow)"/>
<text class="accent" x="500" y="317" text-anchor="start" dominant-baseline="central">service</text>
<path class="flow" d="M 400 74 V 106" marker-end="url(#diagram-hiw-arrow)"/>
<path class="flow" d="M 400 164 V 196" marker-end="url(#diagram-hiw-arrow)"/>
<path class="flow" d="M 400 254 V 286" marker-end="url(#diagram-hiw-arrow)"/>
<path class="flow" d="M 400 344 V 384 H 230"/>
<path class="flow" d="M 400 384 H 570"/>
<path class="flow" d="M 230 384 V 410" marker-end="url(#diagram-hiw-arrow)"/>
<path class="flow" d="M 570 384 V 410" marker-end="url(#diagram-hiw-arrow)"/>
<rect class="box" x="80" y="414" width="300" height="46" rx="10"/><text class="small" x="230.0" y="437.0" text-anchor="middle" dominant-baseline="central">Bindings React / Solid</text>
<rect class="box" x="420" y="414" width="300" height="46" rx="10"/><text class="small" x="570.0" y="437.0" text-anchor="middle" dominant-baseline="central">Secuencias Vitest</text></svg>
</figure>

Cada flecha es un paso independiente y sustituible. El contrato nunca importa el
runtime; las opciones nunca codifican la máquina en duro; los bindings nunca tocan la
config.

---

## 2. Las diez bibliotecas publicadas

| Paquete                        | Rol                                                                                                                                                             |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@bemedev/app`                 | Runtime principal: `createMachine`, `interpret`, actores, emisores, retrasos, guardas. Reexporta las API de opciones y de plugins.                              |
| `@bemedev/app-contract`        | El contrato: la config de la máquina más la superficie de tipado, **sin** implementaciones. Autónomo y compartible con capas de API.                            |
| `@bemedev/app-options`         | `createOptions(contract)` — creación de opciones basada en el contrato, sin instancia de máquina. Reexporta el contrato.                                        |
| `@bemedev/app-plugins`         | Runtime de plugins y addons integrados (`createUtilities`, `same`). Los plugins amplían las utilidades disponibles para `createOptions`.                        |
| `@bemedev/app-bemedev-plugins` | Plugins opcionales (actualmente `swap`), activados explícitamente con `use`.                                                                                    |
| `@bemedev/app-cli`             | CLI y analizador AST `parseTree`. Genera `app.gen.ts` / `app.contract.gen.ts`, registrando máquinas y contratos en los tipos ambientales (`generate`, `watch`). |
| `@bemedev/app-reactjs`         | Hooks de React: `useService`, `useState`, `useCan`, `useIsInside`.                                                                                              |
| `@bemedev/app-solidjs`         | Primitivas de Solid: `createService`, `createState`, `createCan`, `createIsInside`.                                                                             |
| `@bemedev/app-valibot`         | Esquemas de Valibot que validan las configs de máquina antes de la instanciación.                                                                               |
| `@bemedev/app-vitest`          | Generador de secuencias de prueba declarativas (`constructTests`).                                                                                              |

Dos paquetes del workspace los sostienen sin publicarse por separado:

- `@bemedev/interval3` — intervalo cancelable cuyo retraso se recalcula en cada
  pasada; sustenta las actividades y los retrasos del intérprete.
- `@bemedev/app-utils-bemedev` — kit interno de tipos y utilidades (helpers `type`,
  `partialCall`, `toArray`, `trueO`, …), incluido en `@bemedev/app-contract` y
  reexportado desde `@bemedev/app-contract/bemedev`.

---

## 3. Tres capas, de abajo arriba

```mermaid
flowchart TD
  subgraph tooling [Herramientas e integraciones]
    CLI["@bemedev/app-cli"]
    VITEST["@bemedev/app-vitest"]
    VALIBOT["@bemedev/app-valibot"]
    REACT["@bemedev/app-reactjs"]
    SOLID["@bemedev/app-solidjs"]
  end

  subgraph core [Núcleo]
    APP["@bemedev/app"]
    OPTIONS["@bemedev/app-options"]
    PLUGINS["@bemedev/app-plugins"]
    BPLUGINS["@bemedev/app-bemedev-plugins"]
  end

  subgraph foundation [Fundamentos]
    CONTRACT["@bemedev/app-contract"]
    UTILS["@bemedev/app-utils-bemedev"]
    INTERVAL["@bemedev/interval3"]
  end

  CLI --> APP
  CLI --> CONTRACT
  REACT --> APP
  SOLID --> APP
  VITEST --> APP
  VALIBOT --> CONTRACT
  APP --> OPTIONS
  APP --> CONTRACT
  APP --> INTERVAL
  OPTIONS --> PLUGINS
  OPTIONS --> CONTRACT
  PLUGINS --> CONTRACT
  BPLUGINS --> PLUGINS
  CONTRACT --> UTILS
```

1. **Fundamentos** — `@bemedev/app-contract` contiene la config de la máquina y todos
   los tipos derivados; `@bemedev/app-utils-bemedev` aporta sus utilidades de tipado;
   `@bemedev/interval3` aporta la primitiva de planificación.
2. **Núcleo** — `@bemedev/app` interpreta las máquinas. La creación de opciones vive
   en `@bemedev/app-options`, que compone el runtime de plugins de
   `@bemedev/app-plugins` (y los plugins opcionales de
   `@bemedev/app-bemedev-plugins`). `@bemedev/app` reexporta ambos, por lo que una
   sola dependencia basta en la mayoría de los proyectos.
3. **Herramientas e integraciones** — la CLI genera los registros ambientales que
   consumen el contrato y los tipos del núcleo, `@bemedev/app-valibot` valida las
   configs, `@bemedev/app-vitest` prueba los servicios y los bindings de React/Solid
   exponen el estado a los árboles de componentes.

---

## 4. Paso a paso, con código

### Paso 1 — el archivo de contrato

`auth.contract.ts` declara qué puede ocurrir — estados, transiciones, nombres de
eventos — además de los esquemas que guían cada tipo derivado:

```typescript
import { createContract } from '@bemedev/app-contract';
import { type } from '@bemedev/app-contract/typings';

export const authContract = createContract(
  {
    initial: 'idle',
    states: {
      idle: { on: { LOGIN: '/authenticated' } },
      authenticated: { initial: 'loading', states: { loading: {} } },
    },
  },
  {
    context: type({ count: 'number' }),
    pContext: type({ token: 'string' }),
    eventsMap: type({ LOGIN: 'undefined' }),
  },
);
```

El resultado es congelado: `{ config, types, descriptions, describe }`. Sin
implementaciones, sin runtime — seguro para compartir con una capa de API.

### Paso 2 — generación de código

La CLI analiza los archivos `*.contract.ts` con su AST `parseTree` y escribe
`app.contract.gen.ts`, que aumenta la interfaz `Register`:

```bash
npx @bemedev/app-cli generate --contract
```

A partir de aquí, el **nombre** `'auth'` resuelve toda la superficie de tipado en
todas partes — opciones, eventos, contexto, tags, rutas — sin una sola cadena de
imports entre tus archivos. Las máquinas funcionan igual: las llamadas
`createMachine('name', ...)` exportadas por defecto en los archivos `*.machine.ts` /
`*.fsm.ts` se escriben en `app.gen.ts` mediante `app-cli generate` (el modo por
defecto), y `app-cli watch` regenera al guardar.

### Paso 3 — las opciones

Las implementaciones se construyen **solo a partir del contrato**, así que pueden
vivir junto a tu capa de API, probarse de forma unitaria y sustituirse sin tocar la
config:

```typescript
import { createOptions } from '@bemedev/app-options';

const options = createOptions(authContract)(({ assign }) => ({
  actions: { login: assign('count', ({ context }) => context.count + 1) },
}));
```

Los plugins amplían la superficie de helpers dentro de la fábrica: `.use(swapPlugin)`
añade, por ejemplo, la utilidad `swap`.

### Paso 4 — la máquina

`createMachine` acepta el contrato directamente y le asocia las opciones:

```typescript
import { createMachine } from '@bemedev/app';

export const authMachine = createMachine(authContract).addOptions(() => options);
```

Como `types.sync` no estaba definido, se trata de una `AsyncMachine`. Con
`sync: true` obtienes una `SyncMachine` cuyo `send` es síncrono. La máquina sigue
siendo inerte — es un contenedor de config tipado con una superficie de opciones.

### Paso 5 — el intérprete

`interpret` da vida a la máquina:

```typescript
import { interpret } from '@bemedev/app';

const service = interpret(authMachine, { context: { count: 0 } });
service.start();
await service.send('LOGIN');
service.value; // → 'authenticated'
```

El servicio posee el contexto, procesa eventos, programa los temporizadores `after` y
las actividades, se suscribe a los actores, notifica a los suscriptores de
`subscribe(...)` y se libera limpiamente mediante `Symbol.asyncDispose`.

### Paso 6 — la aplicación

Los bindings de framework proyectan el servicio en el árbol de renderizado:

```tsx
import { useService } from '@bemedev/app-reactjs';

function LoginButton({ service }) {
  const hooks = useService(service);
  const value = hooks.state({ selector: s => s.value });
  const canLogin = hooks.can('LOGIN');
  return <button disabled={!canLogin}>Login ({value})</button>;
}
```

Solid refleja lo mismo con `createService` / `createState` / `createCan` /
`createIsInside`. Y el mismo servicio, sin cambios, alimenta la suite de pruebas:

```typescript
import { constructTests } from '@bemedev/app-vitest';
```

---

## 5. El ciclo de vida del intérprete

1. **`interpret(machine, { context })`** — crea el servicio con un contexto nuevo. La
   El status es `idle`; el state se puede leer, pero la máquina todavía no reacciona.
2. **`start()`** — entra en la ruta inicial: se ejecutan las acciones de entrada,
   arrancan los actores y actividades ligados al estado, se arman los temporizadores
   `after` y se evalúan las transiciones `always`.
3. **`send(event, payload?)`** — la única forma de desencadenar trabajo. Las guardas
   y acciones se ejecutan de forma síncrona (máquinas síncronas) o como una cadena de
   promesas (máquinas asíncronas).
4. **`stop()`** — cancela temporizadores y actividades, libera los actores. El estado
   sigue siendo legible; `start()` puede reactivar el servicio.
5. **`Symbol.asyncDispose`** — la forma estructurada de terminar un servicio dentro
   de bloques `using` / `await using`.

Durante todo ello, los suscriptores de `subscribe(...)` (y los bindings de
React/Solid) reciben cada cambio de estado, y una **comparación profunda** evita
re-renderizados inútiles.

---

## 6. Las reglas de diseño

Estas reglas se cumplen en todos los paquetes y explican la mayoría de las decisiones
de API:

1. **Las configs son datos puros.** Serializables, clonables, comparables — una
   config de máquina nunca importa efectos secundarios.
2. **Nombres, no referencias.** Las acciones, guardas, retrasos y actores son cadenas
   en la config, así que las implementaciones son intercambiables y la CLI puede
   extraer estáticamente cada nombre para generar tipos precisos.
3. **El contrato es la única fuente de verdad.** Cada clase de máquina e intérprete
   se parametriza solo con el contrato — ninguna clase declara su propio parámetro de
   tipo `Events`, `Tags` o de contexto.
4. **Lo síncrono es opcional.** Lo asíncrono es el runtime por defecto; `sync: true`
   cambia actores asíncronos y awaits por un procesamiento de eventos síncrono e
   instantáneo.
5. **Las descripciones son metadatos, no config.** Desde 4.0.0, `describe(...)`
   asocia prosa para humanos y agentes sin contaminar los datos puros — el enfoque de
   la familia en los agentes de IA como consumidores de primera clase de las
   definiciones de máquina.

---

## 7. A dónde ir después

- Máquinas en vivo, ejecutándose dentro del sitio de documentación:
  [`../tan-react`](../tan-react) — consulta la sección **roadmap** de la página de
  inicio para ver este pipeline representado como una máquina animada e interactiva.
- Referencia de conceptos: [`statechart.md`](./statechart.md)
- Referencia de términos: [`glossary.md`](./glossary.md)
- Preguntas: [`faq.md`](./faq.md)
