---
title: 'stopTimer'
summary: 'Libère un minuteur nommé par son identifiant state::delay.'
group: action-helpers
order: 17
tags:
  - actions
  - minuteurs
  - cycle de vie
---

## Ce qu'il fait

`stopTimer(id)` libère un minuteur. C'est l'équivalent de
[`stopActivity`](/docs/stop-activity) pour les minuteurs.

```ts
machine.provideOptions(({ stopTimer }) => ({
  actions: { cancelDeadline: stopTimer('/loading::RESOLVE') },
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
    CANCEL: { actions: 'cancelDeadline' },
  },
}
```

L'identifiant est `/loading::RESOLVE` — le chemin de l'état, `::`, le nom du délai.

Quitter l'état libère automatiquement ses minuteurs. Utilisez `stopTimer` lorsque la
machine doit annuler un minuteur tout en restant dans le même état.

## Pause, reprise, arrêt

| Helper                            | Effet                               |
| --------------------------------- | ----------------------------------- |
| [pauseTimer](/docs/pause-timer)   | Gèle le minuteur jusqu'à sa reprise |
| [resumeTimer](/docs/resume-timer) | Réarme un minuteur en pause         |
| `stopTimer`                       | Libère le minuteur                  |

## Pour continuer

- [pauseTimer](/docs/pause-timer)
- [resumeTimer](/docs/resume-timer)
- [Temps : `after` et `always`](/docs/time) — le modèle des minuteurs.
