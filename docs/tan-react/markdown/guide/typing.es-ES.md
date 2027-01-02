---
title: 'Tipado y contratos'
summary:
  'Esquemas de tipos, mapas de eventos, opciones inferidas, registro ambiental y el
  pipeline opcional de contratos/CLI.'
group: concepts
order: 9
tags:
  - typescript
  - contracts
---

## Los tipos forman parte de la máquina

`createMachine` recibe un segundo argumento que describe los datos que rodean la
configuración:

```ts
import { createMachine } from '@bemedev/app';
import { type } from '@bemedev/app-contract/typings';

export const machine = createMachine(config, {
  context: type({ count: 'number', message: 'string' }),
  eventsMap: type({ START: 'never', SELECT: { name: 'string', price: 'number' } }),
});
```

Ese argumento no es una anotación cosmética. Es la fuente de la que la máquina
deriva:

- el tipo de contexto que usan las acciones y las guardas;
- el tipo de contexto usado por acciones y guardas;
- el tipo de payload de cada evento;
- los nombres de evento y rutas de estado legales;
- los tipos del mapa de actores, incluidos los payloads de los actores promesa;
- los tags disponibles para los selectores.

Nada se declara dos veces. Añadir una clave a `context` cambia de inmediato todos los
callbacks que la leen.

## El vocabulario de los esquemas

El helper `type` proviene de `@bemedev/app-contract/typings` (reexportado desde
`@bemedev/typings`). Las formas comunes:

| Forma                 | Significado                             |
| --------------------- | --------------------------------------- |
| `'string'`            | Una cadena primitiva                    |
| `'number'`            | Un número primitivo                     |
| `'boolean'`           | Un booleano primitivo                   |
| `'never'`             | Sin payload                             |
| `'undefined'`         | Un payload indefinido                   |
| `{ key: 'string' }`   | Un objeto estricto                      |
| `array('string')`     | Un array de cadenas                     |
| `record('number')`    | Un mapa de números con claves de cadena |
| `partial({ … })`      | Un objeto cuyas claves son opcionales   |
| `union(...)`          | Una unión de esquemas                   |
| `litterals('a', 'b')` | Una unión de literales                  |

Los esquemas se componen. Un payload puede contener arrays, objetos anidados y
uniones; el tipo `payload` resultante en una guarda o acción se deriva
automáticamente.

## Los eventos se tipan en el punto de llamada

```ts
service.send('START'); // ok
service.send({ type: 'SELECT', payload: { name: 'Cola', price: 1.5 } }); // ok

// @ts-expect-error — SELECT requires a payload
service.send('SELECT');

// @ts-expect-error — price must be a number
service.send({ type: 'SELECT', payload: { name: 'Cola', price: '1.5' } });
```

El compilador detecta tanto el payload ausente como el tipo de campo incorrecto. Esta
es la razón principal para definir `eventsMap` incluso cuando el propio runtime no
necesita el esquema.

## Las opciones se comprueban contra la configuración

El callback `provideOptions` está tipado por la configuración de la máquina. Un
nombre de guarda o acción que no aparece en la configuración se rechaza, y un nombre
de la configuración sin implementación se muestra como un error de tipo.

```ts
machine.provideOptions(({ assign }) => ({
  actions: {
    // The key is checked against every action name used in the config.
    increment: assign('count', ({ context }) => context.count + 1),
  },
  guards: { canStart: ({ context }) => context.count < 3 },
}));
```

Lo mismo se aplica a los retrasos. Este es el significado práctico de «el contrato es
la única fuente de verdad»: no hay una segunda lista de nombres que mantener.

## `send` síncrono y actores promesa

No hay variante de runtime que elegir: `send` siempre es síncrono y devuelve `void`.

```ts
const service = interpret(machine, { context });
service.send('START'); // returns void; value y context se actualizan de inmediato
```

El trabajo asíncrono se tipa a través del mapa de actores. Un actor promesa declara
los payloads resueltos (`then`) y rechazados (`catch`):

```ts
const machine = createMachine(config, {
  context: type({ user: 'string', error: 'string' }),
  eventsMap: type({ LOAD: 'never' }),
  actorsMap: type({ promises: { load: { then: 'string', catch: 'string' } } }),
});
```

Los eventos `load::then` y `load::catch` están entonces disponibles en los mapas de
acciones (por ejemplo `assign('user', { 'load::then': ({ payload }) => payload })`)
con payloads estrechados. Consulta [Acciones](/docs/actions) para el ciclo de vida.

## Contratos y CLI

El runtime principal acepta la configuración y el esquema directamente, como en cada
página de la galería. Para un proyecto más grande, la capa de contratos hace que la
misma definición se pueda compartir con capas que no deben importar el runtime:

```ts
import { createContract } from '@bemedev/app-contract';

export const authContract = createContract(config, {
  context: type({ count: 'number' }),
  eventsMap: type({ LOGIN: 'undefined' }),
});
```

La CLI puede entonces analizar los archivos `*.contract.ts` y generar registros
ambientales:

```bash
app-cli generate --contract   # writes app.contract.gen.ts
app-cli generate              # writes app.gen.ts for machine files
app-cli watch                 # regenerates on save
```

Los archivos generados amplían la interfaz `Register`, de modo que un nombre como
`'auth'` se resuelve en todas partes con toda su superficie de tipado —opciones,
eventos, contexto, tags y rutas— sin una cadena de imports entre archivos. El
contrato en sí sigue libre de implementaciones y se puede compartir de forma segura
con una capa de API.

Esto es opcional. Las máquinas pequeñas de esta guía usan la forma directa porque
tiene menos elementos que gestionar; el pipeline de contratos está ahí cuando un
código base necesita registro generado y compartición de tipos entre paquetes.

## Leer errores de tipo

La mayoría de los errores de tipo de esta biblioteca son uno de cuatro casos:

1. **Un desajuste de payload de evento.** El esquema `eventsMap` y la llamada a
   `send` no concuerdan. Corrige el esquema o la llamada, no la máquina.
2. **Una clave de contexto ausente.** `interpret` requiere cada clave declarada por
   `context`.
3. **Un nombre de acción, guarda o retraso desconocido.** La configuración referencia
   un nombre que `provideOptions` no implementa, o al revés.
4. **Un desajuste de payload de actor promesa.** El payload en `actorsMap.promises`
   no concuerda con un manejador `then`/`catch` o con el tipo resuelto de la fuente.

En la mayoría de los casos, el mensaje del compilador apunta al nombre en la
configuración. Empieza comprobando el esquema; la implementación suele seguir.

## Siguientes pasos

- [Services](/docs/services) — los tipos del runtime en acción.
- [Bindings de React](/docs/react) — selectores y hooks tipados.
- [Instalación](/docs/installation) — los paquetes detrás de cada import.
