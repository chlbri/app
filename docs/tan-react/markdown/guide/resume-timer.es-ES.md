---
title: 'resumeTimer'
summary: 'Rearma un temporizador en pausa mediante su identificador state::delay.'
group: action-helpers
order: 16
tags:
  - acciones
  - temporizadores
  - ciclo de vida
---

## Qué hace

`resumeTimer(id)` reinicia un temporizador en pausa. Es la contraparte de
[`resumeActivity`](/docs/resume-activity) para temporizadores.

```ts
machine.provideOptions(({ resumeTimer }) => ({
  actions: { restartDeadline: resumeTimer('/loading::RESOLVE') },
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
    RESUME: { actions: 'restartDeadline' },
  },
}
```

El identificador es `/loading::RESOLVE`: la ruta del estado, `::`, el nombre del
retraso.

## Pausa, reanudación, parada

| Helper                          | Efecto                                       |
| ------------------------------- | -------------------------------------------- |
| [pauseTimer](/docs/pause-timer) | Congela el temporizador hasta que se reanuda |
| `resumeTimer`                   | Rearma un temporizador en pausa              |
| [stopTimer](/docs/stop-timer)   | Libera el temporizador                       |

## Siguientes pasos

- [pauseTimer](/docs/pause-timer)
- [stopTimer](/docs/stop-timer)
- [Tiempo: `after` y `always`](/docs/time) — el modelo de temporizadores.
