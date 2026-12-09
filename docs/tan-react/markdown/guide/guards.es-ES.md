---
title: 'Guardas'
summary:
  'Cómo se seleccionan las transiciones candidatas, por qué el orden de las guardas
  es flujo de control y cómo las guardas de payload mantienen la seguridad en la
  máquina.'
group: concepts
order: 4
tags:
  - guardas
  - validación
---

## Una pregunta, no una acción

Una guarda es un predicado con nombre que decide si una transición puede dispararse:

```ts
machine.provideOptions(() => ({
  guards: {
    canAfford: { SELECT: ({ context, payload }) => context.credit >= payload.price },
  },
}));
```

El callback de opciones proporciona las implementaciones de las guardas —
`provideOptions`, `addOptions` o `createOptions` —, no se importan del paquete. Los
helpers de guarda integrados que aparecen abajo se inyectan de la misma forma.

Las guardas son puras. Leen el contexto actual y el payload del evento, y devuelven
un booleano. No deben asignar contexto, enviar eventos ni realizar efectos
secundarios. Si una decisión necesita cambiar datos, es una acción, no una guarda.

## Gana el primer candidato que pasa

Cuando un evento tiene varios candidatos, se evalúan de arriba abajo:

```ts
PIN: [
  { guards: 'pinOk', target: '/menu', actions: 'acceptPin' },
  { guards: 'willLock', target: '/locked', actions: 'lockCard' },
  { target: '/authenticating', actions: 'rejectPin' },
];
```

- Un PIN correcto coincide con el primer candidato.
- Un tercer PIN incorrecto coincide con `willLock` antes que con el fallback.
- Cualquier otro PIN incorrecto pasa al candidato sin guarda.

El orden es la especificación. Mover `willLock` por debajo del fallback haría
inalcanzable el bloqueo, porque el fallback siempre ganaría primero. El
[recorrido del cajero automático](/docs/machines/atm#the-pin-candidates) sigue
exactamente esta lista.

## Los fallbacks hacen que los eventos sean totales

Un último candidato sin guarda siempre coincide. Así modela una máquina «el evento es
legal aquí, pero el resultado es un rechazo»:

```ts
WITHDRAW: [
  { guards: 'canWithdraw', target: '/dispensing', actions: 'stageWithdrawal' },
  { target: '/menu', actions: 'insufficient' },
];
```

Sin el fallback, un retiro inválido se ignoraría silenciosamente. Con él, la máquina
permanece en `menu` y actualiza el mensaje: la interfaz puede explicar qué pasó.

## Guardas de payload

El mapa de guardas puede estar indexado por evento, lo que restringe `payload`:

```ts
guards: {
  pinOk: { PIN: ({ payload }) => payload === 1984 },
  canWithdraw: {
    WITHDRAW: ({ context, payload }) => payload > 0 && payload <= context.balance,
  },
}
```

Es el mismo mecanismo de restricción que el de `assign`. Permite que una guarda
compare un payload tipado sin un cast.

## Componer guardas

Dos candidatos cubren la semántica de OR. Dentro de un mismo candidato, los objetos
`and` y `or` componen predicados:

```ts
on: {
  SUBMIT: {
    guards: { and: ['isAuthenticated', 'isValid'] },
    target: '/success',
  },
  RECOVER: {
    guards: { or: ['isAdmin', 'hasRetries'] },
    target: '/retry',
  },
}
```

Las guardas con nombre siguen siendo predicados simples. La composición la evalúa el
runtime, no se escribe a mano en un mega-predicado. Así cada guarda se mantiene
pequeña y reutilizable.

## Helpers de guarda

Cuatro helpers responden a las preguntas habituales del tipo «¿este valor de contexto
es el que espero?», y uno compone guardas. Los inyecta el callback de opciones, como
cualquier otra implementación:

| Helper                                 | Respuesta                                                                 |
| -------------------------------------- | ------------------------------------------------------------------------- |
| [`isValue`](/docs/is-value)            | ¿La ruta es igual a uno de los valores proporcionados?                    |
| [`isNotValue`](/docs/is-not-value)     | ¿La ruta no es igual a ninguno de los valores proporcionados?             |
| [`isDefined`](/docs/is-defined)        | ¿La ruta no es `undefined` ni `null`?                                     |
| [`isNotDefined`](/docs/is-not-defined) | ¿La ruta es `undefined` o `null`?                                         |
| [`guardBatch`](/docs/guard-batch)      | ¿Pasan todas las guardas proporcionadas, con lógica `and` / `or` anidada? |

```ts
machine.provideOptions(({ isDefined, isValue, guardBatch }) => ({
  guards: {
    hasToken: isDefined('pContext.token'),
    isAdmin: isValue('context.role', 'admin'),
    canPublish: guardBatch(isDefined('context.draft'), {
      or: [isValue('context.role', 'admin'), isValue('context.role', 'editor')],
    }),
  },
}));
```

Las rutas de los helpers de guarda son absolutas: `context.count`, `pContext.token`,
`events`, `events.type` o `events.payload`. Esto difiere de los helpers de acción
como `assign`, cuyas claves son relativas al objeto de contexto.

## Guardas frente a `can`

Estas dos preguntas parecen similares, pero responden a cosas distintas:

| Consulta           | Pregunta                                                    | ¿Evalúa las guardas? |
| ------------------ | ----------------------------------------------------------- | -------------------- |
| `hooks.can('PAY')` | ¿El estado activo declara `PAY`?                            | No                   |
| envío de `PAY`     | ¿Pasan todas las guardas del primer candidato que coincide? | Sí                   |

`can` es una pista estructural para la interfaz. Es útil para deshabilitar un botón
cuando el evento no está declarado en absoluto. No es una frontera de seguridad ni
una predicción de si la guarda pasará, porque la guarda puede depender de datos de
payload que la interfaz aún no ha proporcionado.

## Guardas y statecharts

Las guardas son lo que permite a una máquina expresar **comportamiento condicional
sin duplicar estados ni transiciones**. Un proceso de pago puede compartir un mismo
evento `NEXT` entre el carrito y el paso de envío mientras protege el caso del
carrito vacío. Una cerradura de puerta puede comparar un código sin almacenar un
booleano `isCodeCorrect`.

Si te encuentras escribiendo una guarda que solo comprueba una bandera establecida
por otra guarda, pregúntate si esa bandera debería ser un estado. Las guardas
deciden; los estados describen.

## Siguientes pasos

- [Acciones](/docs/actions) — qué se ejecuta cuando una guarda pasa.
- [Helpers de guarda](/docs/is-value) — una página de referencia por helper.
- [Tiempo: `after` y `always`](/docs/time) — transiciones retardadas y sin evento,
  con guardas.
- [Cajero automático](/docs/machines/atm) — candidatos de PIN ordenados y una guarda
  de retiro.
- [Cerradura de puerta](/docs/machines/door-lock) — guardas de payload y un
  presupuesto de intentos.
