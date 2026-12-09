---
title: 'Gardes'
summary:
  "Comment les transitions candidates sont sélectionnées, pourquoi l'ordre des gardes
  relève du flux de contrôle, et comment les gardes de payload gardent la sécurité au
  sein de la machine."
group: concepts
order: 4
tags:
  - gardes
  - validation
---

## Une question, pas une action

Une garde est un prédicat nommé qui décide si une transition peut se déclencher :

```ts
machine.provideOptions(() => ({
  guards: {
    canAfford: { SELECT: ({ context, payload }) => context.credit >= payload.price },
  },
}));
```

Les implémentations de gardes sont fournies par le callback d'options —
`provideOptions`, `addOptions` ou `createOptions` — et ne sont pas importées du
package. Les helpers de garde intégrés ci-dessous sont injectés de la même manière.

Les gardes sont pures. Elles lisent le contexte courant et le payload de l'événement,
puis renvoient un booléen. Elles ne doivent pas affecter de contexte, envoyer
d'événements ni produire d'effets de bord. Si une décision doit modifier des données,
c'est une action, pas une garde.

## Le premier candidat qui passe l'emporte

Lorsqu'un événement a plusieurs candidats, ils sont évalués de haut en bas :

```ts
PIN: [
  { guards: 'pinOk', target: '/menu', actions: 'acceptPin' },
  { guards: 'willLock', target: '/locked', actions: 'lockCard' },
  { target: '/authenticating', actions: 'rejectPin' },
];
```

- Un code PIN correct correspond au premier candidat.
- Un troisième code PIN erroné correspond à `willLock` avant le repli.
- Tout autre code PIN erroné passe au candidat sans garde.

L'ordre fait partie de la spécification. Déplacer `willLock` sous le repli rendrait
le verrouillage inatteignable, car le repli l'emporterait toujours en premier. La
[visite guidée du distributeur de billets](/docs/machines/atm#the-pin-candidates)
suit exactement cette liste.

## Les replis rendent les événements totaux

Un dernier candidat sans garde correspond toujours. C'est ainsi qu'une machine
modélise « l'événement est légal ici, mais l'issue est un rejet » :

```ts
WITHDRAW: [
  { guards: 'canWithdraw', target: '/dispensing', actions: 'stageWithdrawal' },
  { target: '/menu', actions: 'insufficient' },
];
```

Sans le repli, un retrait invalide serait silencieusement ignoré. Avec lui, la
machine reste dans `menu` et met à jour le message — l'interface peut expliquer ce
qui s'est passé.

## Gardes de payload

La table de gardes peut être indexée par événement, ce qui restreint `payload` :

```ts
guards: {
  pinOk: { PIN: ({ payload }) => payload === 1984 },
  canWithdraw: {
    WITHDRAW: ({ context, payload }) => payload > 0 && payload <= context.balance,
  },
}
```

C'est le même mécanisme de restriction que pour `assign`. Il permet à une garde de
comparer un payload typé sans cast.

## Composer des gardes

Deux candidats suffisent à couvrir une sémantique de OU. Au sein d'un même candidat,
les objets `and` et `or` composent des prédicats :

```ts
on: {
  SUBMIT: {
    guards: { and: ['isAuthenticated', 'isValid'] },
    target: '/success',
  },
  RECOVER: {
    guards: { or: ['isAdmin', 'hasRetries'] },
    target: '/retry',
  },
}
```

Les gardes nommées restent de simples prédicats. La composition est évaluée par le
runtime, et non écrite à la main dans un méga-prédicat. Cela garde chaque garde
petite et réutilisable.

## Helpers de garde

Quatre helpers répondent aux questions courantes du type « cette valeur de contexte
est-elle celle que j'attends ? », et un autre compose des gardes. Ils sont injectés
par le callback d'options, comme toute autre implémentation :

| Helper                                 | Réponse                                                                             |
| -------------------------------------- | ----------------------------------------------------------------------------------- |
| [`isValue`](/docs/is-value)            | Le chemin est-il égal à l'une des valeurs fournies ?                                |
| [`isNotValue`](/docs/is-not-value)     | Le chemin n'est-il égal à aucune des valeurs fournies ?                             |
| [`isDefined`](/docs/is-defined)        | Le chemin n'est-il ni `undefined` ni `null` ?                                       |
| [`isNotDefined`](/docs/is-not-defined) | Le chemin est-il `undefined` ou `null` ?                                            |
| [`guardBatch`](/docs/guard-batch)      | Toutes les gardes fournies passent-elles, avec une logique `and` / `or` imbriquée ? |

```ts
machine.provideOptions(({ isDefined, isValue, guardBatch }) => ({
  guards: {
    hasToken: isDefined('pContext.token'),
    isAdmin: isValue('context.role', 'admin'),
    canPublish: guardBatch(isDefined('context.draft'), {
      or: [isValue('context.role', 'admin'), isValue('context.role', 'editor')],
    }),
  },
}));
```

Les chemins des helpers de garde sont absolus : `context.count`, `pContext.token`,
`events`, `events.type` ou `events.payload`. C'est différent des helpers d'action
tels que `assign`, dont les clés sont relatives à l'objet contexte.

## Gardes et `can`

Ces deux questions se ressemblent mais ne répondent pas à la même chose :

| Requête            | Question                                                            | Évalue les gardes ? |
| ------------------ | ------------------------------------------------------------------- | ------------------- |
| `hooks.can('PAY')` | L'état actif déclare-t-il `PAY` ?                                   | Non                 |
| envoi de `PAY`     | Les gardes du premier candidat correspondant passent-elles toutes ? | Oui                 |

`can` est un indice structurel pour l'interface. Il est utile pour désactiver un
bouton lorsque l'événement n'est pas déclaré du tout. Ce n'est ni une frontière de
sécurité ni une prédiction du passage de la garde, car la garde peut dépendre de
données de payload que l'interface n'a pas encore fournies.

## Gardes et statecharts

Les gardes permettent à une machine d'exprimer un **comportement conditionnel sans
dupliquer des états ou des transitions**. Un tunnel de commande peut partager un même
événement `NEXT` entre le panier et l'étape de livraison tout en gardant le cas du
panier vide. Une serrure de porte peut comparer un code sans stocker de booléen
`isCodeCorrect`.

Si vous vous surprenez à écrire une garde qui ne vérifie qu'un drapeau défini par une
autre garde, demandez-vous si ce drapeau ne devrait pas être un état. Les gardes
décident ; les états décrivent.

## Pour continuer

- [Actions](/docs/actions) — ce qui s'exécute après le passage d'une garde.
- [Helpers de garde](/docs/is-value) — une page de référence par helper.
- [Temps : `after` et `always`](/docs/time) — transitions retardées et sans
  événement, soumises à des gardes.
- [Distributeur de billets](/docs/machines/atm) — candidats PIN ordonnés et garde de
  retrait.
- [Serrure de porte](/docs/machines/door-lock) — gardes de payload et budget de
  tentatives.
