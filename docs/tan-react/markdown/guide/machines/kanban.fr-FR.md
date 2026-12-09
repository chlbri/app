---
title: 'Ticket kanban'
summary:
  "Le tableau est la carte des transitions : une carte occupe chaque colonne dans
  l'ordre, et la revue est un passage obligé."
group: machines
order: 20
machine: kanban
tags:
  - flux de travail
  - branchement
  - gardes
  - transitions-racine
---

## L'idée

Un tableau kanban ressemble à un ensemble de colonnes, mais c'est en réalité une
carte de transitions. Une carte ne peut pas sauter du backlog à « terminé » ; elle
doit passer par « en cours » et « en revue ». Le blocage est une branche qui ne
revient qu'à « en cours ».

La machine modélise un ticket, pas le tableau entier. Cela suffit à faire respecter
le flux de travail.

## Les états

| État         | Signification                   | Ce qui peut suivre                           |
| ------------ | ------------------------------- | -------------------------------------------- |
| `backlog`    | Le ticket existe, non commencé. | `START` → `inProgress`                       |
| `inProgress` | Le travail est en cours.        | `BLOCK` → `blocked` ; `REVIEW` → `inReview`  |
| `blocked`    | En attente d'une dépendance.    | `UNBLOCK` → `inProgress`                     |
| `inReview`   | En attente d'approbation.       | `APPROVE` → `done` ; `REOPEN` → `inProgress` |
| `done`       | Colonne terminale.              | `REOPEN` → `inReview`                        |

## Les événements

| Événement | Signification                                         |
| --------- | ----------------------------------------------------- |
| `START`   | Tirer le ticket dans la colonne en cours.             |
| `BLOCK`   | Marquer le ticket comme bloqué.                       |
| `UNBLOCK` | Lever le blocage et revenir à la colonne en cours.    |
| `REVIEW`  | Demander une revue.                                   |
| `APPROVE` | Approuver le ticket et le déplacer vers « terminé ».  |
| `REOPEN`  | Renvoyer le ticket vers « en cours » ou « en revue ». |
| `RESET`   | Revenir au backlog depuis n'importe quel état.        |

## Flux : le chemin nominal

1. `backlog` reçoit `START` et entre dans `inProgress`.
2. `inProgress` reçoit `REVIEW` et entre dans `inReview`.
3. `inReview` reçoit `APPROVE` et entre dans `done`.

Il n'existe aucune transition `backlog → done`. Une carte ne peut pas contourner « en
cours » ni « en revue », car la configuration ne déclare pas ce raccourci.

## Flux : le blocage

- `inProgress` reçoit `BLOCK` et entre dans `blocked`.
- `blocked` ne déclare que `UNBLOCK`, qui revient à `inProgress`.
- `blocked` ne déclare ni `REVIEW` ni `APPROVE`. Un ticket bloqué ne peut pas passer
  en revue ; le blocage doit d'abord être levé.

C'est une règle structurelle, pas une convention d'interface.

## Flux : revue et réouverture

- `inReview` reçoit `APPROVE` → `done` ; `REOPEN` → `inProgress`.
- `done` reçoit `REOPEN` → `inReview`, pas `backlog`. Rouvrir un ticket terminé le
  renvoie en revue, ce qui préserve le travail effectué.
- `RESET` est déclaré à la racine et ramène à `backlog` depuis n'importe quel état,
  en effaçant le compteur de déplacements.

Les deux chemins de réouverture sont volontairement différents : un rejet en revue
renvoie vers « en cours », tandis qu'un ticket terminé renvoie vers la revue.

## Mécanismes de statechart

### Les colonnes comme états

Chaque colonne est un état ; chaque glisser-déposer autorisé est une transition.
L'interface du tableau peut être générée à partir des noms d'états, et la machine
applique la même carte au glisser-déposer et aux actions clavier.

### Le branchement

`inProgress` a deux branches sortantes : `BLOCK` et `REVIEW`. La branche est choisie
par l'événement, pas par un conditionnel à l'intérieur d'une action. Chaque branche a
son propre chemin de retour.

### La revue comme passage obligé

`APPROVE` n'est déclaré que dans `inReview`. L'état `done` est inatteignable depuis
`inProgress`, même si l'interface envoie `APPROVE` : l'événement n'y est pas déclaré,
il est donc ignoré.

### Une réinitialisation racine

`RESET` revient à `backlog` et efface le compteur de déplacements. C'est une
commodité de démonstration et un moyen propre de commencer un nouveau ticket sans
recréer le service.

## Essayez sur la page interactive

- Démarrez le ticket, bloquez-le, puis essayez de le mettre en revue : `REVIEW` n'est
  pas déclaré pendant le blocage.
- Débloquez, demandez une revue, puis approuvez pour atteindre « terminé ».
- Rouvrez un ticket terminé et vérifiez qu'il revient en revue, pas au backlog.
- Appuyez sur `RESET` depuis n'importe quelle colonne pour repartir de zéro.

## Lisez le code

- [Page interactive](/machines/kanban)
- [Source de la machine](https://github.com/chlbri/app/blob/main/docs/tan-react/src/routes/machines/kanban/-machine.ts)
- Concepts associés : [États](/docs/states),
  [Événements et transitions](/docs/transitions),
  [Hiérarchie et états imbriqués](/docs/hierarchy)
