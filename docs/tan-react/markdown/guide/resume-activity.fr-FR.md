---
title: 'resumeActivity'
summary:
  "Réarme une activité mise en pause, en conservant le contexte qu'elle a accumulé."
group: action-helpers
order: 13
tags:
  - actions
  - activités
  - cycle de vie
---

## Ce qu'il fait

`resumeActivity(id)` redémarre l'intervalle d'une activité en pause. L'intervalle se
réarme avec le contexte courant, de sorte qu'un délai déclaré sous forme de fonction
est réévalué avant le tick suivant.

```ts
machine.provideOptions(({ resumeActivity }) => ({
  actions: { resumePoll: resumeActivity('/polling::POLL') },
}));
```

## L'identifiant

Une activité est identifiée par `<state>::<name>`, où `<name>` est la clé dans la
table `activities` de l'état :

```ts
polling: {
  activities: { POLL: 'refresh' },
  on: {
    PAUSE: { actions: 'pausePoll' },
    RESUME: { actions: 'resumePoll' },
  },
}
```

L'identifiant est `/polling::POLL` — le chemin de l'état, `::`, le nom de l'activité.

## Pause, reprise, arrêt

| Helper                                | Effet                                              |
| ------------------------------------- | -------------------------------------------------- |
| [pauseActivity](/docs/pause-activity) | Gèle l'intervalle et conserve son contexte         |
| `resumeActivity`                      | Réarme un intervalle mis en pause                  |
| [stopActivity](/docs/stop-activity)   | Libère l'intervalle pour la visite d'état en cours |

Reprendre une activité qui n'est pas en pause est sans effet : le runtime la
recherche par identifiant et la laisse telle quelle lorsqu'aucune correspondance
n'existe.

## Pour continuer

- [pauseActivity](/docs/pause-activity)
- [stopActivity](/docs/stop-activity)
- [Services](/docs/services) — les activités et le cycle de vie du service.
