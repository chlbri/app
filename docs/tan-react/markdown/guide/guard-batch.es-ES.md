---
title: 'guardBatch'
summary: 'Combina varias guardas en una sola, con lógica y/o anidada.'
group: guard-helpers
order: 5
tags:
  - guardas
  - helper
  - composición
---

## Qué hace

`guardBatch(...guards)` combina guardas en una sola guarda. Las guardas pasadas como
argumentos se unen con **AND**; los objetos `{ and: [...] }` y `{ or: [...] }`
expresan las otras formas, y se anidan.

```ts
machine.provideOptions(({ guardBatch, isValue }) => ({
  guards: {
    canPublish: guardBatch(
      isValue('context.role', 'admin'),
      isValue('context.active', true),
    ),
  },
}));
```

`guardBatch` proviene del callback de opciones, como cualquier otra implementación.

## AND, OR y anidamiento

```ts
machine.provideOptions(({ guardBatch, isValue }) => ({
  guards: {
    // Implicit AND: all arguments must pass
    isAdminAndActive: guardBatch(
      isValue('context.role', 'admin'),
      isValue('context.active', true),
    ),

    // OR: any of the listed guards may pass
    isStaff: guardBatch({
      or: [isValue('context.role', 'admin'), isValue('context.role', 'editor')],
    }),

    // Nesting: (admin OR editor) AND active
    canEdit: guardBatch(
      { or: [isValue('context.role', 'admin'), isValue('context.role', 'editor')] },
      isValue('context.active', true),
    ),
  },
}));
```

También se aceptan funciones de predicado simples y entradas `undefined`. Una guarda
`undefined` se ignora, lo que permite componer guardas opcionales de forma segura.

## Las guardas son síncronas

Las guardas, incluidos los argumentos de `guardBatch`, se ejecutan de forma síncrona
y devuelven un booleano. Cuando una verificación necesite una llamada de red,
realízala en su lugar en un actor promesa — por ejemplo un actor `verify` cuyas
transiciones `then` y `catch` mueven el estado. Consulta [Acciones](/docs/actions)
para los actores promesa.

## Siguientes pasos

- [isValue](/docs/is-value) / [isNotValue](/docs/is-not-value)
- [isDefined](/docs/is-defined) / [isNotDefined](/docs/is-not-defined)
- [Guardas](/docs/guards) — el orden de los candidatos y la composición en la
  configuración.
