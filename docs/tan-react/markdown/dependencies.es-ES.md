---
title: 'Paquetes y dependencias'
summary:
  'El inventario completo del workspace: los paquetes públicos, las bibliotecas
  internas de soporte, las aplicaciones y las fixtures de prueba, además de cada
  dependencia externa peer o de producción y el papel que desempeña.'
kind: guide
level: advanced
tags:
  - referencia
  - arquitectura
  - dependencias
date: '2025-11-30'
author: chlbri
order: 5
---

# Paquetes y dependencias

Este artículo es el inventario del monorepo. Responde a dos preguntas:

1. ¿Qué paquetes viven dentro del repositorio y cuáles forman parte de la superficie
   pública `@bemedev/app*`?
2. ¿En qué bibliotecas externas se apoyan esos paquetes en tiempo de ejecución y por
   qué?

La fuente de verdad siempre son los archivos `package.json` más el catálogo de pnpm
en [`pnpm-workspace.yaml`](../../../pnpm-workspace.yaml). Esta página explica cómo se
organizan esas declaraciones, para que una dependencia añadida o eliminada más
adelante pueda ubicarse en la categoría correcta.

---

## 1. El workspace de un vistazo

El workspace contiene cuatro tipos de proyectos:

|              Tipo              | Cantidad |                                    Propósito                                     |
| :----------------------------: | :------: | :------------------------------------------------------------------------------: |
|       Paquetes públicos        |    10    |                      La familia publicada `@bemedev/app*`.                       |
|        Soporte interno         |    2     |     Paquetes incluidos en un paquete público, nunca importados directamente.     |
|       Productos internos       |    4     | La aplicación de grafo, las demos de React y Solid, y el sitio de documentación. |
| Paquetes de fixtures de prueba |    7     |  Workspaces aislados que ejercitan los paquetes públicos de extremo a extremo.   |

### Los diez paquetes públicos

|            Paquete             |            Ruta            |                                     Rol                                     |
| :----------------------------: | :------------------------: | :-------------------------------------------------------------------------: |
|         `@bemedev/app`         |       `packages/app`       |   Runtime principal: máquinas, intérpretes, actores, acciones y emisores.   |
|    `@bemedev/app-contract`     |    `packages/contract`     | Configuración de máquina más la superficie de tipado derivada, sin runtime. |
|     `@bemedev/app-options`     |     `packages/options`     |         `createOptions(contract)` y los helpers de implementación.          |
|     `@bemedev/app-plugins`     |  `packages/plugins/core`   |     Runtime de plugins y las utilidades integradas (`createUtilities`).     |
| `@bemedev/app-bemedev-plugins` | `packages/plugins/bemedev` |              Plugins opcionales, actualmente el helper `swap`.              |
|       `@bemedev/app-cli`       |       `packages/cli`       | CLI y parser AST que genera los tipos ambientales de máquina y de contrato. |
|     `@bemedev/app-reactjs`     |     `packages/reactjs`     |     Hooks de React: `useService`, `useState`, `useCan`, `useIsInside`.      |
|     `@bemedev/app-solidjs`     |     `packages/solidjs`     |            Primitivas de Solid que replican los hooks de React.             |
|     `@bemedev/app-valibot`     |     `packages/valibot`     |         Esquemas de Valibot que validan configuraciones de máquina.         |
|     `@bemedev/app-vitest`      |     `packages/vitest`      |     Secuencias de prueba declarativas construidas con `constructTests`.     |

Las capas de dependencias entre ellos se describen en
[`how-it-works.md`](./how-it-works.md).

---

## 2. Paquetes internos

«Interno» aquí significa **que no forma parte de la API pública que un consumidor
instala directamente**. Algunos se incluyen en un paquete público, otros son
aplicaciones y otros son fixtures de prueba.

### 2.1 Bibliotecas de soporte incluidas

|           Paquete            |           Ruta           |                                                                                   Por qué es interno                                                                                    |
| :--------------------------: | :----------------------: | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------: |
|     `@bemedev/interval3`     |   `packages/interval3`   |                   Primitivas de intervalo y timeout cancelables. Aparece en `bundleDependencies` de `@bemedev/app` y se reexporta a través de `@bemedev/app/bemedev`.                   |
| `@bemedev/app-utils-bemedev` | `packages/utils/bemedev` | Kit interno de tipos y utilidades (`toArray`, `partialCall`, `trueO`, `expandFn`, …). Se incluye en `@bemedev/app-contract` y se reexporta a través de `@bemedev/app-contract/bemedev`. |

Ambos paquetes se construyen y versionan en el workspace, pero los consumidores
suelen acceder a sus API a través del paquete público que los incluye:

```typescript
// shared helpers, through the contract package
import { expandFn, toArray } from '@bemedev/app-contract/bemedev';
// interval3 primitives, through the core package
import { createInterval3 } from '@bemedev/app/bemedev';
```

`@bemedev/interval3` también mantiene un README independiente y un mapa de
exportaciones público, por lo que puede usarse por sí solo. Como `@bemedev/app` lo
incluye, un consumidor suele acceder al ciclo de vida de los timers a través del
paquete núcleo.

### 2.2 Aplicaciones y documentación

Estos proyectos consumen los paquetes públicos pero nunca se publican:

|     Proyecto     |     Nombre del paquete      |                        Stack                         |                                      Rol                                       |
| :--------------: | :-------------------------: | :--------------------------------------------------: | :----------------------------------------------------------------------------: |
| `apps/graph-app` |         `graph-app`         |          React, TanStack Start, React Flow           |     Editor interactivo de topología y grafos construido sobre React Flow.      |
|  `apps/reactjs`  | `@bemedev/app-reactjs-demo` |     React, TanStack Start, Faker, virtual lists      |   Demo completa en React de los hooks y del comportamiento de las máquinas.    |
|  `apps/solidjs`  | `@bemedev/app-solidjs-demo` |         Solid, TanStack Solid Start, Valibot         | Demo completa en Solid de las primitivas y del comportamiento de las máquinas. |
| `docs/tan-react` |     `@bemedev/app-docs`     | React, TanStack Start, Tailwind, Content Collections |        El sitio de documentación que compila esta carpeta `markdown/`.         |

Las demos y el sitio de documentación son consumidores de integración: ejercitan los
mismos puntos de entrada públicos que una aplicación externa, lo que los hace útiles
como smoke tests para cambios de empaquetado y de dependencias peer.

### 2.3 Paquetes de fixtures de prueba

Los workspaces `packages/__tests__/*` son proyectos de fixtures aislados. No forman
parte de la familia publicada, aunque la mayoría no define `"private": true`; usan
nombres genéricos y la versión `0.0.1`.

|            Fixture             |                                                    Enfoque                                                     |
| :----------------------------: | :------------------------------------------------------------------------------------------------------------: |
|   `packages/__tests__/async`   |         Intérpretes asíncronos: hijos, composición, filtro/borrado, opciones heredadas, suscriptores.          |
|   `packages/__tests__/sync`    | Intérpretes síncronos: los mismos escenarios más mapas de asignación y comportamiento exclusivo del modo sync. |
| `packages/__tests__/contract`  |          Creación de contratos, generación de `app.contract.gen.ts` y pruebas de contrato de la CLI.           |
|  `packages/__tests__/options`  |                      `createOptions`, composición de plugins, modos sync/async y timers.                       |
| `packages/__tests__/utilities` |               `createUtilities`, mapas de utilidades y aserciones de tipos a nivel de opciones.                |
|  `packages/__tests__/helpers`  |                 Comportamiento de los helpers compartidos y pruebas de tipos (`*.test-d.ts`).                  |
|  `packages/__tests__/valibot`  |                              Validación de configuración con esquemas de Valibot.                              |

Cada fixture declara su propia etapa `app-cli generate` en `pretest`, por lo que
estos workspaces también verifican los tipos ambientales generados en un proyecto
realista.

### 2.4 Dirección de las dependencias

```mermaid
flowchart TD
  subgraph public [Public packages]
    APP["@bemedev/app"]
    CONTRACT["@bemedev/app-contract"]
    OPTIONS["@bemedev/app-options"]
    PLUGINS["@bemedev/app-plugins"]
    BPLUGINS["@bemedev/app-bemedev-plugins"]
    CLI["@bemedev/app-cli"]
    REACT["@bemedev/app-reactjs"]
    SOLID["@bemedev/app-solidjs"]
    VALIBOT["@bemedev/app-valibot"]
    VITEST["@bemedev/app-vitest"]
  end

  subgraph support [Bundled support]
    INTERVAL["@bemedev/interval3"]
    UTILS["@bemedev/app-utils-bemedev"]
  end

  subgraph products [Internal products]
    GRAPH["apps/graph-app"]
    REACTDEMO["apps/reactjs"]
    SOLIDDEMO["apps/solidjs"]
    DOCS["docs/tan-react"]
  end

  subgraph fixtures [Test fixtures]
    FIXTURES["packages/__tests__/*"]
  end

  APP --> OPTIONS
  APP --> CONTRACT
  APP --> INTERVAL
  OPTIONS --> PLUGINS
  OPTIONS --> CONTRACT
  PLUGINS --> CONTRACT
  BPLUGINS --> PLUGINS
  CONTRACT --> UTILS
  CLI --> APP
  CLI --> CONTRACT
  REACT --> APP
  SOLID --> APP
  VALIBOT --> CONTRACT
  VITEST --> APP
  GRAPH --> APP
  GRAPH --> REACT
  REACTDEMO --> APP
  REACTDEMO --> REACT
  SOLIDDEMO --> APP
  SOLIDDEMO --> SOLID
  DOCS --> APP
  DOCS --> REACT
  FIXTURES --> APP
  FIXTURES --> CLI
  FIXTURES --> VALIBOT
  FIXTURES --> VITEST
```

---

## 3. Dependencias externas de los paquetes publicados

Los paquetes públicos distinguen dos tipos de dependencias:

- **`dependencies` (prod)** — se instalan de forma transitiva con el paquete; el
  código las necesita en tiempo de ejecución.
- **`peerDependencies` (peer)** — las proporciona el proyecto anfitrión. Los peers
  expresan compatibilidad y evitan copias duplicadas de un runtime que el anfitrión
  ya posee (React, Solid, Vitest, Valibot) o de un kit compartido de tipos y runtime.

En la tabla siguiente, los nombres de paquetes se abrevian: `app` es `@bemedev/app`,
`contract` es `@bemedev/app-contract`, etc. Los rangos provienen del catálogo de
pnpm.

|      Biblioteca externa      | Rango del catálogo |                                         Declarada como                                          |                                                         Rol                                                         |
| :--------------------------: | :----------------: | :---------------------------------------------------------------------------------------------: | :-----------------------------------------------------------------------------------------------------------------: |
|  `@bemedev/better-promise`   |      `^0.1.1`      |                                prod en `options`; peer en `app`                                 |      Helpers de promesas como `withTimeout` y `anyPromises`, usados por options y por el intérprete asíncrono.      |
|    `@bemedev/better-set`     |      `^0.2.1`      |                                    prod en `cli`, `valibot`                                     |                   Helper de Set usado por los reducers AST y por la validación de configuración.                    |
| `@bemedev/boolean-recursive` |      `^0.0.3`      |                                prod en `options`; peer en `app`                                 |                   Evaluación booleana recursiva para las comprobaciones de opciones sync y async.                   |
|     `@bemedev/decompose`     |      `^2.3.0`      |   prod en `plugins`, `cli`; peer en `app`, `options`, `bemedev-plugins`, `reactjs`, `solidjs`   |      Descomposición y recomposición de rutas de estado usadas en el manejo de configuración y en los bindings.      |
|   `@bemedev/function-swap`   |      `^0.2.5`      |                                    prod en `bemedev-plugins`                                    |                              Remapeo de argumentos detrás del plugin opcional `swap`.                               |
|   `@bemedev/hook-wrapper`    |      `^1.2.0`      |                                        prod en `reactjs`                                        |                          Adaptación de hooks y render-props usada por `wrap` y `Wrapper`.                           |
|       `@bemedev/pipe`        |      `^1.6.1`      |                                          prod en `cli`                                          |                             Composición de pipelines usada por los reducers de la CLI.                              |
|    `@bemedev/react-sync`     |      `^0.1.1`      |                                        prod en `reactjs`                                        |                           Puente `useSync` entre las suscripciones del servicio y React.                            |
|     `@bemedev/scheduler`     |      `^1.2.1`      |                                          prod en `app`                                          |                                    Scheduler creado por el intérprete asíncrono.                                    |
|       `@bemedev/sleep`       |      `^0.2.2`      |                             prod en `app`, `cli`; peer en `vitest`                              |            Helper de pausa reexportado por `app/bemedev` y usado por la CLI y las secuencias de prueba.             |
|      `@bemedev/typings`      |      `^1.5.0`      | prod en `contract`; peer en `app`, `options`, `plugins`, `bemedev-plugins`, `valibot`, `vitest` |             Kit de tipos para objetos primitivos e inferencia exportado a través de `contract/typings`.             |
|           `cmd-ts`           |     `^0.15.0`      |                                          prod en `cli`                                          |                                    Parser y ejecutor de comandos y subcomandos.                                     |
|      `fast-deep-equal`       |      `^3.1.3`      |                                          prod en `app`                                          | Igualdad profunda usada para evitar notificaciones duplicadas a suscriptores y actualizaciones de estado repetidas. |
|         `fast-glob`          |      `^3.3.3`      |                                          prod en `cli`                                          |                                  Escanea archivos fuente de contratos y máquinas.                                   |
|         `node-watch`         |      `^0.7.4`      |                                          prod en `cli`                                          |                                  Observador de archivos detrás de `app-cli watch`.                                  |
|          `ts-morph`          |     `^28.0.0`      |                                          prod en `cli`                                          |                                 Análisis AST de TypeScript y generación de código.                                  |
|           `react`            |     `^19.3.1`      |                                        peer en `reactjs`                                        |                                         El runtime de React del anfitrión.                                          |
|          `solid-js`          |     `^1.9.19`      |                                        peer en `solidjs`                                        |                                         El runtime de Solid del anfitrión.                                          |
|          `valibot`           |      `^1.5.0`      |                                        peer en `valibot`                                        |                                         Runtime de validación de esquemas.                                          |
|           `vitest`           |      `5.1.2`       |                                        peer en `vitest`                                         |                                    Runner de pruebas usado por `constructTests`.                                    |

Dos paquetes del workspace son dependencias de paquetes públicos sin aparecer en esta
tabla porque son **internos**: `@bemedev/app-options` es una dependencia de
producción de `@bemedev/app`, y `@bemedev/app-plugins` es una dependencia de
producción de `@bemedev/app-options` y de `@bemedev/app-bemedev-plugins`. Ya forman
parte de la familia publicada.

### Por qué algunas bibliotecas son peers

`@bemedev/decompose`, `@bemedev/boolean-recursive`, `@bemedev/better-promise` y
`@bemedev/typings` son peers de `@bemedev/app` porque el núcleo y sus hermanos deben
compartir una única copia de esos helpers a nivel de tipos y de runtime.

Los runtimes de frameworks (`react`, `solid-js`), la validación (`valibot`) y el
runner de pruebas (`vitest`) son peers por la misma razón: la aplicación anfitriona
los posee, y una segunda copia anidada rompería los contextos, los hooks o el
descubrimiento de pruebas.

---

## 4. Dependencias externas de los productos internos

Las aplicaciones y el sitio de documentación usan un stack web que **nunca llega a un
consumidor que instala la biblioteca**. Estas dependencias se listan aquí para
mantener completo el inventario del workspace.

### 4.1 Enrutamiento, renderizado y bindings de frameworks

|        Biblioteca externa         | Rango del catálogo |             Usada por             |                              Rol                               |
| :-------------------------------: | :----------------: | :-------------------------------: | :------------------------------------------------------------: |
|     `@tanstack/react-router`      |      `latest`      | app de grafo, demo de React, docs |   Enrutamiento basado en archivos para los proyectos React.    |
|      `@tanstack/react-start`      |      `latest`      | app de grafo, demo de React, docs |        Renderizado en servidor y funciones de servidor.        |
|    `@tanstack/react-devtools`     |      `latest`      | app de grafo, demo de React, docs |         Panel de desarrollo para el stack de TanStack.         |
| `@tanstack/react-router-devtools` |      `latest`      | app de grafo, demo de React, docs |                 Inspector del árbol de rutas.                  |
|     `@tanstack/solid-router`      |     `1.170.43`     |           demo de Solid           |          Enrutamiento basado en archivos para Solid.           |
|      `@tanstack/solid-start`      |     `1.170.0`      |           demo de Solid           |              Renderizado en servidor para Solid.               |
|              `react`              |     `^19.3.1`      | app de grafo, demo de React, docs |                       Runtime de React.                        |
|            `react-dom`            |     `^19.3.1`      | app de grafo, demo de React, docs |                     Renderer de React DOM.                     |
|            `solid-js`             |     `^1.9.19`      |           demo de Solid           |                       Runtime de Solid.                        |
|            `reactflow`            |     `11.11.4`      |           app de grafo            | Renderizado en canvas de los grafos de máquinas y sus aristas. |
|         `react-virtuoso`          |     `^4.18.24`     |           demo de React           |                     Listas virtualizadas.                      |
|          `react-window`           |      `^2.5.4`      |           demo de React           |         Renderizado de listas con ventanas virtuales.          |
|         `@faker-js/faker`         |     `^10.6.0`      |           demo de React           |       Datos simulados para los escenarios de las demos.        |
|    `@solid-primitives/storage`    |      `^5.0.1`      |           demo de Solid           |            Primitiva de almacenamiento persistente.            |
|          `lucide-react`           |     `^1.84.0`      | app de grafo, demo de React, docs |                 Conjunto de iconos para React.                 |
|          `lucide-solid`           |     `^1.84.0`      |           demo de Solid           |                 Conjunto de iconos para Solid.                 |

### 4.2 Estilos y composición de clases

|     Biblioteca externa     | Rango del catálogo |             Usada por             |                                          Rol                                          |
| :------------------------: | :----------------: | :-------------------------------: | :-----------------------------------------------------------------------------------: |
|       `tailwindcss`        |      `^4.3.5`      |       todas las apps y docs       |                                  CSS utility-first.                                   |
|    `@tailwindcss/vite`     |      `^4.3.5`      |       todas las apps y docs       |                          Integración de Tailwind para Vite.                           |
|      `tailwind-merge`      |      `^3.7.1`      |       todas las apps y docs       |                       Resuelve clases de Tailwind en conflicto.                       |
|           `clsx`           |      `^2.1.1`      |       todas las apps y docs       |                     Composición condicional de nombres de clase.                      |
|            `cn`            |      `^0.5.2`      | app de grafo, demo de React, docs | Fusión compilada de nombres de clase, sustituto directo de `clsx` + `tailwind-merge`. |
| `class-variance-authority` |      `^0.7.1`      | app de grafo, demo de React, docs |              Definiciones de clases de componentes basadas en variantes.              |

### 4.3 Runtimes de servidor y de build

| Biblioteca externa |             Rango del catálogo              |       Usada por       |                                 Rol                                 |
| :----------------: | :-----------------------------------------: | :-------------------: | :-----------------------------------------------------------------: |
|      `nitro`       |               `3.0.261103-rc`               | todas las apps y docs |          Build y runtime de servidor para TanStack Start.           |
|      `vinxi`       |                  `0.5.11`                   |     demo de Solid     |           Bundler y runner de servidor para Solid Start.            |
|       `vite`       | `npm:@voidzero-dev/vite-plus-core@8.3.8001` |     demo de Solid     | Núcleo de Vite Plus, declarado aquí como dependencia de producción. |

Dos bibliotecas externas se comparten con los paquetes publicados en lugar de ser
específicas de las apps: `@bemedev/decompose` también es una dependencia de
producción de la demo de Solid, y `@bemedev/hook-wrapper` también es una dependencia
de producción de la demo de React y del sitio de documentación. Las apps también
declaran `@bemedev/typings` como peer, coincidiendo con el kit de tipos que usan los
paquetes públicos.

---

## 5. Qué instala realmente un consumidor

|                Objetivo                 |                     Instalación                      |                                        Notas                                         |
| :-------------------------------------: | :--------------------------------------------------: | :----------------------------------------------------------------------------------: |
|            Ejecutar máquinas            |                    `@bemedev/app`                    | Reexporta options y plugins; la mayoría de los proyectos solo necesita este paquete. |
|    Compartir un contrato con una API    |               `@bemedev/app-contract`                |         Combínalo con `@bemedev/app` allí donde se interpretan las máquinas.         |
|   Construir las opciones por separado   |                `@bemedev/app-options`                |                     Aporta `@bemedev/app-plugins` y el contrato.                     |
|            Bindings de React            |  `@bemedev/app` + `@bemedev/app-reactjs` + `react`   |                                 `react` es un peer.                                  |
|            Bindings de Solid            | `@bemedev/app` + `@bemedev/app-solidjs` + `solid-js` |                                `solid-js` es un peer.                                |
|        Generar tipos ambientales        |                  `@bemedev/app-cli`                  |   Instálalo como dependencia de desarrollo; declara `app` y `contract` como peers.   |
|         Validar configuraciones         |          `@bemedev/app-valibot` + `valibot`          |                                `valibot` es un peer.                                 |
|             Probar máquinas             |           `@bemedev/app-vitest` + `vitest`           |                                 `vitest` es un peer.                                 |
|       Adoptar plugins opcionales        |            `@bemedev/app-bemedev-plugins`            |                Añade helpers como `swap` sobre el runtime de plugins.                |
|    Primitivas de timers por separado    |                 `@bemedev/interval3`                 |                       Opcional: `@bemedev/app` ya lo incluye.                        |
| Kit de helpers compartidos por separado |             `@bemedev/app-utils-bemedev`             |               Opcional: `@bemedev/app-contract/bemedev` ya lo expone.                |

---

## 6. Cómo se gestionan las versiones

- **Un solo catálogo, muchos manifiestos.** Cada rango externo vive en el bloque
  `catalog:` de `pnpm-workspace.yaml`. Los paquetes lo referencian con `"catalog:"`,
  así que una sola edición mueve todo el workspace.
- **Enlaces de workspace.** Los paquetes internos usan `"workspace:^"`. pnpm lo
  reemplaza por el rango semver correspondiente cuando se publica un paquete.
- **Internos incluidos.** `@bemedev/app` lista `@bemedev/interval3` en
  `bundleDependencies`, y `@bemedev/app-contract` lista `@bemedev/app-utils-bemedev`.
  Sus archivos viajan dentro del tarball público, por lo que un consumidor no
  necesita instalar el paquete de soporte explícitamente.
- **Flexibilidad de peers.** El bloque `overrides` en `pnpm-workspace.yaml` (con el
  selector `:peer`) acepta cualquier versión de `vite` y `vitest`, lo que mantiene el
  workspace testeable contra la cadena de herramientas actual.
- **Salvaguarda de frescura.** `minimumReleaseAge` retrasa la mayoría de las
  versiones nuevas cinco minutos, mientras que los scopes `@bemedev/*`, Vite Plus,
  Oxlint, Oxfmt y Vitest quedan excluidos para que la familia pueda avanzar de
  inmediato.

Cuando añadas una dependencia externa:

1. Añade o actualiza su rango en el bloque `catalog:`.
2. Referénciala como `"catalog:"` en el manifiesto del paquete.
3. Decide si es una dependencia de runtime o un peer proporcionado por el anfitrión.
4. Actualiza la tabla correspondiente de este artículo.

---

## 7. A dónde ir después

- Arquitectura y capas de paquetes: [`how-it-works.md`](./how-it-works.md)
- Términos como `peer dependency`, `plugin` y `bundle`:
  [`glossary.md`](./glossary.md)
- Preguntas sobre instalación y dependencias peer: [`faq.md`](./faq.md)
- Referencias de API por paquete: los README enlazados desde el
  [índice de la documentación](./README.md)
