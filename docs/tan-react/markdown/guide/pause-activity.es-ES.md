---
title: 'pauseActivity'
summary:
  'Congela una actividad en ejecución, preservando el contexto que ha producido.'
group: action-helpers
order: 12
tags:
  - acciones
  - actividades
  - ciclo de vida
---

## Qué hace

`pauseActivity(id)` pausa el intervalo de una actividad en ejecución. La actividad
deja de ejecutarse periódicamente, pero su contexto acumulado se conserva, de modo
que puede reanudarse más tarde.

```ts
machine.provideOptions(({ pauseActivity }) => ({
  actions: { pausePoll: pauseActivity('/polling::POLL') },
}));
```

## El identificador

Una actividad se identifica por `<state>::<name>`, donde `<name>` es la clave en el
mapa `activities` del estado:

```ts
polling: {
  activities: { POLL: 'refresh' },
  on: {
    PAUSE: { actions: 'pausePoll' },
  },
}
```

El identificador es `/polling::POLL`: la ruta del estado, `::`, el nombre de la
actividad. El mismo identificador lo usan [`resumeActivity`](/docs/resume-activity) y
[`stopActivity`](/docs/stop-activity).

## Pausa, reanudación, parada

| Helper           | Efecto                                            |
| ---------------- | ------------------------------------------------- |
| `pauseActivity`  | Congela el intervalo y conserva su contexto       |
| `resumeActivity` | Rearma un intervalo en pausa                      |
| `stopActivity`   | Libera el intervalo de la visita actual al estado |

## Siguientes pasos

- [resumeActivity](/docs/resume-activity)
- [stopActivity](/docs/stop-activity)
- [Services](/docs/services) — las actividades y el ciclo de vida del servicio.
