---
title: 'stopActivity'
summary: "Libère une activité pour la visite d'état courante."
group: action-helpers
order: 14
tags:
  - actions
  - activités
  - cycle de vie
---

## Ce qu'il fait

`stopActivity(id)` libère l'intervalle d'une activité en cours d'exécution.
Contrairement à une pause, l'intervalle est terminé pour la visite d'état courante ;
il n'est pas repris par [`resumeActivity`](/docs/resume-activity).

```ts
machine.provideOptions(({ stopActivity }) => ({
  actions: { stopPoll: stopActivity('/polling::POLL') },
}));
```

## L'identifiant

Une activité est identifiée par `<state>::<name>`, où `<name>` est la clé dans la
table `activities` de l'état :

```ts
polling: {
  activities: { POLL: 'refresh' },
  on: {
    STOP: { actions: 'stopPoll' },
  },
}
```

L'identifiant est `/polling::POLL` — le chemin de l'état, `::`, le nom de l'activité.

## Pause, reprise, arrêt

| Helper                                  | Effet                                              |
| --------------------------------------- | -------------------------------------------------- |
| [pauseActivity](/docs/pause-activity)   | Gèle l'intervalle et conserve son contexte         |
| [resumeActivity](/docs/resume-activity) | Réarme un intervalle mis en pause                  |
| `stopActivity`                          | Libère l'intervalle pour la visite d'état en cours |

Quitter l'état libère automatiquement ses activités. Utilisez `stopActivity` lorsque
la machine doit terminer une activité tout en restant dans le même état.

## Pour continuer

- [pauseActivity](/docs/pause-activity)
- [resumeActivity](/docs/resume-activity)
- [Services](/docs/services) — les activités et le cycle de vie du service.
