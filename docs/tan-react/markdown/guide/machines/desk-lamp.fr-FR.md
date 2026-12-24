---
title: 'Lampe de bureau'
summary:
  "Un interrupteur, cinq états de luminosité : le cycle est la carte des transitions,
  et la luminosité n'est jamais un indicateur séparé."
group: machines
order: 19
machine: desk-lamp
tags:
  - cycle
  - étiquettes
  - états
---

## L'idée

Une lampe de bureau avec un interrupteur à plusieurs positions est le plus petit
cycle d'états possible :

```text
off → low → medium → high → max → off
```

La luminosité n'est pas un nombre que la page définit. Elle **est** l'état. Un seul
événement `TOGGLE` fait avancer le cycle, et `OFF` est une échappatoire directe
depuis chaque position allumée.

## Les états

| État     | Signification              | Ce qui peut se produire ensuite     |
| -------- | -------------------------- | ----------------------------------- |
| `off`    | Éteinte.                   | `TOGGLE` → `low`                    |
| `low`    | Luminosité la plus faible. | `TOGGLE` → `medium` ; `OFF` → `off` |
| `medium` | Luminosité moyenne.        | `TOGGLE` → `high` ; `OFF` → `off`   |
| `high`   | Luminosité élevée.         | `TOGGLE` → `max` ; `OFF` → `off`    |
| `max`    | Luminosité maximale.       | `TOGGLE` → `off` ; `OFF` → `off`    |

## Les événements

| Événement | Signification                                               |
| --------- | ----------------------------------------------------------- |
| `TOGGLE`  | Faire avancer l'interrupteur à la position suivante.        |
| `OFF`     | Éteindre la lampe depuis n'importe quelle position allumée. |

## Flux : le cycle

1. `off` reçoit `TOGGLE` et entre dans `low` ; `toLow` définit `level: 1`, incrémente
   `switches` et écrit un message.
2. Chaque `TOGGLE` suivant entre dans l'état suivant avec sa propre action.
3. `max` reçoit `TOGGLE` et revient à `off`, fermant le cycle.

Le cycle est la carte des transitions. Aucune variable d'index ne décide de l'état
suivant ; la cible est écrite sur chaque transition.

## Flux : extinction directe

Chaque état allumé déclare `OFF` → `off`. L'action `toOff` définit `level: 0`,
incrémente `switches` et écrit un message. C'est un raccourci, pas un mode séparé :
l'état après `OFF` est le même état `off` que celui atteint en basculant depuis
`max`.

## Mécanismes de statechart

### Un cycle d'états

Cinq états atomiques, un événement et une carte de cibles circulaire. C'est l'exemple
le plus pur de « l'état est la valeur » dans la galerie.

### Le contexte comme miroir

`level` et `switches` relèvent du contexte. Ils reflètent l'état pour l'affichage et
comptent le total des basculements, mais aucune garde ne les consulte. La machine se
comporterait à l'identique s'ils étaient supprimés. C'est une distinction utile : le
contexte peut aider à la projection sans devenir une seconde source de vérité.

### Des étiquettes pour le rendu

`dark`, `lit` et `bright` décrivent le niveau d'illumination. Un composant peut
atténuer ou faire briller la lampe selon l'étiquette, sans faire correspondre chaque
nom d'état.

## Essayez sur la page interactive

- Appuyez cinq fois sur `TOGGLE` et observez le cycle revenir à l'état éteint.
- Appuyez sur `OFF` depuis `medium` et confirmez qu'il s'agit d'un saut direct, et
  non d'une transition progressive.
- Observez `switches` compter chaque transition, y compris l'extinction directe.

## Lisez le code

- [Page interactive](/machines/desk-lamp)
- [Source de la machine](https://github.com/chlbri/app/blob/main/packages/machines/src/machines/desk-lamp/desk-lamp.fsm.ts)
- Concepts associés : [États](/docs/states), [Étiquettes](/docs/tags),
  [Événements et transitions](/docs/transitions)
