---
title: 'forceSend'
summary: 'Renvoie un événement à cette machine quel que soit son état courant.'
group: action-helpers
order: 11
tags:
  - actions
  - événements
  - soi-même
---

## Ce qu'il fait

`forceSend(event)` construit une action qui renvoie un événement à la machine
courante, même lorsque le service est arrêté ou bloqué. Elle contourne les
vérifications que [`resend`](/docs/resend) respecte.

```ts
machine.provideOptions(({ forceSend }) => ({
  actions: { alwaysIncrement: forceSend('INCREMENT') },
}));
```

L'argument est le même que celui que vous passeriez à `send` : une chaîne d'événement
ou un objet `{ type, payload }`.

## Quand l'utiliser

`forceSend` s'adresse aux cas où l'action doit alimenter la machine sans condition :
amorcer un événement interne depuis une action d'entrée, ou une action de débogage
qui doit s'exécuter même depuis un service arrêté.

Préférez [`resend`](/docs/resend) dans le code ordinaire. La vérification de l'état
bloqué est une propriété de sûreté utile.

## Attention aux boucles

Une action `forceSend` qui réagit à l'événement qu'elle envoie peut boucler
indéfiniment :

```ts
// Do not do this: the action sends the event that triggers it.
on: {
  TICK: { actions: 'forceTick' },
}
```

Envoyez un autre événement, ou ajoutez une garde qui finit par arrêter le cycle.

## Pour continuer

- [resend](/docs/resend) — envoyer uniquement lorsque la machine n'est pas bloquée.
- [sendTo](/docs/send-to) — envoyer à un acteur enfant.
- [Événements et transitions](/docs/transitions) — le modèle événementiel.
