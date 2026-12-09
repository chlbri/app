---
title: 'stopActivity'
summary: 'Libera una actividad de la visita actual al estado.'
group: action-helpers
order: 14
tags:
  - acciones
  - actividades
  - ciclo de vida
---

## Qué hace

`stopActivity(id)` libera el intervalo de una actividad en ejecución. A diferencia de
una pausa, el intervalo se termina para la visita actual al estado; no lo reanuda
[`resumeActivity`](/docs/resume-activity).

```ts
machine.provideOptions(({ stopActivity }) => ({
  actions: { stopPoll: stopActivity('/polling::POLL') },
}));
```

## El identificador

Una actividad se identifica por `<state>::<name>`, donde `<name>` es la clave en el
mapa `activities` del estado:

```ts
polling: {
  activities: { POLL: 'refresh' },
  on: {
    STOP: { actions: 'stopPoll' },
  },
}
```

El identificador es `/polling::POLL`: la ruta del estado, `::`, el nombre de la
actividad.

## Pausa, reanudación, parada

| Helper                                  | Efecto                                            |
| --------------------------------------- | ------------------------------------------------- |
| [pauseActivity](/docs/pause-activity)   | Congela el intervalo y conserva su contexto       |
| [resumeActivity](/docs/resume-activity) | Rearma un intervalo en pausa                      |
| `stopActivity`                          | Libera el intervalo de la visita actual al estado |

Salir del estado libera sus actividades automáticamente. Usa `stopActivity` cuando la
máquina debe terminar una actividad sin salir del mismo estado.

## Siguientes pasos

- [pauseActivity](/docs/pause-activity)
- [resumeActivity](/docs/resume-activity)
- [Services](/docs/services) — las actividades y el ciclo de vida del servicio.
