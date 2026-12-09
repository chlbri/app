---
title: 'resend'
summary: "Rediffuse un événement vers cette machine lorsqu'elle n'est pas bloquée."
group: action-helpers
order: 10
tags:
  - actions
  - événements
  - machine courante
---

## Ce qu'il fait

`resend(event)` construit une action qui rediffuse un événement vers la machine
courante. Contrairement à [`forceSend`](/docs/force-send), elle respecte l'état
bloqué de la machine : lorsque le service est arrêté ou ne peut pas traiter
d'événements, la rediffusion est ignorée.

```ts
machine.provideOptions(({ resend }) => ({
  actions: { retryFetch: resend('FETCH') },
}));
```

L'argument est le même que celui que vous passeriez à `send` : une chaîne d'événement
ou un objet `{ type, payload }`.

## Quand l'utiliser

Utilisez `resend` lorsqu'une action doit fournir un autre événement à la machine et
que les règles d'envoi normales doivent s'appliquer. Un cas courant est un chemin de
nouvelle tentative qui n'a de sens que pendant que le service tourne.

Pour un envoi inconditionnel — par exemple une action de débogage qui doit s'exécuter
même depuis un service arrêté —, utilisez plutôt [`forceSend`](/docs/force-send).

## Attention aux boucles

Une action `resend` qui réagit à l'événement qu'elle rediffuse peut boucler :

```ts
// Do not do this: the action resends the event that triggers it.
on: {
  TICK: { actions: 'resendTick' },
}
```

Veillez à ce que l'événement rediffusé soit distinct de l'événement déclencheur, ou
ajoutez une garde à la transition pour que la boucle se termine.

## Pour continuer

- [forceSend](/docs/force-send) — envoyer quel que soit l'état.
- [sendTo](/docs/send-to) — envoyer à un acteur enfant.
- [Événements et transitions](/docs/transitions) — le modèle des événements.
