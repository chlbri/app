---
title: 'Etiquetas'
summary:
  'Etiquetas que describen el estado activo, cómo llegan a los callbacks y cómo
  usarlas sin convertirlas en estado oculto.'
group: concepts
order: 8
tags:
  - tags
  - metadata
---

## Etiquetas, no estados

Una etiqueta es una cadena asociada a un nodo de estado. Mientras el estado está
activo, sus etiquetas forman parte de la configuración activa.

```ts
loading: {
  tags: ['busy', 'network'],
  after: { TIMEOUT: '/error' },
},
success: {
  tags: ['done'],
},
```

Las etiquetas responden a una pregunta diferente de `value`:

- `value === 'loading'` pregunta **qué estado exacto** está activo.
- `tags.includes('busy')` pregunta **qué tipo de estado** está activo.

Un componente que debe mostrar un spinner para cada fase ocupada puede hacer la
segunda pregunta sin enumerar `loading`, `processing`, `pouring` y `spinning`.

## Dónde resultan útiles las etiquetas

### Proyección de la interfaz

Las etiquetas son un vocabulario estable para los estilos y el diseño:

```tsx
const busy = hooks.state({ selector: snapshot => snapshot.tags.includes('busy') });
```

La página no necesita conocer cada nombre de estado ocupado. Añada la etiqueta a un
nuevo estado y el spinner la sigue.

### Comportamiento transversal

Las acciones y las guardas reciben las etiquetas activas en sus callbacks. Esto hace
que las etiquetas resulten útiles para el registro, la analítica o una comprobación
genérica del tipo «¿es este un estado de mantenimiento?»:

```ts
actions: {
  announce: ({ tags }) => {
    if (tags.includes('maintenance')) console.info('Service mode');
  },
},
```

### Documentación

Las etiquetas describen el rol de un estado en el lenguaje del dominio: `stop` y `go`
para un semáforo, `door` para los estados de la lavadora que permiten interactuar con
la puerta y `counting` para las fases del pomodoro que consumen tiempo.

## Las etiquetas no son estado

Las etiquetas no crean configuraciones de máquina separadas. Dos estados pueden
compartir una etiqueta y seguir siendo distintos; un solo estado puede llevar varias
etiquetas.

Esto significa que las etiquetas son una **ayuda a la proyección**, no un segundo
sistema de estados. Si una etiqueta empieza a decidir transiciones, probablemente
debería ser un estado o una guarda de contexto. Use etiquetas para la presentación,
el registro y las consultas generales; use estados y guardas para las decisiones de
comportamiento.

## Etiquetas y jerarquía

Las etiquetas declaradas en un padre forman parte de la configuración activa mientras
el padre está activo, igual que sus transiciones. El
[personaje de juego](/docs/machines/character) etiqueta `alive` y `dead`; la
[máquina de café](/docs/machines/coffee) etiqueta `busy` y `maintenance` en el nivel
donde esos roles tienen sentido.

Esto permite que un componente pregunte:

```tsx
const inMaintenance = hooks.state({
  selector: snapshot =>
    snapshot.tags.includes('maintenance') || snapshot.tags.includes('failed'),
});
```

sin enumerar los estados de mantenimiento exactos.

## Una nota sobre la nomenclatura

Las etiquetas son cadenas, así que un mismo nombre puede significar cosas diferentes
en máquinas diferentes. Mantenga un vocabulario reducido por máquina y documéntelo en
su recorrido. La galería usa las etiquetas de forma coherente:

| Etiqueta      | Significado en la galería                           |
| ------------- | --------------------------------------------------- |
| `busy`        | Una fase con un temporizador o un resultado externo |
| `done`        | Un estado terminal exitoso                          |
| `failed`      | Un estado rechazado o de error                      |
| `maintenance` | Un estado que requiere la acción de un operador     |
| `timed`       | Un estado que posee una transición `after`          |
| `secure`      | Un estado en un flujo sensible a la seguridad       |

## A dónde ir a continuación

- [Estados](/docs/states) — el nodo que posee las etiquetas.
- [Enlaces de React](/docs/react) — selectores sobre `snapshot.tags`.
- [Semáforo](/docs/machines/traffic-light) — las etiquetas `stop` y `go`.
- [Pomodoro](/docs/machines/pomodoro) — las etiquetas `focus`, `break` y `counting`.
