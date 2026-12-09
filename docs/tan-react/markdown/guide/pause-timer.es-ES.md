---
title: 'pauseTimer'
summary: 'Pausa un temporizador con nombre mediante su identificador state::delay.'
group: action-helpers
order: 15
tags:
  - acciones
  - temporizadores
  - ciclo de vida
---

## Qué hace

`pauseTimer(id)` pausa un temporizador. Es la contraparte de
[`pauseActivity`](/docs/pause-activity) para temporizadores: el temporizador deja de
contar hasta que se reanuda o se detiene.

```ts
machine.provideOptions(({ pauseTimer }) => ({
  actions: { holdDeadline: pauseTimer('/loading::RESOLVE') },
}));
```

## El identificador

Los temporizadores armados por una transición `after` usan la misma convención de
identificador `<state>::<delay>` que las actividades:

```ts
loading: {
  after: {
    RESOLVE: { target: '/success' },
  },
  on: {
    PAUSE: { actions: 'holdDeadline' },
  },
}
```

El identificador es `/loading::RESOLVE`: la ruta del estado, `::`, el nombre del
retraso.

## Pausa, reanudación, parada

| Helper                            | Efecto                                       |
| --------------------------------- | -------------------------------------------- |
| `pauseTimer`                      | Congela el temporizador hasta que se reanuda |
| [resumeTimer](/docs/resume-timer) | Rearma un temporizador en pausa              |
| [stopTimer](/docs/stop-timer)     | Libera el temporizador                       |

## Siguientes pasos

- [resumeTimer](/docs/resume-timer)
- [stopTimer](/docs/stop-timer)
- [Tiempo: `after` y `always`](/docs/time) — el modelo de temporizadores.
