---
title: 'Feu de circulation'
summary:
  "Une intersection à quatre phases où l'horloge possède l'état et où la branche
  d'urgence n'est qu'un autre chemin déclaré."
group: machines
order: 1
machine: traffic-light
tags:
  - after
  - étiquettes
  - urgence
---

## L'idée

Un feu de circulation est la démonstration la plus limpide qui soit d'une machine à
états temporisée. Il n'y a aucune intention utilisateur à interpréter et aucune
donnée à accumuler : quatre phases légales, une seule priorité de passage et une
horloge qui fait avancer le cycle. Le feu n'est pas « rouge plus un minuteur » ; il
**est** `red`, et le minuteur appartient à l'état.

La page ajoute une branche d'urgence. L'essentiel n'est pas le clignotement lui-même,
mais le fait que la branche soit déclarée sous forme d'états, et non d'un booléen que
le cycle normal devrait penser à ignorer.

## Les états

| État          | Signification                  | Ce qui peut se produire ensuite                    |
| ------------- | ------------------------------ | -------------------------------------------------- |
| `red`         | Arrêt.                         | `after CYCLE` → `redAmber` ; `NEXT` ; `EMERGENCY`  |
| `redAmber`    | Arrêt, préparation du départ.  | `after CYCLE` → `green` ; `NEXT` ; `EMERGENCY`     |
| `green`       | Voie libre.                    | `after CYCLE` → `amber` ; `NEXT` ; `EMERGENCY`     |
| `amber`       | Dégager l'intersection.        | `after CYCLE` → `red` ; `NEXT` ; `EMERGENCY`       |
| `flashingOn`  | Urgence, lampe orange allumée. | `after BLINK` → `flashingOff` ; `RECOVER` ; `NEXT` |
| `flashingOff` | Urgence, lampe orange éteinte. | `after BLINK` → `flashingOn` ; `RECOVER` ; `NEXT`  |

`NEXT` et l'horloge automatique ciblent la même phase suivante. La différence tient à
qui a déclenché le mouvement : le bouton de démonstration ou le minuteur.

## Les événements

| Événement   | Payload | Signification                                                 |
| ----------- | ------- | ------------------------------------------------------------- |
| `NEXT`      | aucun   | Forcer la phase suivante et compter un changement manuel.     |
| `EMERGENCY` | aucun   | Détourner toute phase temporisée vers la branche clignotante. |
| `RECOVER`   | aucun   | Quitter la branche clignotante et redémarrer à `red`.         |

## Flux : le cycle automatique

1. Le service démarre dans `red` et arme le minuteur `CYCLE` (3,2 s).
2. Lorsque `CYCLE` se déclenche, la machine entre dans `redAmber` et arme un nouveau
   `CYCLE`.
3. `green` suit, puis `amber`, puis `red`.
4. Chaque minuteur appartient à l'état qui l'a déclaré. Quitter un état annule son
   minuteur en attente ; un `NEXT` manuel ne peut donc pas laisser derrière lui un
   cycle obsolète.

La boucle est entièrement pilotée par le temps. Si personne n'appuie sur quoi que ce
soit, l'intersection continue de fonctionner.

## Flux : l'urgence

1. `EMERGENCY` est déclaré par les quatre états temporisés. Il mène à `flashingOn` et
   incrémente `emergencies`.
2. `flashingOn` et `flashingOff` alternent via `after BLINK` (650 ms).
3. Le `CYCLE` normal a disparu : il appartenait aux états temporisés. Les états
   clignotants possèdent leurs propres minuteurs.
4. `RECOVER` (ou `NEXT`) mène à `red`, et le cycle normal reprend.
5. Le compteur d'urgences reste dans le contexte, ce qui permet à la page d'afficher
   combien de fois la branche a été utilisée.

## Mécanismes de statechart

### `after` possède le rythme

Chaque état temporisé déclare exactement une transition retardée vers la phase
suivante. Le délai est une valeur nommée dans `options.delays` :

```ts
delays: { CYCLE: 3_200, BLINK: 650 },
```

Il n'y a ni intervalle global ni `setInterval` dans la page. Le minuteur est armé à
l'entrée et annulé à la sortie.

### Les étiquettes décrivent la priorité de passage

Les états portent les étiquettes `stop`, `go`, `caution`, `timed` et `emergency`. Un
composant peut demander « sommes-nous dans une phase d'arrêt ? » sans énumérer `red`,
`redAmber` et les états d'urgence :

```tsx
const stopping = hooks.state({
  selector: snapshot => snapshot.tags.includes('stop'),
});
```

### Une branche n'est pas un booléen

Le mode d'urgence est constitué de deux états, et non d'un indicateur `isEmergency`
protégé par chaque transition normale. Tant que la machine se trouve dans
`flashingOn` ou `flashingOff`, la transition `CYCLE` normale n'existe pas. Il n'y a
rien à ignorer et aucun moyen de faire avancer accidentellement le cycle normal
pendant une urgence.

### Les compteurs vivent dans le contexte

`switches` et `emergencies` sont des champs de contexte mis à jour par `assign`. Ils
ne changent pas quelles transitions sont légales ; ce ne sont donc pas des états. La
page peut les afficher sans donner à la machine une seconde source de vérité.

## Essayez sur la page interactive

- Observez le premier cycle sans rien toucher : c'est l'horloge qui le fait avancer.
- Appuyez sur **NEXT PHASE** pour sauter une étape ; le compteur `switches`
  s'incrémente.
- Appuyez sur **EMERGENCY** depuis n'importe quelle phase et observez l'alternance de
  la lampe orange.
- Appuyez sur **RECOVER** pour revenir à `red` avec le cycle automatique rétabli.

L'accordéon `Machine config` en haut de la page montre le JSON exact exécuté par
l'interpréteur.

## Lisez le code

- [Page interactive](/machines/traffic-light)
- [Source de la machine](https://github.com/chlbri/app/blob/main/packages/machines/src/machines/traffic-light/traffic-light.fsm.ts)
- Concepts associés : [`after`](/docs/time), [Étiquettes](/docs/tags),
  [États](/docs/states)
