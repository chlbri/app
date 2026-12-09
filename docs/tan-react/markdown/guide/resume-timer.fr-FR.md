---
title: 'resumeTimer'
summary: 'Réarme un minuteur en pause par son identifiant state::delay.'
group: action-helpers
order: 16
tags:
  - actions
  - minuteurs
  - cycle de vie
---

## Ce qu'il fait

`resumeTimer(id)` redémarre un minuteur en pause. C'est l'équivalent de
[`resumeActivity`](/docs/resume-activity) pour les minuteurs.

```ts
machine.provideOptions(({ resumeTimer }) => ({
  actions: { restartDeadline: resumeTimer('/loading::RESOLVE') },
}));
```

## L'identifiant

Les minuteurs armés par une transition `after` suivent la même convention
d'identifiant `<state>::<delay>` que les activités :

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

L'identifiant est `/loading::RESOLVE` — le chemin de l'état, `::`, le nom du délai.

## Pause, reprise, arrêt

| Helper                          | Effet                               |
| ------------------------------- | ----------------------------------- |
| [pauseTimer](/docs/pause-timer) | Gèle le minuteur jusqu'à sa reprise |
| `resumeTimer`                   | Réarme un minuteur en pause         |
| [stopTimer](/docs/stop-timer)   | Libère le minuteur                  |

## Pour continuer

- [pauseTimer](/docs/pause-timer)
- [stopTimer](/docs/stop-timer)
- [Temps : `after` et `always`](/docs/time) — le modèle des minuteurs.
