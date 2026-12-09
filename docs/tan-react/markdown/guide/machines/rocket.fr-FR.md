---
title: 'Lancement de fusée'
summary:
  'Une activité de compte à rebours décrémente le contexte, une préparation gardée et
  un allumage retardé font du temps une partie de la séquence de lancement.'
group: machines
order: 11
machine: rocket
tags:
  - activités
  - after
  - gardes
  - compte à rebours
---

## L’idée

Une séquence de lancement est un compte à rebours qui possède la machine. Le nombre
T-moins relève du contexte, mais le fait que le véhicule décompte est un état. La
séquence a un ordre clair : au sol, préparation, compte à rebours, décollage, orbite
— ou abandon.

La machine utilise deux outils temporels différents :

- une **activité** fait avancer le compte à rebours, en décrémentant le contexte
  toutes les 850 ms ;
- une **transition retardée** déclenche l’allumage après la durée du compte à
  rebours.

## Les états

| État        | Signification                           | Que peut-il se passer ensuite                     |
| ----------- | --------------------------------------- | ------------------------------------------------- |
| `grounded`  | Sur la rampe, inerte.                   | `PREFLIGHT` si prêt ; `RESET` reste au sol        |
| `preflight` | Liste de vérification en cours.         | `after READY` → `countdown` ; `LAUNCH` ; `ABORT`  |
| `countdown` | Séquence T-moins en cours.              | `after LAUNCH` → `launched` ; `ABORT` → `aborted` |
| `launched`  | Allumage ; le véhicule quitte la rampe. | `after SEPARATE` → `orbit` ; `SEPARATE` → `orbit` |
| `orbit`     | Séparation d’étage terminée.            | `after READY` → `grounded` ; `RESET` → `grounded` |
| `aborted`   | Lancement abandonné avant l’allumage.   | `RESET` → `grounded`                              |

## Les événements

| Événement   | Signification                                                   |
| ----------- | --------------------------------------------------------------- |
| `PREFLIGHT` | Démarrer la liste de vérification si le véhicule est prêt.      |
| `LAUNCH`    | Sauter le délai de préparation et démarrer le compte à rebours. |
| `ABORT`     | Abandonner avant l’allumage.                                    |
| `SEPARATE`  | Séparer l’étage manuellement.                                   |
| `RESET`     | Revenir à la rampe et réinitialiser le contexte.                |

## Flux : préparation

1. `grounded` reçoit `PREFLIGHT`.
2. La garde `readyToLaunch` exige `countdown <= 0` et `fuel >= 30`.
3. En cas de succès, `prepare` écrit un message et la machine entre dans `preflight`.
4. `preflight` arme `READY` (1,5 s). Lorsqu’il se déclenche, `arm` fixe `countdown` à
   10 et entre dans `countdown`.
5. `LAUNCH` peut aussi entrer immédiatement dans `countdown` et exécuter `arm` ;
   c’est un raccourci explicite pour la démonstration.

Si la garde échoue, `PREFLIGHT` n’est déclaré par aucun autre candidat, l’événement
est donc ignoré. Le véhicule ne quitte pas la rampe.

## Flux : compte à rebours

`countdown` déclare une activité :

```ts
countdown: {
  activities: { TICK: 'decrement' },
  after: { LAUNCH: { target: '/launched', actions: 'ignite' } },
  on: { ABORT: { target: '/aborted', actions: 'abort' } },
},
```

- L’activité exécute `decrement` toutes les 850 ms, en diminuant `context.countdown`.
- La transition retardée `LAUNCH` est armée pour `TICK * 11` (9,35 s), ce qui suffit
  pour dix tops plus un.
- `ignite` soustrait la consommation de carburant et entre dans `launched`.
- `ABORT` quitte l’état, ce qui annule l’activité et le `LAUNCH` en attente.

L’activité est l’outil approprié ici parce que le compte à rebours est un simple top
répété. Il n’a pas besoin de réévaluer une garde `always` à chaque passage.

## Flux : lancement et orbite

1. Lorsque `LAUNCH` se déclenche, `ignite` consomme 30 points de carburant et écrit
   un message.
2. `launched` arme `SEPARATE` (3,4 s). La page peut aussi envoyer `SEPARATE`
   manuellement.
3. `stage` écrit le message d’orbite et la machine entre dans `orbit`.
4. `orbit` porte les tags `done` et `flying` ; il revient automatiquement à
   `grounded` après 1,5 s via `after READY`. `RESET` est aussi disponible pour un
   retour immédiat.

Le retour automatique fait de la page une boucle : toute la séquence peut être
rejouée sans réinitialisation manuelle.

## Flux : abandon

`ABORT` est déclaré par `preflight` et `countdown`. Dans les deux cas, il cible
`aborted` et écrit un message. Quitter `countdown` annule l’activité et le minuteur
d’allumage. `RESET` revient à `grounded` et restaure `fuel: 100` et `countdown: 0`.

Après l’allumage, `ABORT` n’est plus déclaré. La table de transitions exprime la
politique : l’abandon n’est possible qu’avant le lancement.

## Mécanismes des statecharts

### Activités et transitions retardées

L’activité répète un top ; la transition retardée met fin à la phase. Ni l’une ni
l’autre n’est un minuteur de page. L’activité est pilotée par le délai `TICK` des
options, et le délai d’allumage est calculé à partir de la même base.

### Une garde sur l’événement d’entrée

`readyToLaunch` s’exécute avant que la machine entre dans `preflight`. Elle lit
`countdown` et `fuel` dans le contexte. Un véhicule dont le carburant est insuffisant
ne peut pas démarrer la séquence, et la règle est visible dans la config.

### Des délais composés à partir d’autres délais

La machine dérive `LAUNCH` et `SEPARATE` de `_legacy.delays.TICK` :

```ts
.provideOptions((_, { _legacy }) => ({
  delays: {
    LAUNCH: _legacy.delays.TICK * 11,
    SEPARATE: _legacy.delays.TICK * 4,
  },
}));
```

Cela garde la chronologie de la séquence au même endroit. Si le top change, les
délais dérivés suivent.

### Des tags pour toutes les phases

`ground`, `busy`, `countdown`, `flying` et `done` décrivent la phase sans énumérer
chaque état. La page peut colorer la console à partir des tags.

## Essayez sur la page interactive

- Appuyez sur `PREFLIGHT` et regardez le compteur T-moins décrémenter toutes les 850
  ms.
- Appuyez sur `ABORT` pendant le compte à rebours : l’activité s’arrête et le
  véhicule revient sur la rampe après `RESET`.
- Appuyez sur `LAUNCH` directement depuis `preflight` pour sauter le délai de la
  liste de vérification.
- Après l’orbite, attendez 1,5 s ou appuyez sur `RESET` pour relancer la séquence.

## Lisez le code

- [Page interactive](/machines/rocket)
- [Source de la machine](https://github.com/chlbri/app/blob/main/docs/tan-react/src/routes/machines/rocket/-machine.ts)
- Concepts associés : [Temps : `after` et `always`](/docs/time),
  [La boucle du minuteur](/docs/flow-time), [Gardes](/docs/guards)
