---
title: 'Machine à café'
summary:
  "Une recette est un parcours imbriqué : mouture, extraction et versement à
  l'intérieur d'un état parent qui possède l'annulation."
group: machines
order: 3
machine: coffee
tags:
  - états-imbriqués
  - hiérarchie
  - after
  - gardes
---

## L'idée

Préparer du café n'est pas une seule action. C'est une petite recette avec un ordre :
moudre, extraire, verser. La machine à café modélise cet ordre avec un **état
composé** :

<figure style="margin:1.5rem 0">
<svg xmlns="http://www.w3.org/2000/svg" id="diagram-coffee" role="img" viewBox="0 0 540 200" style="display:block;width:100%;height:auto">
<title>Machine à café : brewing avec grinding, extracting et pouring</title>
<style>
#diagram-coffee text { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
#diagram-coffee .box { fill: var(--color-mono-panel, #2e2f28); stroke: var(--color-mono-line, #49483e); stroke-width: 1.6; }
#diagram-coffee .inner { fill: var(--color-mono-bg, #272822); stroke: var(--color-mono-line, #49483e); stroke-width: 1.6; }
#diagram-coffee .state { fill: var(--color-mono-fg, #f8f8f2); font-size: 15px; font-weight: 600; }
#diagram-coffee .small { fill: var(--color-mono-fg, #f8f8f2); font-size: 13px; font-weight: 600; }
#diagram-coffee .event { fill: var(--color-mono-orange-light, #ffb86c); font-size: 11px; font-weight: 600; letter-spacing: 0.06em; }
#diagram-coffee .flow { fill: none; stroke: var(--color-mono-comment, #a09c88); stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; }
#diagram-coffee .arrow { fill: var(--color-mono-comment, #a09c88); }
#diagram-coffee .note { fill: var(--color-mono-comment, #a09c88); font-size: 12px; }
#diagram-coffee .code { fill: var(--color-mono-fg, #f8f8f2); font-size: 12.5px; }
#diagram-coffee .accent { fill: var(--color-mono-orange-light, #ffb86c); font-size: 12.5px; }
</style>
<defs>
<marker id="diagram-coffee-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
<path class="arrow" d="M0,0 L10,5 L0,10 Z"/>
</marker>
</defs>
<rect class="box" x="190" y="20" width="160" height="48" rx="10"/><text class="state" x="270.0" y="44.0" text-anchor="middle" dominant-baseline="central">brewing</text>
<rect class="box" x="20" y="130" width="140" height="48" rx="10"/><text class="state" x="90.0" y="154.0" text-anchor="middle" dominant-baseline="central">grinding</text>
<rect class="box" x="200" y="130" width="140" height="48" rx="10"/><text class="state" x="270.0" y="154.0" text-anchor="middle" dominant-baseline="central">extracting</text>
<rect class="box" x="380" y="130" width="140" height="48" rx="10"/><text class="state" x="450.0" y="154.0" text-anchor="middle" dominant-baseline="central">pouring</text>
<path class="flow" d="M 270 68 V 95 H 90"/>
<path class="flow" d="M 270 95 H 450"/>
<path class="flow" d="M 90 95 V 126" marker-end="url(#diagram-coffee-arrow)"/>
<path class="flow" d="M 270 95 V 126" marker-end="url(#diagram-coffee-arrow)"/>
<path class="flow" d="M 450 95 V 126" marker-end="url(#diagram-coffee-arrow)"/></svg>
</figure>

Les états enfants n'existent que tant que `brewing` est actif. Annuler l'infusion
quitte le parent, ce qui sort des trois états et annule tout minuteur en attente.
C'est l'exemple le plus limpide de hiérarchie de la galerie.

La tasse a une seconde vie, plus modeste : elle peut être pleine, retirée du plateau,
puis revenue vide après un délai.

## Les états

| État                 | Signification                                                     |
| -------------------- | ----------------------------------------------------------------- |
| `off`                | Éteinte.                                                          |
| `ready`              | Au repos, les réservoirs peuvent contenir de l'eau et des grains. |
| `brewing` (composé)  | Une recette est en cours.                                         |
| `brewing.grinding`   | Mouture des grains (1 s).                                         |
| `brewing.extracting` | Passage de l'eau à travers la mouture (1,4 s).                    |
| `brewing.pouring`    | Remplissage de la tasse (0,9 s).                                  |
| `drinking`           | La tasse est retirée du plateau (3 s).                            |
| `cleaning`           | Cycle de détartrage (2 s).                                        |
| `maintenance`        | Plus d'eau ou de grains ; un réapprovisionnement est nécessaire.  |

## Les événements

| Événement  | Signification                                                     |
| ---------- | ----------------------------------------------------------------- |
| `POWER`    | Bascule entre `off` et `ready`, ou abandonne pour passer à `off`. |
| `ESPRESSO` | Démarre une recette d'espresso si les réservoirs le permettent.   |
| `LATTE`    | Démarre une recette de latte si les réservoirs le permettent.     |
| `CLEAN`    | Démarre le cycle de nettoyage.                                    |
| `CANCEL`   | Abandonne l'infusion ou le cycle de nettoyage en cours.           |
| `RESTOCK`  | Remplit l'eau et les grains.                                      |
| `DRINK`    | Retire une tasse pleine du plateau.                               |

## Flux : préparer un espresso

1. `ready` reçoit `ESPRESSO`. La garde `canBrew` vérifie `water >= 1` et
   `beans >= 1`.
2. L'action `espresso` définit la recette, remplit la tasse comme `empty`, lui donne
   un ton `dark` et consomme une unité d'eau et de grains.
3. La machine entre dans `brewing`, qui entre automatiquement dans `grinding`.
4. `after GRIND` (1 s) cible `/brewing/extracting` ; `after EXTRACT` (1,4 s) cible
   `/brewing/pouring` ; `after POUR` (0,9 s) cible `/ready` et exécute `finish`.
5. `finish` marque la tasse comme `full`, incrémente le compteur de tasses et écrit
   un message basé sur le ton de la recette.

Un latte suit le même chemin avec `recipe: 'latte'` et une tasse claire.

## Flux : annuler en cours d'infusion

1. `CANCEL` est déclaré sur le **parent** `brewing`, pas sur chaque enfant. Il cible
   `/ready` et exécute `discard` puis `shakeCup`.
2. Quitter `brewing` sort de l'enfant actif (`grinding`, `extracting` ou `pouring`)
   et annule son minuteur en attente.
3. La tasse est vidée, la galette de café est jetée, et le compteur de secousses
   s'incrémente pour que la page puisse animer la tasse.

C'est le bénéfice de la hiérarchie : une seule transition d'annulation couvre trois
phases.

## Flux : boire et le retour de la tasse

1. `ready` accepte `DRINK` uniquement quand la garde `cupFull` passe.
2. Il entre dans `drinking` et exécute `drink`, qui met la tasse à `none`.
3. Après 3 secondes (`RETURN`), la machine revient à `ready` et met la tasse à
   `empty`.
4. `POWER` pendant `drinking` renvoie aussi la tasse puis éteint la machine, de sorte
   que la tasse n'est jamais laissée en suspens.

## Flux : rupture de stock et nettoyage

- Si `ESPRESSO` ou `LATTE` échoue à `canBrew`, le repli entre dans `maintenance` et
  écrit un message. `RESTOCK` remplit les deux réservoirs et revient à `ready`.
- `CLEAN` entre dans `cleaning`, attend 2 secondes (`WASH`) et revient à `ready` avec
  un message. `CANCEL` est également accepté pendant le nettoyage.

## Mécanismes de statechart

### Les états composés comme parcours

`brewing` a son propre `initial: 'grinding'` et ses propres enfants. Le parent est
actif tout le temps, donc ses transitions `CANCEL` et `POWER` restent disponibles
depuis chaque enfant.

### Des cibles absolues

Les transitions des enfants utilisent des chemins complets : `/brewing/extracting`,
`/brewing/pouring`. Il n'y a aucune ambiguïté sur le parent auquel appartient la
destination.

### Des gardes avant que les ressources soient consommées

`canBrew` s'exécute avant que `espresso` ou `latte` décrémente les réservoirs. Une
garde qui échoue ne peut pas consommer d'eau ni de grains. Le repli de maintenance
est un candidat distinct, il ne s'exécute donc que lorsque la garde échoue.

### Les délais sont des durées de phase

Chaque enfant de l'infusion possède un délai `after`. Les délais se lisent comme une
recette : 1000 ms, 1400 ms, 900 ms. La page ne planifie rien ; elle affiche la phase
dans laquelle se trouve la machine.

## Essayez sur la page interactive

- Préparez un espresso et observez les trois sous-phases.
- Annulez après la première phase : la machine revient à `ready` et le minuteur en
  attente disparaît.
- Buvez la tasse pleine, puis regardez-la revenir vide après 3 secondes.
- Appuyez sur `ESPRESSO` après assez d'infusions pour épuiser les réservoirs : la
  machine bifurque vers `maintenance`. Réapprovisionnez et réessayez.

## Lisez le code

- [Page interactive](/machines/coffee)
- [Source de la machine](https://github.com/chlbri/app/blob/main/docs/tan-react/src/routes/machines/coffee/-machine.ts)
- Concepts associés : [Hiérarchie et états imbriqués](/docs/hierarchy),
  [Gardes](/docs/guards), [`after`](/docs/time)
