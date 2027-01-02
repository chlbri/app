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

Les gestionnaires d'action sont synchrones. Lorsqu'un effet doit attendre le réseau,
déplacez-le dans un acteur promesse ; ses `then`, `catch` et `finally` exécutent des
actions synchrones :

```ts
// config
saving: {
  actors: {
    save: {
      then: { target: '/saved', actions: 'onSaved' },
      catch: { target: '/error', actions: 'onSaveFailed' },
      finally: ['onSettled'],
    },
  },
}

// options
actors: {
  promises: { save: ({ context }) => api.save(context.draft) },
},
actions: {
  onSaved: action(() => console.log('Saved')),
  onSaveFailed: action(({ payload }) => console.error('Save failed', payload)),
  onSettled: action(() => console.log('Settled')),
}
```

`save::then` et `save::catch` portent la valeur résolue et le motif du rejet comme
payloads typés, et `finally` s'exécute sur les deux chemins. L'interpréteur avertit
et ignore un gestionnaire qui renvoie une promesse ; voir [Actions](/docs/actions)
pour le cycle de vie de l'acteur promesse.

## Pour continuer

- [assign](/docs/assign) — le helper qui modifie le contexte.
- [batch](/docs/batch) — regrouper plusieurs actions.
- [sendTo](/docs/send-to) — envoyer un événement à un acteur enfant.
