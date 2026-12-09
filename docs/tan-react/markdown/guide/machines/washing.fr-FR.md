---
title: 'Lave-linge'
summary:
  'Un programme est une séquence linéaire, et la garde de porte transforme une
  précondition booléenne en règle structurelle.'
group: machines
order: 17
machine: washing
tags:
  - séquence
  - gardes
  - after
---

## L'idée

Un cycle de lavage est un programme : laver, rincer, essorer. Le tambour ne peut pas
rincer avant d'avoir lavé, et il ne peut pas démarrer avec la porte ouverte. La
première règle est exprimée par les états ; la seconde par une garde sur la seule
transition qui entre dans la séquence.

La porte elle-même est un booléen du contexte, car elle ne conditionne que le
démarrage. Elle ne crée pas un comportement de lavage distinct ; elle n'a donc pas
besoin d'être un état.

## Les états

| État       | Signification                | Ce qui peut se produire ensuite                                     |
| ---------- | ---------------------------- | ------------------------------------------------------------------- |
| `idle`     | Prêt, à l'arrêt.             | `START` si la porte est fermée ; `TOGGLE_DOOR`                      |
| `washing`  | La phase de lavage (2 s).    | `after WASH` → `rinsing` ; `STOP` → `idle`                          |
| `rinsing`  | La phase de rinçage (1,5 s). | `after RINSE` → `spinning` ; `STOP` → `idle`                        |
| `spinning` | La phase d'essorage (1,8 s). | `after SPIN` → `done` ; `STOP` → `idle`                             |
| `done`     | Cycle terminé.               | `START` de nouveau si la porte est fermée ; `TOGGLE_DOOR` ; `RESET` |

## Les événements

| Événement     | Signification                                                        |
| ------------- | -------------------------------------------------------------------- |
| `START`       | Démarrer un programme de lavage si la porte est fermée.              |
| `STOP`        | Interrompre la phase en cours et revenir au repos.                   |
| `TOGGLE_DOOR` | Ouvrir ou fermer la porte (uniquement au repos ou une fois terminé). |
| `RESET`       | Effacer le programme et revenir au repos.                            |

## Flux : démarrer un cycle

1. `idle` reçoit `START`.
2. Le premier candidat exige `doorClosed` (`!context.doorOpen`).
3. En cas de succès, `start` définit le programme, force la porte à se fermer et
   entre dans `washing`.
4. `washing` arme `WASH` (2 s).
5. `after WASH` exécute `rinse` et entre dans `rinsing` ; `after RINSE` exécute
   `spin` et entre dans `spinning` ; `after SPIN` exécute `finish`, incrémente
   `cycles` et entre dans `done`.

La séquence est linéaire. Il n'existe aucune transition de `washing` vers `spinning`,
car la configuration n'en déclare aucune.

## Flux : démarrer avec la porte ouverte

Les candidats de `START` sont :

```ts
START: [
  { guards: 'doorClosed', target: '/washing', actions: 'start' },
  { actions: 'doorBlocked' },
];
```

Si la garde échoue, le repli reste dans `idle` et écrit un message. La machine
n'entre pas dans `washing` pour découvrir ensuite la porte ; la précondition est
vérifiée avant le changement d'état.

## Flux : l'arrêt

`STOP` est déclaré par `washing`, `rinsing` et `spinning`, et cible toujours `idle`.
Quitter la phase annule son minuteur en attente. Le tambour ne termine pas la phase
en cours en arrière-plan.

## Flux : la porte et la réinitialisation

- `TOGGLE_DOOR` n'est déclaré que dans `idle` et `done`. Pendant que le tambour
  tourne, l'événement n'est pas déclaré ; la porte ne peut donc pas être ouverte en
  cours de cycle.
- `TOGGLE_DOOR` inverse `doorOpen` et écrit un message fondé sur la valeur
  précédente.
- `RESET` est déclaré dans `done` ; il revient à `idle` et efface le programme ainsi
  que l'indicateur de porte.

## Mécanismes de statechart

### Une séquence linéaire

Les trois phases sont sœurs dans une chaîne, chacune possédant une transition
retardée vers la suivante. La chaîne est visible dans la configuration et impossible
à parcourir dans le désordre.

### Une garde sur l'événement d'entrée

`doorClosed` est un prédicat pur sur le contexte. Il transforme une précondition
matérielle en règle de transition. La page peut aussi désactiver le bouton de
démarrage, mais c'est la garde qui fait autorité.

### Un booléen qui ne crée pas d'états

`doorOpen` relève du contexte, car la distinction ouvert/fermé ne conditionne que
`START` et `TOGGLE_DOOR`. Modéliser idle/ouvert, idle/fermé, washing/ouvert,
washing/fermé, etc. multiplierait le graphe sans ajouter de comportement.

### Des étiquettes pour les phases

`idle`, `door`, `busy`, `washing`, `rinsing`, `spinning` et `done` permettent à la
page de styliser le tambour et la porte sans énumérer chaque état dans chaque
sélecteur.

## Essayez sur la page interactive

- Ouvrez la porte et appuyez sur `START` : la machine refuse et affiche le message.
- Fermez la porte, démarrez un cycle et observez lavage → rinçage → essorage →
  terminé.
- Appuyez sur `STOP` en cours de cycle : le tambour revient au repos et le minuteur
  en attente est annulé.
- Essayez d'ouvrir la porte pendant que le tambour tourne : `TOGGLE_DOOR` n'est pas
  déclaré, l'événement est donc ignoré.

## Lisez le code

- [Page interactive](/machines/washing)
- [Source de la machine](https://github.com/chlbri/app/blob/main/docs/tan-react/src/routes/machines/washing/-machine.ts)
- Concepts associés : [Gardes](/docs/guards), [`after`](/docs/time),
  [États](/docs/states)
