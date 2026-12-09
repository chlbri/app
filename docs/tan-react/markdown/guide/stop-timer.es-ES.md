---
title: 'stopTimer'
summary: 'Libera un temporizador con nombre mediante su identificador state::delay.'
group: action-helpers
order: 17
tags:
  - acciones
  - temporizadores
  - ciclo de vida
---

## Qué hace

`stopTimer(id)` libera un temporizador. Es la contraparte de
[`stopActivity`](/docs/stop-activity) para temporizadores.

```ts
machine.provideOptions(({ stopTimer }) => ({
  actions: { cancelDeadline: stopTimer('/loading::RESOLVE') },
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
    CANCEL: { actions: 'cancelDeadline' },
  },
}
```

El identificador es `/loading::RESOLVE`: la ruta del estado, `::`, el nombre del
retraso.

Salir del estado libera sus temporizadores automáticamente. Usa `stopTimer` cuando la
máquina debe cancelar un temporizador sin salir del mismo estado.

## Pausa, reanudación, parada

| Helper                            | Efecto                                       |
| --------------------------------- | -------------------------------------------- |
| [pauseTimer](/docs/pause-timer)   | Congela el temporizador hasta que se reanuda |
| [resumeTimer](/docs/resume-timer) | Rearma un temporizador en pausa              |
| `stopTimer`                       | Libera el temporizador                       |

## Siguientes pasos

- [pauseTimer](/docs/pause-timer)
- [resumeTimer](/docs/resume-timer)
- [Tiempo: `after` y `always`](/docs/time) — el modelo de temporizadores.
