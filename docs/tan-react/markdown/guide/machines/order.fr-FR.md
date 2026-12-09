---
title: 'Traitement des commandes'
summary:
  'La progression est une chaîne d’états : chaque étape d’entrepôt n’existe qu’après
  la précédente, et le temps peut aussi la faire avancer.'
group: machines
order: 13
machine: order
tags:
  - pipeline
  - after
  - contexte
---

## L’idée

Le traitement d’une commande est un pipeline, et un pipeline est une chaîne d’états.
Un colis ne peut pas être expédié avant d’être emballé, ni emballé avant d’être
préparé. La machine fait de chaque étape un état avec exactement deux façons
d’avancer : un `ADVANCE` manuel et une transition retardée automatique.

Il n’y a pas de `progress: number` qui puisse contredire la chaîne d’emballage.
L’état est la progression.

## Les états

| État        | Signification                                     | Que peut-il se passer ensuite                      |
| ----------- | ------------------------------------------------- | -------------------------------------------------- |
| `placed`    | La commande existe ; en attente d’un préparateur. | `after PICK` → `picking` ; `ADVANCE` → `picking`   |
| `picking`   | Un préparateur collecte l’article.                | `after PACK` → `packed` ; `ADVANCE` ; `BACK`       |
| `packed`    | L’article est emballé et étiqueté.                | `after SHIP` → `shipped` ; `ADVANCE` ; `BACK`      |
| `shipped`   | Remis au transporteur.                            | `after DELIVER` → `delivered` ; `ADVANCE` ; `BACK` |
| `delivered` | État terminal.                                    | `RETURN` → `placed`                                |

## Les événements

| Événement | Signification                                      |
| --------- | -------------------------------------------------- |
| `ADVANCE` | Passer immédiatement à l’étape suivante.           |
| `BACK`    | Revenir d’une étape pour un contrôle qualité.      |
| `RETURN`  | Démarrer une nouvelle commande après la livraison. |
| `RESET`   | Revenir à `placed` depuis n’importe quel état.     |

## Flux : le pipeline automatique

1. `placed` arme `PICK` (1,2 s). Lorsqu’il se déclenche, `pick` incrémente `moves` et
   entre dans `picking`.
2. `picking` arme `PACK` (1,7 s) → `packed`.
3. `packed` arme `SHIP` (2 s) → `shipped`.
4. `shipped` arme `DELIVER` (2,4 s) → `delivered`.

Si personne n’appuie sur quoi que ce soit, la commande traverse tout de même
l’entrepôt. Les minuteurs appartiennent aux états, et chacun est annulé lorsque son
état est quitté.

## Flux : progression manuelle

`ADVANCE` cible le même état suivant que la transition retardée et exécute la même
action. C’est un raccourci de démonstration, pas un second chemin aux sémantiques
différentes. Comme la cible est identique, l’ancien minuteur est annulé et l’état
suivant arme le sien.

`BACK` est déclaré depuis `picking`, `packed` et `shipped`, et recule d’exactement
une étape. `placed` et `delivered` ne le déclarent pas ; la chaîne a un début et une
fin clairs.

## Flux : livraison et nouvelle commande

1. `delivered` porte le tag `done`. Il n’a aucune transition automatique sortante.
2. `RETURN` cible `placed`, exécute `returned` et remet `moves` à 0.
3. `RESET` est déclaré à la racine, il peut donc revenir à `placed` depuis n’importe
   quel état et remettre à zéro le compteur de mouvements.

Les deux transitions expriment des intentions différentes : `RETURN` clôt une
commande terminée, `RESET` annule la commande en cours.

## Mécanismes des statecharts

### Des états de pipeline

Chaque phase d’entrepôt est un état avec son propre minuteur, son action et ses tags
(`warehouse`, `transit`, `waiting`, `busy`, `done`). La séquence est visible dans la
config sans diagramme.

### Le temps et l’intention partagent les cibles

La transition automatique et le `ADVANCE` manuel ciblent tous deux l’état suivant.
C’est un schéma utile : la machine définit l’étape suivante une seule fois, et deux
déclencheurs peuvent l’atteindre. Le comportement d’entrée et de minuteur de l’état
cible est identique dans les deux cas.

### Du contexte pour les métriques

`moves` compte chaque transition (y compris les retours) et `orderId` identifie la
commande. Ni l’un ni l’autre ne change les états légaux, donc les deux relèvent du
contexte.

### Une réinitialisation à la racine

`RESET` est déclaré à la racine parce qu’il s’applique à tout le pipeline. C’est la
porte de sortie pour une commande annulée ou de test.

## Essayez sur la page interactive

- Laissez la commande s’exécuter automatiquement et regardez chaque phase avancer
  après son délai.
- Appuyez sur `ADVANCE` pour sauter un délai ; la phase suivante arme son propre
  minuteur.
- Appuyez sur `BACK` pour reculer d’une étape, puis avancez à nouveau.
- Après la livraison, appuyez sur `RETURN` pour démarrer une nouvelle commande avec
  `moves` réinitialisé.

## Lisez le code

- [Page interactive](/machines/order)
- [Source de la machine](https://github.com/chlbri/app/blob/main/docs/tan-react/src/routes/machines/order/-machine.ts)
- Concepts associés : [`after`](/docs/time), [États](/docs/states),
  [Le flux du minuteur](/docs/flow-time)
