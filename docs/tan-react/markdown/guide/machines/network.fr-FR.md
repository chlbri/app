---
title: 'Handshake réseau'
summary:
  'Une course entre un événement et une expiration : le succès l’emporte s’il arrive
  en premier, et quitter connecting annule le perdant.'
group: machines
order: 16
machine: network
tags:
  - course
  - expirations
  - nouvelles tentatives
  - after
---

## L’idée

Se connecter à un réseau est un handshake avec une échéance. Soit l’événement de
succès arrive avant l’expiration, soit l’expiration survient en premier. Il n’y a pas
de troisième issue et aucun drapeau `isConnecting` laissé derrière.

La machine modélise directement cette course :

```ts
connecting: {
  after: { TIMEOUT: { target: '/error', actions: 'timeout' } },
  on: {
    SUCCESS: { target: '/online', actions: 'online' },
    TIMEOUT: { target: '/error', actions: 'timeout' },
  },
},
```

## Les états

| État         | Signification                             | Que peut-il se passer ensuite           |
| ------------ | ----------------------------------------- | --------------------------------------- |
| `offline`    | Aucune connexion.                         | `CONNECT` → `connecting`                |
| `connecting` | En attente du handshake.                  | `SUCCESS` ; `TIMEOUT` ; `after TIMEOUT` |
| `online`     | Handshake accepté ; la liaison est saine. | `PING` ; `DISCONNECT` → `offline`       |
| `error`      | Le handshake a échoué ou expiré.          | `RETRY` ; `CONNECT` → `connecting`      |

## Les événements

| Événement    | Signification                                |
| ------------ | -------------------------------------------- |
| `CONNECT`    | Ouvrir un socket et démarrer le handshake.   |
| `SUCCESS`    | L’extrémité distante a terminé le handshake. |
| `TIMEOUT`    | Forcer manuellement l’issue d’expiration.    |
| `RETRY`      | Réessayer tant que le budget le permet.      |
| `DISCONNECT` | Fermer une liaison en ligne.                 |
| `PING`       | Envoyer un paquet et enregistrer l’écho.     |

## Flux : la course

1. `offline` reçoit `CONNECT`. `begin` incrémente `attempts` et la machine entre dans
   `connecting`.
2. L’entrée dans `connecting` arme `TIMEOUT` (2,8 s).
3. Si `SUCCESS` arrive en premier, la machine quitte `connecting`, entre dans
   `online`, et le `TIMEOUT` en attente est annulé. `online` réinitialise `attempts`
   et définit un message de latence.
4. Si le minuteur se déclenche en premier, la machine entre dans `error` et écrit un
   message d’expiration.
5. Un événement `TIMEOUT` manuel produit le même résultat. Il est utile pour un
   bouton de démonstration.

La garantie essentielle : l’issue qui arrive en premier l’emporte, et le perdant ne
peut pas se déclencher plus tard. Le minuteur appartient à `connecting` ; quitter
l’état l’annule.

## Flux : les nouvelles tentatives

`error` déclare `RETRY` avec un candidat gardé et un repli sans garde :

```ts
RETRY: [
  { guards: 'canRetry', target: '/connecting', actions: 'retry' },
  { actions: 'exhausted' },
];
```

`canRetry` exige `attempts < 3`. Après trois tentatives échouées, `RETRY` ne fait que
mettre à jour le message ; la machine reste dans `error`. `CONNECT` reste disponible
comme redémarrage manuel, ce qui incrémente à nouveau le compteur de tentatives.

La transition de nouvelle tentative cible `connecting`, elle réarme donc le délai
d’expiration. Chaque tentative dispose de sa propre échéance.

## Flux : en ligne

- `PING` exécute `ping` (incrémente `packets`) et `receipt` (écrit un message), et
  reste dans `online`.
- `DISCONNECT` entre dans `offline` et efface la latence.

L’état en ligne est stable : aucun minuteur n’est armé, et seul un événement
explicite peut le quitter. Un heartbeat ou un ping périodique serait modélisé comme
une activité si la démonstration en avait besoin.

## Mécanismes des statecharts

### Une course fondée sur la durée de vie de l’état

L’expiration n’est pas une course de promesses dans une action. C’est une transition
retardée possédée par `connecting`. Entrer dans l’état l’arme ; quitter l’état
l’annule. C’est le même mécanisme que l’approbation du paiement et l’arrivée de la
porte de garage.

### Un budget de tentatives gardé

`attempts` est du contexte parce qu’il n’alimente qu’une garde. Les états
`connecting`, `online` et `error` décrivent le comportement. Le budget est fini et
visible dans une seule garde.

### Déclencheurs manuels et automatiques

`TIMEOUT` existe à la fois comme transition `after` et comme transition `on`. La
version `on` permet à la page de démontrer le chemin d’échec sans attendre 2,8
secondes. Les deux ciblent le même état et exécutent la même action, donc la
sémantique est identique.

### Des tags pour l’état de la liaison

`down`, `busy`, `up` et `failed` décrivent la connexion d’un coup d’œil. Un
indicateur d’état peut sélectionner par tag au lieu de correspondre à chaque nom
d’état.

## Essayez sur la page interactive

- Connectez-vous et envoyez `SUCCESS` avant l’expiration : la liaison passe en ligne.
- Connectez-vous et attendez 2,8 secondes, ou appuyez sur `TIMEOUT` : la liaison
  passe en erreur.
- Réessayez trois fois et observez l’épuisement du budget.
- En ligne, envoyez un ping pour incrémenter le compteur de paquets, puis
  déconnectez-vous.

## Lisez le code

- [Page interactive](/machines/network)
- [Source de la machine](https://github.com/chlbri/app/blob/main/docs/tan-react/src/routes/machines/network/-machine.ts)
- Concepts associés : [`after`](/docs/time), [Gardes](/docs/guards),
  [La boucle du minuteur](/docs/flow-time)
