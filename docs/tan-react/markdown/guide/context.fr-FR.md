---
title: 'Contexte et assign'
summary:
  "État étendu typé, les surcharges d'assign, les règles de pureté et comment décider
  ce qui relève du contexte plutôt que d'un état."
group: concepts
order: 3
tags:
  - contexte
  - assign
---

## À quoi sert le contexte

Certaines données sont trop ouvertes pour être un état : le total d'un panier, un
compteur de tentatives de code PIN, l'adresse e-mail saisie dans un formulaire, une
liste de logs. Ces données constituent le **contexte** — des valeurs typées qui
vivent à côté de la machine et accompagnent chaque état.

```ts
const vendingMachine = createMachine(config, {
  context: type({ credit: 'number', product: 'string', message: 'string' }),
  eventsMap: type({ INSERT: 'number', SELECT: { name: 'string', price: 'number' } }),
  sync: true,
});
```

Le schéma n'est pas décoratif. Il type chaque callback. Les implémentations sont
fournies par le callback d'options — `provideOptions` ici, ou `addOptions` /
`createOptions` dans d'autres configurations :

```ts
vendingMachine.provideOptions(({ assign }) => ({
  guards: {
    canAfford: { SELECT: ({ context, payload }) => context.credit >= payload.price },
  },
  actions: {
    credit: assign('credit', {
      INSERT: ({ context, payload }) => context.credit + payload,
    }),
  },
}));
```

`assign` ne s'importe pas depuis `@bemedev/app`. Comme chaque helper d'action, il est
injecté en tant que paramètre du callback d'options.

Le compilateur sait que `context.credit` est un nombre, que `payload` est un nombre
pour `INSERT`, et que `payload` possède un `name` et un `price` pour `SELECT`.

## Valeurs initiales

Le contexte est fourni à la création du service, et non dans la configuration :

```ts
const service = interpret(vendingMachine, {
  context: { credit: 0, product: '', message: 'Insert a coin.' },
});
```

Chaque clé du schéma doit être fournie. Un nouvel appel à `interpret` crée une
nouvelle session avec de nouvelles valeurs. La définition de la machine reste
immuable et partageable.

## Les formes d'assign

`assign` est le seul moyen autorisé de modifier le contexte. Il se décline en quatre
formes, et la forme choisie compte :

### 1. Une clé, une fonction de valeur

```ts
vendingMachine.provideOptions(({ assign }) => ({
  actions: {
    louder: assign('volume', ({ context }) => Math.min(10, context.volume + 1)),
  },
}));
```

La fonction reçoit le contexte courant et renvoie la valeur suivante pour cette clé.

### 2. Une clé, une table indexée par événement

```ts
vendingMachine.provideOptions(({ assign }) => ({
  actions: {
    credit: assign('credit', {
      INSERT: ({ context, payload }) => context.credit + payload,
    }),
  },
}));
```

La clé externe restreint l'événement auquel la mise à jour appartient, de sorte que
`payload` ait le bon type. C'est la forme à utiliser dès que la valeur suivante
dépend du payload d'un événement.

### 3. Une fonction sans clé, renvoyant tout le contexte

```ts
vendingMachine.provideOptions(({ assign }) => ({
  actions: {
    reset: assign(({ context }) => ({
      ...context,
      credit: 0,
      product: '',
      message: 'Refunded.',
    })),
  },
}));
```

Un `assign` sans clé doit renvoyer l'objet contexte **entier**. C'est pourquoi chaque
affectation sans clé de ce guide commence par `...context`. Oublier le spread
supprime silencieusement les autres champs.

### 4. Plusieurs clés, une fonction de tuple

```ts
vendingMachine.provideOptions(({ assign }) => ({
  actions: {
    move: assign(['x', 'y'], ({ context }) => [context.x + 1, context.y + 1]),
  },
}));
```

Le tableau de clés associe chaque clé à la valeur située à la même position dans le
tableau renvoyé.

## Le contexte n'est jamais muté

C'est la règle qui garde le modèle honnête :

```ts
// Never do this.
context.credit = 0;
```

`assign` renvoie une nouvelle valeur ; il ne mute pas l'ancien objet. Cela garantit
qu'un snapshot d'état précédent reste lisible — par un abonné, par un test, par un
rendu encore en cours.

Les actions qui doivent lire et écrire plusieurs champs devraient généralement être
sans clé et étaler le contexte courant. Plusieurs petites actions `assign` peuvent
aussi être composées dans un tableau ; elles s'exécutent dans l'ordre, chacune
recevant le résultat de la précédente.

## Contexte ou état

Appliquez [la règle du chapitre sur les états](/docs/states#states-versus-context) :
si une valeur change **quelles transitions sont légales**, c'est un état. Si c'est un
payload, c'est du contexte.

Deux exemples le rendent concret :

- Dans le [thermostat](/docs/machines/thermostat), `target` et `current` sont du
  contexte : ce sont des nombres qui accompagnent la machine. `heating` et `cooling`
  sont des états, car ils changent quelles transitions sont légales.
- Dans la [machine à laver](/docs/machines/washing), `doorOpen` est du contexte, mais
  il est utilisé par une garde sur `START`. La transition reste déclarée par l'état
  `idle` ; le drapeau est une précondition, pas un état. L'alternative — un état pour
  chaque combinaison porte/machine — multiplierait le graphe.

## Les mises à jour du contexte notifient quand même

Une transition interne qui ne fait qu'affecter du contexte ne quitte pas l'état, mais
elle produit bien un nouveau snapshot d'état. Les abonnés et les bindings React
s'exécutent à nouveau. C'est ainsi qu'un compteur de crédit peut mettre à jour
l'interface tandis que la machine reste dans `credited`.

Les sélecteurs limitent la portée de ces rendus :

```tsx
const credit = hooks.state({ selector: snapshot => snapshot.context.credit });
```

Le binding compare la valeur sélectionnée par égalité profonde, de sorte qu'un
changement de `message` ne re-rend pas un composant qui lit seulement `credit`.

## Contexte privé

Un second schéma, `pContext`, existe pour les données qui ne doivent pas être
exposées aux abonnés. Il sert aux acteurs à communiquer un état privé. Pour le
contexte d'interface ordinaire, utilisez `context` ; ne recourez à `pContext` que
lorsqu'une valeur est véritablement interne à une machine enfant.

## Pour continuer

- [Gardes](/docs/guards) — lire le contexte avant qu'une transition ne se déclenche.
- [Actions](/docs/actions) — actions simples ou `assign`.
- [Distributeur automatique](/docs/machines/vending) — crédit, gardes et une
  délivrance différée.
- [Thermostat](/docs/machines/thermostat) — deux valeurs de température, deux modes
  explicites.
