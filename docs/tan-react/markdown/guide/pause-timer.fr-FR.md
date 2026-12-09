---
title: 'pauseTimer'
summary: 'Met en pause un minuteur nommé par son identifiant state::delay.'
group: action-helpers
order: 15
tags:
  - actions
  - minuteurs
  - cycle de vie
---

## Ce qu'il fait

`pauseTimer(id)` met un minuteur en pause. C'est l'équivalent de
[`pauseActivity`](/docs/pause-activity) pour les minuteurs : le minuteur cesse de
compter jusqu'à ce qu'il soit repris ou arrêté.

```ts
machine.provideOptions(({ pauseTimer }) => ({
  actions: { holdDeadline: pauseTimer('/loading::RESOLVE') },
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
  },
}
```

L'identifiant est `/loading::RESOLVE` — le chemin de l'état, `::`, le nom du délai.

## Pause, reprise, arrêt

| Helper                            | Effet                               |
| --------------------------------- | ----------------------------------- |
| `pauseTimer`                      | Gèle le minuteur jusqu'à sa reprise |
| [resumeTimer](/docs/resume-timer) | Réarme un minuteur en pause         |
| [stopTimer](/docs/stop-timer)     | Libère le minuteur                  |

## Pour continuer

- [resumeTimer](/docs/resume-timer)
- [stopTimer](/docs/stop-timer)
- [Temps : `after` et `always`](/docs/time) — le modèle des minuteurs.
