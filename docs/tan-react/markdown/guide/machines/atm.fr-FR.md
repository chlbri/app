---
title: 'Distributeur de billets'
summary:
  "Une porte de sécurité construite à partir de candidats PIN ordonnés, d'une garde
  de solde et d'une distribution retardée."
group: machines
order: 4
machine: atm
tags:
  - payload-guards
  - sécurité
  - after
---

## L'idée

Une session de distributeur de billets comporte trois idées distinctes qui ne doivent
pas se confondre :

- **L'authentification est une porte.** Une carte est insérée, un PIN est vérifié et
  trois tentatives erronées verrouillent la session.
- **L'argent est du contexte.** Le solde est un nombre ; il ne crée pas de nouvel
  état.
- **La distribution prend du temps.** Les billets n'apparaissent pas instantanément,
  c'est donc un état.

Cette machine est un bon exercice sur l'ordre des gardes. Le même événement `PIN` a
trois candidats, et leur ordre constitue la politique de sécurité.

## Les états

| État             | Signification                                                  | Ce qui peut se produire ensuite           |
| ---------------- | -------------------------------------------------------------- | ----------------------------------------- |
| `idle`           | En attente d'une carte.                                        | `INSERT_CARD` → `authenticating`          |
| `authenticating` | Une carte est dans le lecteur ; la saisie du PIN est attendue. | Candidats `PIN` ; `CANCEL` → `idle`       |
| `menu`           | Authentifié ; opérations disponibles.                          | `WITHDRAW` ; `DEPOSIT` ; `EJECT` → `idle` |
| `dispensing`     | Les billets sont en cours de préparation.                      | `after DISPENSE` → `menu`                 |
| `locked`         | Trois PIN erronés ; la carte est retenue.                      | `EJECT` / `RESET` → `idle`                |

## Les événements

| Événement     | Payload  | Signification                                      |
| ------------- | -------- | -------------------------------------------------- |
| `INSERT_CARD` | aucun    | Démarrer une session.                              |
| `PIN`         | `number` | Soumettre un code PIN.                             |
| `WITHDRAW`    | `number` | Demander un montant.                               |
| `DEPOSIT`     | `number` | Ajouter un montant au solde.                       |
| `CANCEL`      | aucun    | Abandonner l'authentification et éjecter la carte. |
| `EJECT`       | aucun    | Terminer la session.                               |
| `RESET`       | aucun    | Réinitialiser un terminal verrouillé.              |

## Les candidats de PIN

C'est le cœur de la machine :

```ts
PIN: [
  { guards: 'pinOk', target: '/menu', actions: 'acceptPin' },
  { guards: 'willLock', target: '/locked', actions: 'lockCard' },
  { target: '/authenticating', actions: 'rejectPin' },
];
```

L'ordre met en œuvre la politique :

1. **Le PIN correct d'abord.** `pinOk` compare le payload à `1984`. Un code correct
   ouvre le menu même à la troisième tentative.
2. **Le verrouillage ensuite.** `willLock` vérifie `context.attempts >= 2`. Comme
   `attempts` compte les échecs précédents, la troisième soumission erronée atteint
   ce candidat.
3. **Le repli de rejet.** Tout autre PIN erroné reste dans `authenticating` et
   exécute `rejectPin`, qui incrémente `attempts` et écrit le message indiquant les
   tentatives restantes.

Si le repli était placé avant `willLock`, le verrouillage ne pourrait jamais se
produire. Si `pinOk` était placé après `willLock`, un troisième PIN correct
verrouillerait la carte. L'ordre du tableau est la politique.

## Flux : une session

1. `idle` reçoit `INSERT_CARD` et entre dans `authenticating` avec `attempts: 0`.
2. Un PIN correct fait entrer dans `menu`.
3. `WITHDRAW` vérifie `payload > 0 && payload <= balance`.
4. En cas de succès, `stageWithdrawal` stocke le montant et la machine entre dans
   `dispensing`.
5. Après 1,1 seconde, `dispense` soustrait le montant, l'efface, écrit un message et
   revient à `menu`.
6. `EJECT` termine la session et remet à zéro le compteur de tentatives.

## Flux : un retrait rejeté

1. `WITHDRAW` ne passe pas `canWithdraw`.
2. Le repli sans garde maintient la machine dans `menu` et exécute `insufficient`.
3. Le solde reste intact. La page peut afficher le message et laisser le visiteur
   essayer un autre montant.

Un repli sans cible est une transition interne : il met à jour le contexte sans
quitter le menu.

## Flux : les dépôts

`DEPOSIT` n'a pas de cible et compte deux actions :

```ts
DEPOSIT: { actions: ['depositBalance', 'depositMessage'] },
```

La première action ajoute le payload au solde ; la seconde écrit un message en
utilisant le même payload. Les deux s'exécutent dans l'ordre. La session reste dans
`menu`.

## Mécanismes de statechart

### La sécurité est structurelle

L'état `locked` n'a aucune transition `PIN`. Une fois la carte retenue, soumettre un
autre PIN n'est pas illégal au sens où cela lèverait une erreur : l'événement n'est
simplement pas déclaré, il est donc ignoré. Seuls `EJECT` ou `RESET` peuvent quitter
`locked`.

### Les gardes de payload

`pinOk` et `canWithdraw` sont indexées par événement, leurs payloads sont donc typés.
La garde lit le payload, pas un indicateur écrit auparavant par une autre action. Il
n'y a pas de booléen `isPinCorrect` qui pourrait être périmé.

### Une distribution retardée

`dispensing` possède `after: { DISPENSE: ... }`. Le montant est stocké dans le
contexte avant l'entrée dans l'état et effacé par l'action retardée. Quitter l'état
annulerait le minuteur ; rien d'autre ne peut le quitter.

### Le contexte comme grand livre

`attempts`, `balance` et `amount` sont du contexte. Ils ne créent pas d'états, mais
ils pilotent les gardes et les messages. Le même état `menu` peut représenter de
nombreux soldes et de nombreuses opérations en attente.

## Essayez sur la page interactive

- Saisissez le PIN correct (`1984`) et retirez un montant inférieur ou égal au solde.
- Essayez un montant supérieur au solde : le menu reste actif et le message explique
  pourquoi.
- Saisissez trois fois un PIN erroné : la troisième tentative verrouille la carte.
- Déposez de l'argent et observez la mise à jour du solde sans quitter le menu.

## Lisez le code

- [Page interactive](/machines/atm)
- [Source de la machine](https://github.com/chlbri/app/blob/main/docs/tan-react/src/routes/machines/atm/-machine.ts)
- Concepts associés : [Gardes](/docs/guards), [Contexte et assign](/docs/context),
  [Services](/docs/services)
