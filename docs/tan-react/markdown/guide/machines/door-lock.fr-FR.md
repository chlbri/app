---
title: 'Serrure de porte'
summary:
  'Aucun état partiellement ouvert : un tampon de clavier, des gardes de payload
  ordonnées et un verrouillage structurel après trois codes erronés.'
group: machines
order: 15
machine: door-lock
tags:
  - payload-guards
  - tentatives
  - tampon-de-contexte
  - sécurité
---

## L'idée

Une porte est verrouillée, déverrouillée, ouverte ou en alarme. Il n'existe pas
d'état « partiellement ouvert », ni de booléen `isLocked` à réconcilier avec
`isOpen`. Le clavier est un tampon de contexte ; les gardes décident si le code saisi
est accepté, rejeté, ou s'il constitue la troisième erreur qui déclenche l'alarme.

C'est une machine dense : un seul événement `PRESS` a cinq candidats ordonnés.

## Les états

| État       | Signification                             | Ce qui peut suivre                       |
| ---------- | ----------------------------------------- | ---------------------------------------- |
| `locked`   | Pêne engagé ; clavier actif.              | Candidats de `PRESS`                     |
| `unlocked` | Code correct accepté ; pêne rétracté.     | `OPEN` → `opened` ; `LOCK` → `locked`    |
| `opened`   | La porte est physiquement ouverte.        | `CLOSE` → `unlocked` ; `LOCK` est refusé |
| `alarm`    | Trois codes erronés ; clavier verrouillé. | `RESET` → `locked`                       |

## Les événements

| Événement | Payload  | Signification                                     |
| --------- | -------- | ------------------------------------------------- |
| `PRESS`   | `string` | Une touche du clavier (`0–9`, `⌫`, `↵`).          |
| `OPEN`    | aucun    | Ouvrir une porte déverrouillée.                   |
| `CLOSE`   | aucun    | Fermer une porte ouverte.                         |
| `LOCK`    | aucun    | Engager le pêne ; refusé si la porte est ouverte. |
| `RESET`   | aucun    | Effacer l'alarme et repartir de zéro.             |

## Flux : saisir un code

Les candidats de `PRESS` doivent être lus dans l'ordre :

```ts
PRESS: [
  { guards: 'entryAccepted', target: '/unlocked', actions: [...] },
  { guards: 'entryWillLockOut', target: '/alarm', actions: [...] },
  { guards: 'entryRejected', actions: [...] },
  { guards: 'entryCleared', actions: 'clearEntry' },
  { guards: 'entryAppendable', actions: 'appendEntry' },
]
```

1. **Accepté** — le payload vaut `↵` et `context.entry === '1984'`. La machine cible
   `unlocked` et exécute `clearAttempts`, `rememberEntry`, `clearEntry`, `accepted`.
2. **Verrouillage** — le payload vaut `↵`, la saisie est non vide, erronée et
   `attempts >= 2`. La machine cible `alarm` et exécute `rememberEntry`,
   `clearEntry`, `lockOut`.
3. **Rejeté** — le payload vaut `↵` et la saisie est non vide mais erronée. La
   machine reste dans `locked`, incrémente `attempts`, mémorise la saisie, l'efface
   et écrit un message.
4. **Retour arrière** — `⌫` vide le tampon.
5. **Ajout** — une touche numérique ajoute un caractère au tampon, jusqu'à quatre
   caractères.

Si aucun candidat ne correspond, l'appui est ignoré. L'ordre est la politique : un
troisième code correct est accepté avant que la garde de verrouillage soit examinée.

## Flux : pourquoi l'ordre des actions compte

La branche acceptée exécute quatre actions dans l'ordre :

```ts
actions: ['clearAttempts', 'rememberEntry', 'clearEntry', 'accepted'];
```

`rememberEntry` copie `context.entry` dans `lastCode` ; `clearEntry` vide ensuite le
tampon. Inverser ces deux actions ferait perdre le code qui vient d'être accepté.
L'ordre du tableau de transition fait partie du comportement.

## Flux : ouvrir et verrouiller

1. `unlocked` reçoit `OPEN` et entre dans `opened`.
2. `opened` accepte `CLOSE` et revient à `unlocked`.
3. `opened` n'accepte **pas** `LOCK` : il exécute `mustCloseFirst` comme action
   interne et reste ouvert. Une porte ne peut pas être verrouillée pendant qu'elle
   est physiquement ouverte.
4. `unlocked` accepte `LOCK` et entre dans `locked`.

Le refus est structurel : `opened` n'a aucune cible vers `locked` pour `LOCK`.
L'action ne fait qu'expliquer pourquoi.

## Flux : réinitialiser l'alarme

1. Le troisième code erroné cible `alarm`.
2. `alarm` n'a aucune transition `PRESS`. Le clavier est inerte.
3. `RESET` revient à `locked` et efface `attempts`, `lastCode` et `entry`.

L'alarme ne peut pas être levée en saisissant un autre code. C'est tout l'intérêt
d'un verrouillage.

## Mécanismes de statechart

### Un tampon de contexte, pas un état de saisie

Le code saisi vit dans `context.entry`, une chaîne construite par `appendEntry` et
effacée par `clearEntry`. Chaque appui est une transition interne dans `locked` ;
l'état ne change pas tant que le code n'est pas soumis.

### Gardes de payload

Chaque garde est indexée par `PRESS`, donc `payload` est une chaîne typée. La
comparaison du secret et la politique de tentatives sont des prédicats purs, pas des
effets de bord.

### Des candidats ordonnés comme politique

Les cinq candidats expriment l'acceptation, le verrouillage, le rejet, l'effacement
et l'ajout par ordre de priorité. Le premier qui correspond l'emporte. C'est le même
schéma que le code PIN d'un distributeur de billets, avec davantage de branches.

### Une garde sur une précondition booléenne

`START` sur la machine à laver utilise une garde booléenne ; ici, la porte utilise
des états (`unlocked`, `opened`) plutôt qu'un booléen. Les deux sont valides, mais
les phases physiques de la porte sont plus claires sous forme d'états, tandis que le
tampon du clavier est clairement une donnée.

## Essayez sur la page interactive

- Saisissez `1984` puis appuyez sur `↵` : le pêne se rétracte.
- Ouvrez la porte, puis essayez de la verrouiller : la machine refuse avec un
  message.
- Saisissez trois fois un code erroné : la troisième soumission déclenche l'alarme.
- Appuyez sur `RESET` et saisissez à nouveau le code.

## Lisez le code

- [Page interactive](/machines/door-lock)
- [Source de la machine](https://github.com/chlbri/app/blob/main/packages/machines/src/machines/door-lock/door-lock.fsm.ts)
- Concepts associés : [Gardes](/docs/guards), [Contexte et assign](/docs/context),
  [États](/docs/states)
