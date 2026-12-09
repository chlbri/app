---
title: 'action'
summary: 'Exécute un effet de bord sans modifier le contexte.'
group: action-helpers
order: 2
tags:
  - actions
  - effets
---

## Ce qu'il fait

`action` enveloppe un effet de bord sous forme d'action de machine. Il ne renvoie
aucune mise à jour du contexte : la fonction s'exécute et les données de la machine
restent exactement telles quelles.

Comme chaque helper, il provient du callback d'options :

```ts
machine.provideOptions(({ action }) => ({
  actions: {
    logTransition: action(({ event }) => {
      console.log('Event received:', event.type);
    }),
  },
}));
```

Utilisez `action` pour la journalisation, les analytics, les métriques, notifier un
enfant ou appeler un client injecté. Si l'effet doit changer une décision future,
mettez à jour le contexte avec [`assign`](/docs/assign) à la place.

## Cartes indexées par événement

La fonction peut être une carte indexée par type d'événement, ce qui restreint le
payload :

```ts
machine.provideOptions(({ action }) => ({
  actions: {
    report: action({
      SUBMIT: ({ payload }) => sendToAnalytics('submit', payload),
      CANCEL: () => sendToAnalytics('cancel'),
      else: ({ event }) => sendToAnalytics('other', event.type),
    }),
  },
}));
```

## Effets de bord asynchrones

Sur une machine asynchrone, le gestionnaire peut être asynchrone. Passez l'objet
`AsyncOptions` facultatif lorsque l'effet doit être attendu, borné par un délai
d'expiration ou traité après un rejet :

```ts
machine.provideOptions(({ action }) => ({
  actions: {
    store: action(
      async ({ context }) => {
        await api.save(context.draft);
      },
      {
        max: 3_000,
        catch: error => action(() => console.error('Save failed', error)),
        then: action(() => console.log('Saved')),
      },
    ),
  },
}));
```

Sans options, un gestionnaire asynchrone est démarré mais pas attendu. Avec `max`,
`catch` ou `then`, le runtime l'attend et applique le comportement configuré.

## Pour continuer

- [assign](/docs/assign) — le helper qui modifie le contexte.
- [batch](/docs/batch) — regrouper plusieurs actions.
- [sendTo](/docs/send-to) — envoyer un événement à un acteur enfant.
