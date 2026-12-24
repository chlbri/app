---
title: 'Porte de garage'
summary:
  "L'ouverture et la fermeture sont des états distincts ; une commande opposée en
  cours de trajet inverse la porte au lieu de basculer un booléen."
group: machines
order: 7
machine: garage-door
tags:
  - direction
  - inversion
  - after
  - tags
---

## L'idée

Une porte de garage connaît quatre situations physiques : fermée, en ouverture,
ouverte, en fermeture. Elle n'a ni booléen `isOpen` ni booléen `isMoving`. Elle se
trouve dans exactement un de ces quatre états, et les boutons n'ont pas le même sens
selon celui qui est actif.

Le cas intéressant est l'inversion : appuyer sur **fermer** pendant que la porte
s'ouvre doit la renvoyer vers le bas, sans ignorer l'appui et sans finir d'abord
l'ouverture.

## Les états

| État      | Signification                  | Ce qui peut suivre                                     |
| --------- | ------------------------------ | ------------------------------------------------------ |
| `closed`  | Porte complètement baissée.    | `OPEN` → `opening` ; `CLOSE` reste et écrit un message |
| `opening` | Moteur en marche vers le haut. | `after ARRIVE` → `opened` ; `CLOSE` inverse            |
| `opened`  | Porte complètement levée.      | `CLOSE` → `closing` ; `OPEN` reste                     |
| `closing` | Moteur en marche vers le bas.  | `after ARRIVE` → `closed` ; `OPEN` inverse             |

## Les événements

| Événement | Signification                                  |
| --------- | ---------------------------------------------- |
| `OPEN`    | Monter, ou inverser une porte en fermeture.    |
| `CLOSE`   | Descendre, ou inverser une porte en ouverture. |

## Flux : ouvrir et fermer

1. `closed` reçoit `OPEN`, entre dans `opening` et écrit un message.
2. `opening` arme `ARRIVE` (1,5 s).
3. Quand `ARRIVE` se déclenche, `arrivedOpen` incrémente `opens` et entre dans
   `opened`.
4. `opened` reçoit `CLOSE`, entre dans `closing` et arme `ARRIVE`.
5. Quand `ARRIVE` se déclenche, `arrivedClosed` entre dans `closed`.

La porte passe un temps réel dans les états de mouvement, si bien que la page peut
animer le trajet à partir de la valeur de la machine plutôt qu'à partir d'un minuteur
séparé.

## Flux : l'inversion

- `CLOSE` pendant `opening` cible `closing` et exécute `reverseDown`.
- `OPEN` pendant `closing` cible `opening` et exécute `reverseUp`.

Comme l'état cible change, l'ancien minuteur `ARRIVE` est annulé et le nouvel état
arme le sien. L'inversion est complète : direction, minuteur et message changent
ensemble.

## Flux : commandes idempotentes

La machine traite une commande allant dans le même sens comme un message, pas comme
une transition :

```ts
opening: {
  on: {
    OPEN: { actions: 'alreadyOpening' },
    CLOSE: { target: '/closing', actions: 'reverseDown' },
  },
},
```

`OPEN` pendant l'ouverture n'a pas de cible : la machine reste dans `opening` et met
seulement à jour le message. Le minuteur d'arrivée n'est pas redémarré. C'est le
comportement correct pour un utilisateur qui maintient le bouton ou double-clique.

## Mécanismes de statechart

### La direction est un état

`opening` et `closing` ne sont pas une chaîne `direction` dans le contexte. Ce sont
des états avec leurs propres minuteurs et leurs propres transitions d'inversion. La
page peut afficher une animation distincte pour chacun sans interpréter un signe.

### L'inversion est une transition

Une inversion n'est qu'une transition vers l'état de mouvement opposé. Le runtime
annule l'ancien minuteur et arme le nouveau automatiquement. Il n'y a ni
`clearTimeout` dans la page ni drapeau `wasOpening` à réinitialiser.

### Arrivée différée

`ARRIVE` est déclaré par les deux états de mouvement avec le même délai (1,5 s). Les
`actions` diffèrent : `arrivedOpen` incrémente le compteur `opens`, `arrivedClosed`
écrit seulement un message. La cible de la transition décide quelle action s'exécute.

### Les tags décrivent le mouvement

Les états de mouvement portent le tag `moving` et un tag de direction (`up`, `down`)
; les états au repos portent `idle`. Un composant peut afficher un indicateur de
mouvement sans énumérer les quatre états.

## Essayez sur la page interactive

- Ouvrez la porte et appuyez sur fermer avant son arrivée : la porte s'inverse en
  cours de trajet.
- Appuyez deux fois sur ouvrir : le second appui ne met à jour que le message ; le
  minuteur d'arrivée conserve son échéance d'origine.
- Observez le compteur `opens` : il n'augmente que lorsque la porte atteint
  réellement la position ouverte.

## Lisez le code

- [Page interactive](/machines/garage-door)
- [Source de la machine](https://github.com/chlbri/app/blob/main/packages/machines/src/machines/garage-door/garage-door.fsm.ts)
- Concepts associés : [États](/docs/states), [`after`](/docs/time),
  [Tags](/docs/tags)
