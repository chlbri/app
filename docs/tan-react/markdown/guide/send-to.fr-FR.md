---
title: 'sendTo'
summary: "Envoie un événement à un acteur enfant depuis l'intérieur d'une action."
group: action-helpers
order: 9
tags:
  - actions
  - acteurs
  - enfants
---

## Ce qu'il fait

`sendTo` construit une action qui transmet un événement à un acteur enfant. C'est un
helper curryfié : le premier appel reçoit facultativement la machine enfant, et le
second reçoit la fonction qui produit `{ to, event }`.

```ts
machine.provideOptions(({ sendTo }) => ({
  actions: {
    notifyChild: sendTo()(({ context }) => ({
      to: 'worker',
      event: { type: 'PING', payload: context.id },
    })),
  },
}));
```

`to` est la clé de l'acteur dans la table `actors.children` du parent.

## Typer l'événement d'après l'enfant

Passez la machine enfant pour vérifier l'événement par rapport à la table
d'événements de l'enfant :

```ts
machine.provideOptions(({ sendTo }) => ({
  actions: {
    nextStep: sendTo(childMachine)(() => ({ to: 'child', event: 'NEXT' })),
  },
}));
```

Avec la machine enfant, `event` est restreint aux événements que l'enfant accepte :
une faute de frappe ou un payload manquant devient une erreur de compilation.

## sendTo asynchrone

Sur une machine async, la fonction peut renvoyer une promesse. Passez `AsyncOptions`
comme dernier paramètre du second appel pour la borner et reprendre après un rejet :

```ts
machine.provideOptions(({ action, sendTo }) => ({
  actions: {
    dispatch: sendTo()(
      async ({ context }) => ({
        to: 'worker',
        event: { type: 'PROCESS', payload: await prepare(context) },
      }),
      {
        max: 3_000,
        catch: error => action(() => console.error('Dispatch failed', error)),
      },
    ),
  },
}));
```

## Pour continuer

- [Services](/docs/services) — le runtime parent/enfant.
- [resend](/docs/resend) — rediffuser vers la machine courante.
- [forceSend](/docs/force-send) — envoyer quel que soit l'état courant.
