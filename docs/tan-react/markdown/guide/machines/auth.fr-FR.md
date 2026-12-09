---
title: 'Authentification'
summary:
  "Le réseau est une source d'événements : la connexion attend un succès ou un échec,
  et la nouvelle tentative est une boucle gardée avec un budget."
group: machines
order: 8
machine: auth
tags:
  - réseau
  - nouvelles tentatives
  - payloads
  - gardes
---

## L'idée

Un flux d'authentification est souvent modélisé avec un booléen `loading` et un objet
`user`. Cela laisse sans réponse la question intéressante : que se passe-t-il si
l'utilisateur clique à nouveau sur « login » pendant que la première requête est en
cours ? Ou après son échec ? Ou une fois le budget de nouvelles tentatives épuisé ?

Cette machine répond à ces questions avec des états :

- `signingIn` est un état qui attend exactement l'un de `SUCCESS` ou `FAILURE` ;
- `error` est un état avec une boucle de nouvelles tentatives gardée ;
- `signedIn` est un état avec une transition de déconnexion.

Le réseau est une source d'événements, pas un indicateur.

## Les états

| État        | Signification                   | Ce qui peut se produire ensuite                         |
| ----------- | ------------------------------- | ------------------------------------------------------- |
| `signedOut` | Anonyme.                        | `LOGIN` → `signingIn`                                   |
| `signingIn` | Une requête est en cours.       | `SUCCESS` → `signedIn` ; `FAILURE` → `error` ; `CANCEL` |
| `signedIn`  | Un jeton de session existe.     | `LOGOUT` → `signedOut`                                  |
| `error`     | La dernière tentative a échoué. | `RETRY` ; `CANCEL` → `signedOut`                        |

## Les événements

| Événement | Payload  | Signification                                   |
| --------- | -------- | ----------------------------------------------- |
| `LOGIN`   | `string` | Démarrer une connexion avec une adresse e-mail. |
| `SUCCESS` | aucun    | Le réseau a accepté les identifiants.           |
| `FAILURE` | aucun    | Le réseau a rejeté les identifiants.            |
| `RETRY`   | aucun    | Réessayer si le budget le permet.               |
| `CANCEL`  | aucun    | Abandonner la tentative en cours.               |
| `LOGOUT`  | aucun    | Terminer la session.                            |

## Flux : la connexion

1. `signedOut` reçoit `LOGIN` avec une adresse e-mail. `setEmail` la stocke.
2. La machine entre dans `signingIn`.
3. Si `SUCCESS` arrive, `welcome` réinitialise `attempts` et écrit un message de
   session, puis entre dans `signedIn`.
4. Si `FAILURE` arrive, `fail` incrémente `attempts` et entre dans `error`.
5. Si `CANCEL` arrive, la machine revient à `signedOut` et écrit un message.

Tant que la machine est dans `signingIn`, `LOGIN` n'est pas déclaré. Un second clic
sur login est ignoré plutôt que de démarrer une seconde requête.

## Flux : le budget de nouvelles tentatives

`error` déclare `RETRY` avec deux candidats :

```ts
RETRY: [
  { guards: 'canRetry', target: '/signingIn', actions: 'retry' },
  { actions: 'exhausted' },
];
```

`canRetry` exige `attempts > 0 && attempts < 3`. La séquence est la suivante :

1. Échec 1 → `attempts: 1` ; nouvelle tentative autorisée.
2. Échec 2 → `attempts: 2` ; nouvelle tentative autorisée.
3. Échec 3 → `attempts: 3` ; la garde échoue, le repli s'exécute et la machine reste
   dans `error` avec un message « épuisé ».

Le repli n'a pas de cible, l'épuisement ne déplace donc pas la machine. Elle reste
dans `error` ; seul `CANCEL` (ou un nouveau flux de connexion) peut l'en faire
sortir. C'est un choix délibéré : l'interface peut montrer que le budget est épuisé.

## Flux : la déconnexion

`LOGOUT` n'est déclaré que par `signedIn`. Il cible `signedOut` et exécute `reset`,
qui efface `attempts` et écrit un message de déconnexion. `email` est conservé dans
le contexte pour que le formulaire puisse le préremplir ; le jeton de session ne fait
pas partie du contexte public de cette démo.

## Mécanismes de statechart

### Le réseau est une source d'événements

La machine n'attend jamais à l'intérieur d'une action. Elle entre dans `signingIn` et
laisse le monde extérieur envoyer `SUCCESS` ou `FAILURE`. Cela garde le graphe de
transitions inspectable et traite les deux issues comme des citoyens de première
classe.

### Événement à payload

`LOGIN` transporte l'adresse e-mail sous forme de payload de type chaîne :

```ts
eventsMap: type({ LOGIN: 'string' })
actions: {
  setEmail: assign('email', { LOGIN: ({ payload }) => payload }),
}
```

Le même schéma fonctionne pour un jeton ou un identifiant utilisateur : typez le
payload une fois et chaque callback le voit.

### Boucle de nouvelles tentatives gardée

La boucle de nouvelles tentatives n'est pas un `while` dans une action. C'est une
transition de `error` vers `signingIn`, gardée par le compteur de tentatives. La
machine garde le contrôle de la politique, et un test peut reproduire exactement la
séquence de trois échecs.

### Un budget fini

Le compteur `attempts` relève du contexte parce qu'il ne décrit pas un comportement
distinct ; il alimente la garde. La distinction de comportement se fait entre `error`
et `signedIn`, qui sont des états.

## Essayez sur la page interactive

- Connectez-vous avec n'importe quelle adresse e-mail, puis envoyez `SUCCESS` pour
  atteindre l'état connecté.
- Envoyez `FAILURE` trois fois et observez l'épuisement du budget de nouvelles
  tentatives.
- Appuyez sur `CANCEL` pendant `signingIn` ou après l'épuisement pour revenir à
  `signedOut`.
- Pendant la connexion, essayez de vous connecter à nouveau : l'événement n'est pas
  déclaré, rien ne se passe.

## Lisez le code

- [Page interactive](/machines/auth)
- [Source de la machine](https://github.com/chlbri/app/blob/main/docs/tan-react/src/routes/machines/auth/-machine.ts)
- Concepts associés : [Gardes](/docs/guards), [Services](/docs/services),
  [Le flux d'événements](/docs/flow-event)
