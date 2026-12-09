---
title: 'pauseActivity'
summary:
  "Gèle une activité en cours d'exécution, en préservant le contexte qu'elle a
  produit."
group: action-helpers
order: 12
tags:
  - actions
  - activités
  - cycle de vie
---

## Ce qu'il fait

`pauseActivity(id)` met en pause l'intervalle d'une activité en cours d'exécution.
L'activité cesse de s'exécuter périodiquement, mais le contexte qu'elle a accumulé
est préservé, ce qui permet de la reprendre plus tard.

```ts
machine.provideOptions(({ pauseActivity }) => ({
  actions: { pausePoll: pauseActivity('/polling::POLL') },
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
  },
}
```

L'identifiant est `/polling::POLL` — le chemin de l'état, `::`, le nom de l'activité.
Le même identifiant est utilisé par [`resumeActivity`](/docs/resume-activity) et
[`stopActivity`](/docs/stop-activity).

## Pause, reprise, arrêt

| Helper           | Effet                                              |
| ---------------- | -------------------------------------------------- |
| `pauseActivity`  | Gèle l'intervalle et conserve son contexte         |
| `resumeActivity` | Réarme un intervalle mis en pause                  |
| `stopActivity`   | Libère l'intervalle pour la visite d'état en cours |

## Pour continuer

- [resumeActivity](/docs/resume-activity)
- [stopActivity](/docs/stop-activity)
- [Services](/docs/services) — les activités et le cycle de vie du service.
