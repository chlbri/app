---
title: 'resumeActivity'
summary:
  'Rearma una actividad que estaba en pausa, conservando su contexto acumulado.'
group: action-helpers
order: 13
tags:
  - acciones
  - actividades
  - ciclo de vida
---

## Qué hace

`resumeActivity(id)` reinicia el intervalo de una actividad en pausa. El intervalo se
rearma con el contexto actual, así que un retraso declarado como función se reevalúa
antes del siguiente tick.

```ts
machine.provideOptions(({ resumeActivity }) => ({
  actions: { resumePoll: resumeActivity('/polling::POLL') },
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
    RESUME: { actions: 'resumePoll' },
  },
}
```

El identificador es `/polling::POLL`: la ruta del estado, `::`, el nombre de la
actividad.

## Pausa, reanudación, parada

| Helper                                | Efecto                                            |
| ------------------------------------- | ------------------------------------------------- |
| [pauseActivity](/docs/pause-activity) | Congela el intervalo y conserva su contexto       |
| `resumeActivity`                      | Rearma un intervalo en pausa                      |
| [stopActivity](/docs/stop-activity)   | Libera el intervalo de la visita actual al estado |

Reanudar una actividad que no está en pausa es inofensivo: el runtime la busca por
identificador y la deja intacta cuando no existe ninguna coincidencia.

## Siguientes pasos

- [pauseActivity](/docs/pause-activity)
- [stopActivity](/docs/stop-activity)
- [Services](/docs/services) — las actividades y el ciclo de vida del servicio.
