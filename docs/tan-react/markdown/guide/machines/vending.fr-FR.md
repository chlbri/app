---
title: 'Distributeur automatique'
summary:
  "Le crédit s'accumule dans le contexte, une garde décide de l'achat et la
  distribution est une véritable transition retardée."
group: machines
order: 2
machine: vending
tags:
  - payloads
  - gardes
  - assign
  - after
---

## L'idée

Un distributeur automatique est une petite économie. L'argent entre, un produit est
choisi, un prix est vérifié et quelque chose de physique se produit après un délai.
La règle de conception est simple :

> L'argent est du contexte. L'achat est un chemin.

`credit` est un nombre du contexte parce qu'il ne change pas quelles transitions sont
légales. Le fait qu'une sélection soit autorisée est décidé par une garde. La phase
de distribution est un état, car il s'agit d'une période réelle pendant laquelle la
machine est occupée.

## Les états

| État         | Signification                                    | Ce qui peut se produire ensuite                 |
| ------------ | ------------------------------------------------ | ----------------------------------------------- |
| `idle`       | Aucun crédit pour l'instant.                     | `INSERT` → `credited`                           |
| `credited`   | Crédit disponible ; une autre pièce ou un choix. | `INSERT` (reste) ; `SELECT` ; `CANCEL` → `idle` |
| `dispensing` | La distribution est en cours.                    | `after DROP` → `credited`                       |
| `error`      | La sélection n'a pas passé la garde de prix.     | `ACK` → `credited` ; `CANCEL` → `idle`          |

`dispensing` revient à `credited`, et non à `idle` : après un achat, le crédit
restant reste disponible pour une autre sélection.

## Les événements

| Événement | Payload                           | Signification                                |
| --------- | --------------------------------- | -------------------------------------------- |
| `INSERT`  | `number`                          | Ajouter des pièces au crédit courant.        |
| `SELECT`  | `{ name: string; price: number }` | Tenter d'acheter un produit à un prix donné. |
| `CANCEL`  | aucun                             | Rembourser et revenir à `idle`.              |
| `ACK`     | aucun                             | Acquitter une erreur et conserver le crédit. |

## Flux : ajout de crédit

1. Depuis `idle`, `INSERT` cible `credited` et exécute `credit`.
2. Dans `credited`, `INSERT` n'a pas de cible. C'est une transition interne : la
   machine reste dans `credited` et ajoute les nouvelles pièces.
3. L'état `credited` porte les étiquettes `waiting` et `paid`, ce qui permet à la
   page de le styliser sans lire le nom exact de l'état.

## Flux : un achat réussi

1. La page envoie `SELECT` avec un nom de produit et un prix.
2. Le premier candidat vérifie `canAfford` : `context.credit >= payload.price`.
3. S'il passe, `choose` stocke le nom du produit et `charge` soustrait le prix.
4. La machine entre dans `dispensing` et arme `DROP` (1,3 s).
5. Lorsque `DROP` se déclenche, `deliver` incrémente `purchases`, efface `product`,
   écrit un message et revient à `credited`.

La page peut représenter la distribution comme une véritable phase, car la machine
reste réellement dans `dispensing` pendant 1,3 s.

## Flux : un achat refusé

1. Un `SELECT` avec un prix supérieur au crédit échoue à `canAfford`.
2. Le repli sans garde est sélectionné : la machine entre dans `error` et exécute
   `insufficient`.
3. Le crédit n'est **pas** modifié. `ACK` revient à `credited`, ce qui permet au
   visiteur de choisir un article moins cher ou d'ajouter des pièces.
4. `CANCEL` depuis `error` rembourse et revient à `idle`.

## Mécanismes de statechart

### Les événements avec payload

`INSERT` et `SELECT` portent tous deux un payload. Le schéma `eventsMap` les type :

```ts
eventsMap: type({ INSERT: 'number', SELECT: { name: 'string', price: 'number' } });
```

La table d'actions restreint le payload à l'événement correspondant :

```ts
charge: assign('credit', {
  SELECT: ({ context, payload }) => context.credit - payload.price,
}),
```

### Les gardes décident, les actions enregistrent

`canAfford` est pure : elle lit `credit` et le payload et renvoie un booléen. La
soustraction réelle a lieu dans `charge`, une fois que la garde a sélectionné le
candidat. Le chemin d'erreur ne peut pas débiter à moitié, car `charge` ne fait pas
partie du repli.

### Les transitions internes accumulent

`INSERT` dans `credited` n'a pas de `target`. Il met à jour le contexte sans quitter
l'état. C'est exactement ce que signifie « ajouter une autre pièce » : la phase de
crédit continue, seule la somme change.

### Un retour différé

`dispensing` attend `after: { DROP: ... }`. Quitter l'état prématurément annulerait
le minuteur ; ici, rien ne peut le quitter hormis le minuteur lui-même, si bien que
la distribution s'achève toujours.

## Essayez sur la page interactive

- Insérez plusieurs pièces et observez `credit` s'accumuler.
- Sélectionnez un article que vous pouvez vous offrir : la page entre dans la phase
  de distribution pendant 1,3 s.
- Sélectionnez un article qui coûte plus que le crédit : l'état d'erreur apparaît et
  le crédit est préservé.
- Annulez pour voir le chemin de remboursement.

## Lisez le code

- [Page interactive](/machines/vending)
- [Source de la machine](https://github.com/chlbri/app/blob/main/docs/tan-react/src/routes/machines/vending/-machine.ts)
- Concepts associés : [Contexte et assign](/docs/context), [Gardes](/docs/guards),
  [`after`](/docs/time)
