---
title: 'Thermostat'
summary:
  'Demande et réalité sont deux valeurs distinctes : une cible dans le contexte, des
  états explicites de chauffage et de refroidissement, et une stabilisation différée.'
group: machines
order: 6
machine: thermostat
tags:
  - contexte
  - gardes
  - actions-entrée
  - after
---

## L'idée

Un thermostat possède deux températures faciles à confondre :

- **`target`** — ce que le visiteur a demandé ;
- **`current`** — la température réelle de la pièce.

Toute la conception tient dans leur séparation. La machine ne les compare qu'à
l'arrivée d'une demande ou à la fin d'une stabilisation différée. Le chauffage et le
refroidissement sont des états explicites, et non une chaîne `mode` que chaque
transition doit interpréter.

## Les états

| État      | Signification                                                  | Ce qui peut se produire ensuite                         |
| --------- | -------------------------------------------------------------- | ------------------------------------------------------- |
| `off`     | Éteint.                                                        | `POWER` → `idle`                                        |
| `idle`    | Sous tension, à température confortable, sans conditionnement. | `HEAT` ; `COOL` ; `WARMER` ; `COOLER` ; `FAN` ; `POWER` |
| `heating` | Le chauffage fait monter la température de la pièce.           | `after REACHED` → `idle` ; `WARMER` ; `COOLER`          |
| `cooling` | Le refroidissement fait baisser la température de la pièce.    | `after REACHED` → `idle` ; `WARMER` ; `COOLER`          |
| `fan`     | Circulation d'air sans conditionnement.                        | `after SPIN` → `idle` ; `POWER` ; `WARMER`              |

## Les événements

| Événement | Signification                                                |
| --------- | ------------------------------------------------------------ |
| `POWER`   | Activer ou désactiver le thermostat.                         |
| `HEAT`    | Demander du chauffage si la cible est au-dessus de la pièce. |
| `COOL`    | Demander du refroidissement si la cible est sous la pièce.   |
| `WARMER`  | Augmenter la cible de 0,5 °C (plafonnée à 28).               |
| `COOLER`  | Baisser la cible de 0,5 °C (plancher à 16).                  |
| `FAN`     | Faire tourner le ventilateur pendant deux secondes.          |

## Flux : chauffage

1. Dans `idle`, `HEAT` est évalué.
2. `needsHeat` passe lorsque `target > current`. La machine entre dans `heating`.
3. L'entrée dans `heating` exécute l'action d'entrée `markHeat`, qui définit `mode` à
   `'heating'` à des fins d'affichage.
4. `heating` arme `REACHED` (3 s). Ce délai tient lieu du temps nécessaire à la pièce
   pour atteindre la cible.
5. Lorsque `REACHED` se déclenche, `settle` fixe `current` à `target`, incrémente
   `cycles` et revient à `idle`.

Si `needsHeat` échoue, le candidat de repli exécute `alreadyWarm` et reste dans
`idle`. Le thermostat n'entre pas dans un état de chauffage simplement parce que le
bouton a été pressé.

## Flux : refroidissement

`COOL` fonctionne comme le chauffage :

- `needsCool` passe lorsque `target < current` ;
- la machine entre dans `cooling`, exécute `markCool` et arme `REACHED` ;
- `settle` fixe `current` à `target` et revient à `idle`.

Le repli `alreadyCool` couvre le cas où la pièce est déjà à la température demandée
ou en dessous.

## Flux : ajustement de la cible

`WARMER` et `COOLER` sont disponibles dans `idle`, `heating`, `cooling` et `fan` (le
ventilateur ne déclare que `WARMER`). Ils ajustent `target` sans quitter l'état :

```ts
warmer: assign('target', ({ context }) => Math.min(28, context.target + 0.5)),
cooler: assign('target', ({ context }) => Math.max(16, context.target - 0.5)),
```

Un ajustement pendant le chauffage n'annule pas le minuteur `REACHED`. La pièce se
stabilisera sur la nouvelle cible lorsque le minuteur se déclenchera, car `settle`
lit le contexte courant.

## Flux : le ventilateur

`FAN` entre dans `fan`, exécute `markFan` et arme `SPIN` (2 s). `fanDone` écrit un
message et revient à `idle`. Le ventilateur est un état temporisé comme le chauffage
ou le refroidissement, et non une bascule booléenne.

## Flux : l'alimentation

- `POWER` depuis `idle`, `heating`, `cooling` ou `fan` entre dans `off`.
- `POWER` depuis `off` entre dans `idle` et exécute `markIdle`, ce qui restaure le
  libellé du mode.
- Les valeurs du contexte (`current`, `target`, `cycles`) survivent à la coupure.
  Éteindre le thermostat ne réinitialise pas la cible.

## Mécanismes de statechart

### Demande et réalité

`target` et `current` relèvent tous deux du contexte, mais n'ont pas la même
signification. Les gardes les comparent ; les actions déplacent l'un, l'autre, ou les
deux. La machine ne dérive jamais l'un de l'autre avant la stabilisation différée.

### Les actions d'entrée étiquettent le mode

`markHeat`, `markCool`, `markFan` et `markIdle` affectent `context.mode`. C'est une
commodité d'affichage : l'état porte déjà la vérité, mais la chaîne de mode est plus
simple à afficher dans un panneau d'état. Elle reste synchronisée parce qu'elle est
écrite à l'entrée, et non par la page.

### Les gardes empêchent les cycles inutiles

`HEAT` et `COOL` disposent de replis qui restent dans `idle`. La machine ne peut pas
entrer dans `heating` lorsque la cible est déjà inférieure à la température de la
pièce. C'est une règle structurelle, pas un bouton désactivé.

### Les délais stabilisent la pièce

`REACHED` est la seule sortie de `heating` ou `cooling`, hormis la mise hors tension
et les ajustements de cible. `settle` lit la dernière cible ; un ajustement en cours
de cycle est donc respecté.

## Essayez sur la page interactive

- Montez la cible au-dessus de la température de la pièce et appuyez sur `HEAT` :
  l'état de chauffage dure 3 s.
- Appuyez de nouveau sur `HEAT` pendant le chauffage : l'événement n'est pas déclaré
  par `heating`, il est donc ignoré.
- Ajustez la cible pendant le chauffage et observez la stabilisation utiliser la
  nouvelle valeur.
- Appuyez sur `COOL` lorsque la cible est déjà au-dessus de la température de la
  pièce : le message explique qu'aucun refroidissement n'est nécessaire.

## Lisez le code

- [Page interactive](/machines/thermostat)
- [Source de la machine](https://github.com/chlbri/app/blob/main/packages/machines/src/machines/thermostat/thermostat.fsm.ts)
- Concepts associés : [Contexte et assign](/docs/context), [Actions](/docs/actions),
  [`after`](/docs/time)
