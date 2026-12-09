---
title: 'Assistant de formulaire'
summary:
  "Une étape est un état, la validation est une garde, et l'envoi n'existe que dans
  la revue."
group: machines
order: 18
machine: wizard
tags:
  - entonnoir
  - gardes
  - payloads
  - validation
---

## L'idée

Un formulaire en plusieurs étapes est une machine à états qui se cache à la vue de
tous. Chaque étape est un état ; les valeurs sont du contexte ; avancer est une
transition gardée. La machine ne peut pas sauter une étape, car `NEXT` est refusé
tant que l'étape active n'est pas valide, et `SUBMIT` n'est déclaré que dans
`review`.

## Les états

| État        | Signification            | Ce qui peut se produire ensuite                         |
| ----------- | ------------------------ | ------------------------------------------------------- |
| `step1`     | Saisir le nom.           | `SET_NAME` ; `NEXT` si `nameValid` → `step2`            |
| `step2`     | Saisir l'adresse e-mail. | `SET_EMAIL` ; `NEXT` si `emailValid` → `step3` ; `BACK` |
| `step3`     | Choisir un rôle.         | `SET_ROLE` ; `NEXT` si `roleValid` → `review` ; `BACK`  |
| `review`    | Lire le récapitulatif.   | `SUBMIT` si `allValid` → `submitted` ; `BACK`           |
| `submitted` | Le profil a été envoyé.  | `RESET` (racine) → `step1`                              |

## Les événements

| Événement   | Payload  | Signification                                     |
| ----------- | -------- | ------------------------------------------------- |
| `SET_NAME`  | `string` | Mettre à jour le champ du nom.                    |
| `SET_EMAIL` | `string` | Mettre à jour le champ de l'adresse e-mail.       |
| `SET_ROLE`  | `string` | Mettre à jour le champ du rôle.                   |
| `NEXT`      | aucun    | Avancer si l'étape active est valide.             |
| `BACK`      | aucun    | Reculer d'une étape.                              |
| `SUBMIT`    | aucun    | Envoyer le profil (revue uniquement).             |
| `RESET`     | aucun    | Effacer le formulaire depuis n'importe quel état. |

## Flux : étape 1

1. `SET_NAME` stocke le payload dans `context.name`. Il ne change pas l'état.
2. `NEXT` vérifie `nameValid` : `name.trim().length >= 2`.
3. En cas de succès, la machine entre dans `step2`.

Si le nom est trop court, `NEXT` n'a aucun candidat correspondant et est ignoré. Le
formulaire reste dans `step1` ; l'interface peut afficher la même règle sous forme
d'indication.

## Flux : étape 2

1. `SET_EMAIL` stocke le payload.
2. `NEXT` vérifie `emailValid` à l'aide d'une expression régulière.
3. En cas de succès, la machine entre dans `step3` ; `BACK` revient à `step1`.

Revenir en arrière n'efface pas le champ. Le contexte conserve les valeurs saisies,
ce qui permet au visiteur de corriger une étape et de continuer.

## Flux : étape 3 et revue

1. `SET_ROLE` stocke le rôle choisi.
2. `NEXT` vérifie `roleValid` (`role !== ''`) et entre dans `review`.
3. `review` est le seul état qui déclare `SUBMIT`.
4. `SUBMIT` revérifie `allValid` et entre dans `submitted`, en exécutant `stamp` pour
   écrire le message de soumission.

La double validation est délibérée : `review` n'est accessible qu'après les trois
gardes d'étape, mais `SUBMIT` revérifie tout le contexte. Une garde sur la transition
finale rend l'invariant local et explicite.

## Flux : retour et réinitialisation

- `BACK` est déclaré dans `step2`, `step3` et `review`, chacun ciblant l'état
  précédent.
- `RESET` est déclaré à la racine ; il fonctionne donc depuis tous les états, y
  compris `submitted`. Il renvoie un contexte neuf aux champs vides.

## Mécanismes de statechart

### Les étapes comme états

Chaque étape est un état parce qu'elle change quelles transitions sont légales. La
page lit l'état actif pour décider quel panneau afficher ; elle ne conserve pas de
numéro `step` dans un état local.

### La validation comme gardes

`nameValid`, `emailValid`, `roleValid` et `allValid` sont des prédicats purs. Ils
sont réutilisables et testables isolément. L'interface peut les refléter pour des
indications en ligne, mais la machine les applique lorsque `NEXT` ou `SUBMIT` est
envoyé.

### Les événements avec payload

`SET_NAME`, `SET_EMAIL` et `SET_ROLE` transportent des chaînes. La table d'actions
restreint chaque payload à son événement, si bien qu'aucune conversion de type n'est
nécessaire.

### Une réinitialisation à la racine

Le `RESET` racine offre au formulaire une unique échappatoire sans répéter la
transition sur cinq états. C'est le même motif que dans les machines du tunnel de
commande et du ticket Kanban.

## Essayez sur la page interactive

- Appuyez sur `NEXT` avec un nom vide : rien n'avance.
- Saisissez un nom valide, puis essayez une adresse e-mail invalide : la machine
  reste à l'étape 2.
- Avancez jusqu'à la revue et appuyez sur `SUBMIT` pour voir le tampon.
- Appuyez sur `BACK` depuis la revue et corrigez un champ ; les valeurs précédentes
  sont toujours là.

## Lisez le code

- [Page interactive](/machines/wizard)
- [Source de la machine](https://github.com/chlbri/app/blob/main/docs/tan-react/src/routes/machines/wizard/-machine.ts)
- Concepts associés : [Gardes](/docs/guards), [Contexte et assign](/docs/context),
  [Événements et transitions](/docs/transitions)
