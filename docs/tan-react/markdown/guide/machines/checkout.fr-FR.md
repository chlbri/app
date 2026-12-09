---
title: 'Tunnel de commande'
summary:
  'Un tunnel sans étapes sautables : des étapes gardées, une course de traitement, un
  reçu et une réinitialisation globale.'
group: machines
order: 9
machine: checkout
tags:
  - tunnel
  - gardes
  - after
  - transitions-racine
---

## L'idée

Un tunnel de commande est une séquence où chaque étape dépend de la précédente. Le
panier ne peut pas passer à l'expédition tant qu'il est vide, le paiement ne peut pas
être sauté, et le traitement doit se terminer sur exactement l'une de deux issues.
Modéliser chaque étape comme un état rend la séquence explicite ; une garde rend la
règle du panier vide structurelle.

## Les états

| État         | Signification                         | Ce qui peut arriver ensuite                     |
| ------------ | ------------------------------------- | ----------------------------------------------- |
| `cart`       | Modifier le panier.                   | `ADD` ; `NEXT` si `hasItems` → `shipping`       |
| `shipping`   | Saisie des informations de livraison. | `NEXT` → `payment` ; `BACK` → `cart`            |
| `payment`    | Saisie des informations de paiement.  | `PAY` → `processing` ; `BACK` → `shipping`      |
| `processing` | Attente de l'issue du paiement.       | `after APPROVE` → `success` ; `FAIL` → `failed` |
| `success`    | La commande a été acceptée.           | `RETRY` → `cart` (nouveau panier)               |
| `failed`     | Le paiement a été refusé.             | `RETRY` → `processing` ; `BACK` → `payment`     |

## Les événements

| Événement | Payload  | Signification                                         |
| --------- | -------- | ----------------------------------------------------- |
| `ADD`     | `number` | Ajouter un article avec un prix.                      |
| `NEXT`    | aucun    | Avancer dans le tunnel.                               |
| `BACK`    | aucun    | Reculer d'une étape.                                  |
| `PAY`     | aucun    | Démarrer le traitement du paiement.                   |
| `FAIL`    | aucun    | Le prestataire de paiement a refusé.                  |
| `RETRY`   | aucun    | Relancer le traitement ou démarrer un nouveau panier. |
| `RESET`   | aucun    | Revenir à un panier vide depuis n'importe quel état.  |

## Flux : remplir le panier

1. `cart` accepte `ADD` avec un prix.
2. Trois actions s'exécutent dans l'ordre : `addCount` incrémente `items`, `addTotal`
   ajoute le payload à `total`, et `addMessage` écrit un message en utilisant le
   nouveau nombre.
3. `NEXT` est protégé par `hasItems`. Un panier vide reste dans `cart` car la garde
   échoue et aucun candidat ne correspond.
4. Un panier non vide entre dans `shipping`.

## Flux : le tunnel

- `shipping` → `NEXT` → `payment` ; `BACK` → `cart`.
- `payment` → `PAY` → `processing` ; `BACK` → `shipping`.
- `processing` n'a ni `NEXT`, ni `BACK`, ni `PAY`. Ses seules issues déclarées sont
  l'`APPROVE` différé et le `FAIL` externe.

L'ordre est imposé par la table de transitions, pas seulement en désactivant des
boutons. Un composant ne peut pas atteindre `payment` depuis `cart`, car l'état ne
déclare tout simplement pas ce déplacement.

## Flux : le traitement

1. `PAY` entre dans `processing` et arme `APPROVE` (1,6 s).
2. Si le minuteur se déclenche en premier, `confirm` écrit un reçu construit à partir
   de `total` et `items`, et la machine entre dans `success`.
3. Si `FAIL` arrive en premier, `decline` écrit un message et la machine entre dans
   `failed`. Quitter `processing` annule l'`APPROVE` en attente.
4. Dans `failed`, `RETRY` revient à `processing` et réarme le minuteur ; `BACK`
   revient à `payment` pour que le visiteur puisse modifier les informations de
   paiement.

C'est le même schéma de course que le [handshake réseau](/docs/machines/network) :
l'issue qui arrive en premier l'emporte, et la perdante est annulée.

## Flux : la réinitialisation depuis n'importe où

`RESET` est déclaré à la racine de la machine :

```ts
{
  initial: 'cart',
  on: { RESET: { target: '/cart', actions: 'reset' } },
  states: { /* … */ },
}
```

Il est disponible dans tous les états, y compris `processing`. L'action `reset`
renvoie un nouvel objet de contexte, si bien que le reçu, le compteur et le total
sont effacés ensemble. Les transitions racine sont un moyen compact d'exprimer une
échappatoire globale.

## Mécanismes de statechart

### Une garde, pas une règle cachée

`hasItems` est une garde nommée :

```ts
guards: {
  hasItems: ({ context }) => context.items > 0;
}
```

La règle du panier vide est visible dans la configuration et testable isolément. La
page n'a pas besoin de la connaître pour afficher le tunnel ; elle peut désactiver
`NEXT` par courtoisie, mais c'est la garde qui fait autorité.

### Une transition racine

`RESET` vit au-dessus des états parce qu'il s'applique à tous. Dans une machine aussi
petite, cela évite de répéter la transition six fois.

### Une issue différée

`processing` attend `after APPROVE`, pas un minuteur de page. L'état possède
l'échéance, et le quitter l'annule. Un paiement refusé ne peut pas recevoir plus tard
une approbation d'un minuteur obsolète.

### Le contexte comme reçu

`receipt` est dérivé dans `confirm` à partir du contexte courant :

```ts
receipt: `ORDER-${String(context.total).padStart(5, '0')} · ${context.items} item(s) · ${context.total} €`;
```

Le reçu est du contexte, pas un état. Deux commandes réussies avec des totaux
différents partagent le même état `success`.

## Essayez sur la page interactive

- Appuyez sur `NEXT` avec un panier vide : rien ne progresse.
- Ajoutez des articles, puis parcourez le tunnel en avant et en arrière.
- Payez et laissez le minuteur d'approbation se déclencher pour voir le reçu.
- Payez à nouveau mais appuyez sur `FAIL` avant le minuteur : la machine entre dans
  `failed` et l'approbation est annulée.
- Appuyez sur `RESET` depuis n'importe quelle étape et vérifiez que le panier est
  vide.

## Lisez le code

- [Page interactive](/machines/checkout)
- [Source de la machine](https://github.com/chlbri/app/blob/main/docs/tan-react/src/routes/machines/checkout/-machine.ts)
- Concepts associés : [Gardes](/docs/guards), [`after`](/docs/time),
  [Événements et transitions](/docs/transitions)
