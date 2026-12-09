# Plan d'action — Éditeur Canvas 2D piloté par une machine (inception)

> **Architecture cible : zéro React dans la lib.** L'éditeur est lui-même une machine
> à états `@bemedev/app`. Son contexte porte le contrat source, le document du graphe
> (états, transitions), le layout calculé, les routes, la sélection, le viewport,
> l'interaction et l'historique. Le canvas **s'abonne au service** et rend
> `service.state.context`. C'est une inception : une machine à états qui édite des
> machines à états.
>
> Aucun state React, aucun composant React, aucun moteur de graphe externe. Le canvas
> utilise uniquement l'API Canvas 2D du navigateur.

---

## 0. Résumé exécutif

| Élément             | Décision                                                                                        |
| ------------------- | ----------------------------------------------------------------------------------------------- |
| But                 | Éditer visuellement une machine `@bemedev/app` sur un canevas                                   |
| Entrée              | **`Contract`** `@bemedev/app-contract` : le graphe en est dérivé                                |
| Forme               | Package `@bemedev/app-editor`, TypeScript vanilla                                               |
| Rendu graphe        | **Canvas 2D** (`CanvasRenderingContext2D`)                                                      |
| Source de vérité    | **Machine d'édition** `@bemedev/app` (inception)                                                |
| État éditable       | `service.state.context.document`, interne, dérivé du contrat                                    |
| Sortie              | **Nouveau `Contract`** à chaque modification (`onChange`)                                       |
| Canvas              | Abonné au service ; rend le contexte ; ne stocke rien                                           |
| Layout / arêtes     | **100 % automatiques** : layout + routage éditeur, segments droits à coins arrondis             |
| Navigation          | **Drill-down** par conteneur, breadcrumb fourni par l'hôte                                      |
| Panneaux UI         | **Aucun dans la lib** : toolbar/inspecteur/breadcrumb construits par l'hôte                     |
| React               | **Aucun** dans la lib                                                                           |
| Dépendances runtime | `@bemedev/app`, `@bemedev/app-contract`, `@bemedev/typings`                                     |
| Simulation          | Service séparé qui interprète la config éditée                                                  |
| Périmètre v0.1      | atomique, composé, parallèle, `on`/`after`/`always`, gardes, actions, import/export, simulation |
| Hors périmètre v0.1 | drag libre, panneaux fournis par la lib, acteurs éditables, minimap, marquee, copier/coller     |
| Effort              | ~12–17 j pour le MVP, ~17–23 j avec simulation + intégration                                    |
| Résultat            | Éditeur vanilla + route de démonstration dans `graph-app`, `reactflow` supprimé                 |

**Budget de taille visé**

| Partie                      | Budget gzip |
| --------------------------- | ----------- |
| Cœur + machine d'édition    | < 12 Ko     |
| Canvas renderer             | < 10 Ko     |
| Total (hors `@bemedev/app`) | < 22 Ko     |

---

## 1. Objectif et principes

### 1.1 Objectif

Construire, valider, exporter et simuler une machine `@bemedev/app` depuis un
canevas, avec une lib réutilisable dans n'importe quel environnement TypeScript.

### 1.2 Principes non négociables

1. **Une seule source de vérité** : la machine d'édition.
2. **Le canvas ne stocke aucun état** : il lit `service.state.context` et dessine.
3. **Les interactions sont des événements** envoyés à la machine.
4. **Aucun React** : ni dans le rendu, ni dans les dépendances de la lib.
5. **Aucun moteur de graphe externe** : Canvas 2D + mathématiques maison.
6. **L'IR est sérialisable** : le document vit dans le contexte de la machine.
7. **La machine d'édition est synchrone** : les pointer events sont traités
   immédiatement.
8. **L'inception est explicite** : la machine d'édition manipule la config d'une
   autre machine.
9. **Le contrat est l'entrée** : le graphe est dérivé de `contract.config`.
10. **La géométrie est calculée** : aucun waypoint d'arête saisi par l'utilisateur.
11. **Le layout est automatique** : l'éditeur place les nœuds et route les arêtes
    pour garantir l'espacement et la lisibilité.
12. **La sortie publique est un contrat** : chaque modification produit un nouveau
    `Contract` ; le `MachineDocument` reste interne.
13. **Navigation drill-down** : un seul niveau de conteneur est affiché à la fois ;
    le breadcrumb permet de remonter.

### 1.3 Non-objectifs v0.1

- Remplacer XState ou supporter son format.
- Exécuter du code arbitraire (actions/guards restent des noms).
- Collaboration temps réel.
- Édition des acteurs (`children`/`emitters`) : préservés en JSON brut.
- Mini-map, marquee, copy/paste de sous-arbres.
- Accessibilité canvas complète : fallback DOM + édition via l'UI hôte.
- Fournir une toolbar, un inspecteur ou un breadcrumb dans la lib.

---

## 2. Décisions structurantes

| ID  | Décision                | Recommandation                                                        |
| --- | ----------------------- | --------------------------------------------------------------------- |
| D1  | Nom du package          | **`@bemedev/app-editor`**                                             |
| D2  | Rendu graphe            | **Canvas 2D**                                                         |
| D3  | Source de vérité        | **Machine d'édition `@bemedev/app`**                                  |
| D4  | Emplacement du document | **`context.document` interne** ; non exposé comme API principale      |
| D5  | Identité des nœuds      | **`id` stable + `name` séparé**                                       |
| D6  | État initial            | **point + flèche courbe, style Stately**                              |
| D7  | Layout                  | **automatique + layered maison**                                      |
| D8  | React                   | **aucun**                                                             |
| D9  | Panneaux                | **aucun dans la lib** ; UI hôte uniquement                            |
| D10 | Validation              | **règles pures + `createMachine` en filet**                           |
| D11 | Mode machine            | **`sync: true`**                                                      |
| D12 | Simulation              | **service séparé**                                                    |
| D13 | Historique              | **dans `context.history`**                                            |
| D14 | Interactions            | **états `connecting` / `panning` (pas de drag libre)**                |
| D15 | Entrée                  | **`Contract`**, pas une config brute                                  |
| D16 | Géométrie               | **calculée par layout + router**, jamais saisie                       |
| D17 | Arêtes                  | **orthogonales à coins arrondis, pills, ports choisis par l'éditeur** |
| D18 | Modèle visuel           | **Stately** : grille sombre, nœuds, pills d'événements                |
| D19 | Sortie                  | **Nouveau `Contract`** à chaque modification                          |
| D20 | Navigation              | **drill-down** par conteneur, breadcrumb hôte                         |

### D2 — Pourquoi Canvas 2D

**Avantages**

- Une seule surface de rendu, pas de milliers de nœuds DOM.
- Pan/zoom natifs via `ctx.translate/scale`.
- Contrôle total du style, du LOD et du culling.
- Aucune dépendance de graphe.
- Le canvas ne fait que la taille du viewport : pas de « monde » DOM géant.
- Testable via des fonctions de dessin pures + mock de contexte.

**Contraintes et parades**

| Contrainte                 | Parade                                      |
| -------------------------- | ------------------------------------------- |
| Pas d'accessibilité native | Arbre DOM caché + UI hôte clavier           |
| Hit-testing manuel         | Fonctions pures + tests                     |
| Texte à mesurer/wrapper    | Helpers `measureText`, `wrapText`, ellipsis |
| Pas de focus natif         | UI hôte HTML + `tabIndex` sur le canvas     |
| Tests de rendu             | Mock de contexte + e2e Playwright           |
| Netteté HiDPI              | `devicePixelRatio` + redimensionnement      |
| Perf si redraw total       | Culling + `requestAnimationFrame`           |

### D3 — Pourquoi une machine d'édition

L'éditeur est un système à modes : sélection, connexion, pan, édition. Ces modes sont
exactement des états. Une machine `@bemedev/app` apporte :

- des transitions explicites et déterministes ;
- des actions pures et testables sans DOM ;
- un historique naturel dans le contexte ;
- une séparation nette entre logique et rendu ;
- la réutilisation de l'outillage existant (`createMachine`, `interpret`,
  `@bemedev/app-cli`, `app.gen.ts`).

### D4 — Pourquoi le document dans le contexte

Le contexte de la machine contient le contrat source, `MachineDocument` et les
résultats de layout/routage. La machine est la seule à modifier le document, via des
actions. Le canvas et l'UI hôte ne font que le lire. Cela évite :

- les synchronisations bidirectionnelles ;
- les copies de state React ;
- les mutations cachées du canvas ;
- les désynchronisations entre inspecteur et rendu.

---

## 3. Architecture cible

```mermaid
flowchart TB
    subgraph Input["Entrées"]
        Contract["Contract"]
        P["Pointer / Wheel / Keyboard"]
        Host["UI hôte<br/>toolbar, inspecteur, breadcrumb"]
    end

    subgraph Editor["@bemedev/app-editor"]
        M["Machine d'édition<br/>(inception)"]
        Ctx["context:<br/>contract, document, focus,<br/>layout, routes, selection,<br/>viewport, interaction,<br/>history, diagnostics"]
        Renderer["Canvas renderer"]
        Conv["toContract"]
    end

    subgraph Sim["Simulation"]
        SimSvc["Simulation service"]
        Interp["@bemedev/app interpreter"]
    end

    Contract -->|"fromContract"| M
    P -->|"service.send(event)"| M
    Host -->|"service.send(event)"| M
    M --> Ctx
    M -->|"subscribe(state)"| Renderer
    M -->|"subscribe(state)"| Host
    Renderer -->|"draw(context)"| Canvas["&lt;canvas&gt;"]
    Ctx -->|"document"| Conv
    Conv -->|"onChange(contract)"| Host
    Ctx -->|"document"| Conv2["toMachineConfig"]
    Conv2 --> SimSvc
    SimSvc --> Interp
    SimSvc -->|"active paths"| Renderer
```

### 3.1 Arborescence du package

```
packages/editor/
  package.json
  tsconfig.json
  vite.config.ts
  README.md
  src/
    index.ts
    machine/
      editor.machine.ts
      editor.types.ts
      editor.context.ts
      editor.actions.ts
      editor.guards.ts
      editor.events.ts
      editor.selectors.ts
      index.ts
    core/
      types.ts
      constants.ts
      ids.ts
      paths.ts
      schema.ts
      normalize.ts
      fromContract.ts
      fromConfig.ts
      toConfig.ts
      toContract.ts
      focus.ts
      validate.ts
      serialize.ts
      codegen.ts
      layout/
        types.ts
        simple.ts
        layered.ts
        index.ts
      routing/
        types.ts
        orthogonal.ts
        labels.ts
        index.ts
      index.ts
    geometry/
      types.ts
      constants.ts
      rects.ts
      anchors.ts
      edges.ts
      viewport.ts
      hitTest.ts
      index.ts
    canvas/
      CanvasView.ts
      draw/
        grid.ts
        compound.ts
        nodes.ts
        edges.ts
        labels.ts
        selection.ts
        connection.ts
      theme.ts
      index.ts
    simulation/
      engine.ts
      options.ts
      highlight.ts
      index.ts
  tests/
    machine/
    core/
    geometry/
    canvas/
```

### 3.2 Exports

```jsonc
// package.json (extrait)
{
  "name": "@bemedev/app-editor",
  "type": "module",
  "exports": {
    ".": { "import": "./lib/index.js", "types": "./lib/index.d.ts" },
    "./machine": {
      "import": "./lib/machine/index.js",
      "types": "./lib/machine/index.d.ts",
    },
    "./canvas": {
      "import": "./lib/canvas/index.js",
      "types": "./lib/canvas/index.d.ts",
    },
    "./simulation": {
      "import": "./lib/simulation/index.js",
      "types": "./lib/simulation/index.d.ts",
    },
  },
  "peerDependencies": {
    "@bemedev/app": "workspace:^",
    "@bemedev/app-contract": "workspace:^",
    "@bemedev/typings": "catalog:",
  },
}
```

**Règle d'or** : aucun sous-chemin n'importe React, Vue, Svelte ou un moteur de
graphe. `./canvas` n'importe que des APIs navigateur standard.

---

## 4. L'inception : la machine d'édition

### 4.1 Entrée : le contrat

L'éditeur reçoit un **`Contract`** (`@bemedev/app-contract`) :

```ts
import { createEditor } from '@bemedev/app-editor';

const editor = createEditor({
  container: document.querySelector('.editor')!,
  contract,
});
```

- `contract.config` produit le graphe initial.
- `contract.types` / `contract.options` alimentent les suggestions et la validation
  quand ils sont disponibles à l'exécution.
- Un `schema` optionnel complète les noms non introspectables (actions, guards,
  delays non utilisés dans la config).
- Le contrat d'origine n'est **jamais muté**. L'éditeur travaille sur une projection
  éditable (`MachineDocument`) et produit un **nouveau `Contract`** à chaque
  modification (`onChange`).

La machine d'édition contient le contrat source, le document éditable et les
résultats calculés :

```ts
type EditorContext = {
  /** Contrat fourni en entrée. */
  sourceContract: Contract;
  /** Projection éditable du contrat. */
  document: MachineDocument;
  /** Layout calculé (rects absolus). */
  layout: LayoutResult;
  /** Routes calculées des arêtes. */
  routes: Map<string, RoutedEdge>;
  /** Sélection courante. */
  selection: Selection;
  /** Pan/zoom. */
  viewport: Viewport;
  /** Conteneur actuellement focalisé (drill-down). */
  focusId: string;
  /** Chemin des ancêtres pour le breadcrumb. */
  focusPath: string[];
  /** Mode d'interaction courant. */
  interaction: Interaction;
  /** Undo/redo. */
  history: { past: MachineDocument[]; future: MachineDocument[] };
  /** Diagnostics dérivés. */
  diagnostics: Diagnostic[];
};
```

**Conséquence** : le document ne contient **aucune position**. Le layout et le
routage sont des fonctions pures recalculées après chaque modification structurelle.

### 4.2 États

```mermaid
stateDiagram-v2
    [*] --> idle
    idle --> connecting: connect
    connecting --> idle: end / cancel
    idle --> panning: pan
    panning --> idle: end / cancel
```

| État         | Événements                                               | Rôle                      |
| ------------ | -------------------------------------------------------- | ------------------------- |
| `idle`       | commandes, `SELECT`, `SET_VIEWPORT`, `UNDO` / `REDO`     | Édition et sélection      |
| `connecting` | `START_CONNECT`, `CONNECT_MOVE`, `END_CONNECT`, `CANCEL` | Création d'une transition |
| `panning`    | `START_PAN`, `PAN_MOVE`, `END_PAN`, `CANCEL`             | Déplacement du viewport   |

- `idle` : sélection, commandes de document, édition, import/export.
- `connecting` : création d'une transition (topologie) ; `CONNECT_MOVE` met à jour la
  cible survolée ; `END_CONNECT` ajoute la transition. **Le chemin de l'arête n'est
  jamais dessiné par l'utilisateur** : il est calculé par le routeur.
- `panning` : déplacement du viewport ; `PAN_MOVE` met à jour `viewport`.

> Le drag libre de nœuds est **désactivé en v0.1** : le layout possède les positions.
> Un état `dragging` pourra être ajouté plus tard avec un drag contraint et un
> re-routage automatique.

### 4.3 Événements

| Événement            | Payload                         | Effet                          |
| -------------------- | ------------------------------- | ------------------------------ |
| `ADD_STATE`          | `{ state }`                     | Ajoute un état                 |
| `UPDATE_STATE`       | `{ stateId, patch }`            | Met à jour un état             |
| `DELETE_STATES`      | `{ stateIds }`                  | Supprime en cascade            |
| `SET_INITIAL`        | `{ parentId, childId }`         | Définit l'initial              |
| `SET_PARENT`         | `{ stateId, parentId }`         | Reparente                      |
| `ADD_TRANSITION`     | `{ transition }`                | Ajoute une arête               |
| `UPDATE_TRANSITION`  | `{ transitionId, patch }`       | Met à jour une arête           |
| `DELETE_TRANSITIONS` | `{ transitionIds }`             | Supprime des arêtes            |
| `REORDER_TRANSITION` | `{ transitionId, direction }`   | Réordonne                      |
| `SELECT`             | `{ stateIds?, transitionIds? }` | Sélectionne                    |
| `CLEAR_SELECTION`    | `{}`                            | Désélectionne                  |
| `SET_VIEWPORT`       | `{ viewport }`                  | Pan/zoom                       |
| `FOCUS_CONTAINER`    | `{ stateId }`                   | Entre dans un conteneur        |
| `FOCUS_PARENT`       | `{}`                            | Remonte d'un niveau            |
| `SET_FOCUS`          | `{ stateId }`                   | Focus direct via breadcrumb    |
| `CANCEL`             | `{}`                            | Annule l'interaction           |
| `START_CONNECT`      | `{ sourceId, point }`           | Entre en `connecting`          |
| `CONNECT_MOVE`       | `{ point, targetId? }`          | Met à jour la preview          |
| `END_CONNECT`        | `{}`                            | Crée la transition             |
| `START_PAN`          | `{ point }`                     | Entre en `panning`             |
| `PAN_MOVE`           | `{ point }`                     | Déplace le viewport            |
| `END_PAN`            | `{}`                            | Termine le pan                 |
| `UNDO` / `REDO`      | `{}`                            | Historique                     |
| `SET_DOCUMENT`       | `{ document }`                  | Import/reset                   |
| `SET_CONTRACT`       | `{ contract }`                  | Réinitialise depuis un contrat |
| `REFLOW`             | `{}`                            | Recalcule layout + routes      |
| `VALIDATE`           | `{}`                            | Recalcule les diagnostics      |

### 4.4 Actions et guards

Actions (pures, dans `editor.actions.ts`) :

```ts
addState(context, event): EditorContext;
updateState(context, event): EditorContext;
deleteStates(context, event): EditorContext;
setInitial(context, event): EditorContext;
setParent(context, event): EditorContext;
addTransition(context, event): EditorContext;
updateTransition(context, event): EditorContext;
deleteTransitions(context, event): EditorContext;
reorderTransition(context, event): EditorContext;
select(context, event): EditorContext;
setViewport(context, event): EditorContext;
focusContainer(context, event): EditorContext;
focusParent(context): EditorContext;
setFocus(context, event): EditorContext;
startConnect(context, event): EditorContext;
connectMove(context, event): EditorContext;
commitConnect(context, event): EditorContext;
startPan(context, event): EditorContext;
panMove(context, event): EditorContext;
undo(context): EditorContext;
redo(context): EditorContext;
setContract(context, event): EditorContext;
setDocument(context, event): EditorContext;
reflow(context): EditorContext;
recomputeDiagnostics(context): EditorContext;
```

Guards :

```ts
canUndo(context): boolean;
canRedo(context): boolean;
hasSelection(context): boolean;
isValidInitial(context, event): boolean;
isValidParent(context, event): boolean;
canConnect(context): boolean;
```

Règles :

- Chaque action retourne un **patch de contexte** (`Partial<EditorContext>`),
  appliqué par les helpers `assign` / `batch` de `@bemedev/app`. Les helpers de
  `editor.actions.ts` restent purs et testables.
- Les actions de document poussent une entrée d'historique, sauf `connectMove`,
  `panMove`, `setViewport` et `reflow`.
- `deleteStates` supprime les enfants et les transitions connectées.
- `setParent` met à jour la hiérarchie ; le layout recalcule toutes les positions.
- `reflow` recalcule `layout` et `routes` après chaque modification structurelle.
- `recomputeDiagnostics` est appelé après chaque commit de document.
- **Aucune action ne modifie une position saisie** : le layout est la seule source de
  géométrie.

### 4.5 Configuration de la machine

```ts
// machine/editor.machine.ts
import { createMachine } from '@bemedev/app';
import { type } from '@bemedev/typings';

import { contextSchema } from './editor.context';
import { eventsMap } from './editor.events';

export const editorMachine = createMachine(
  'editor',
  {
    initial: 'idle',
    states: {
      idle: {
        on: {
          ADD_STATE: { actions: 'addState' },
          UPDATE_STATE: { actions: 'updateState' },
          DELETE_STATES: { actions: 'deleteStates' },
          SET_INITIAL: { actions: 'setInitial' },
          SET_PARENT: { actions: 'setParent' },
          ADD_TRANSITION: { actions: 'addTransition' },
          UPDATE_TRANSITION: { actions: 'updateTransition' },
          DELETE_TRANSITIONS: { actions: 'deleteTransitions' },
          REORDER_TRANSITION: { actions: 'reorderTransition' },
          SELECT: { actions: 'select' },
          CLEAR_SELECTION: { actions: 'clearSelection' },
          SET_VIEWPORT: { actions: 'setViewport' },
          FOCUS_CONTAINER: { actions: 'focusContainer' },
          FOCUS_PARENT: { actions: 'focusParent' },
          SET_FOCUS: { actions: 'setFocus' },
          SET_DOCUMENT: { actions: 'setDocument' },
          VALIDATE: { actions: 'validate' },
          UNDO: { actions: 'undo' },
          REDO: { actions: 'redo' },

          SET_CONTRACT: { actions: 'setContract' },
          REFLOW: { actions: 'reflow' },
          START_CONNECT: { target: 'connecting', actions: 'startConnect' },
          START_PAN: { target: 'panning', actions: 'startPan' },
        },
      },

      connecting: {
        on: {
          CONNECT_MOVE: { actions: 'connectMove' },
          END_CONNECT: { target: 'idle', actions: 'commitConnect' },
          CANCEL: { target: 'idle', actions: 'cancelConnect' },
        },
      },

      panning: {
        on: {
          PAN_MOVE: { actions: 'panMove' },
          END_PAN: { target: 'idle' },
          CANCEL: { target: 'idle' },
        },
      },
    },
  },
  { sync: true, context: contextSchema, eventsMap },
);
```

### 4.6 Création et cycle de vie du service

```ts
import { interpret } from '@bemedev/app';

const service = interpret(
  editorMachine.provideOptions(({ assign, batch }) => ({
    actions: {
      // Les helpers purs reçoivent (context, event) et retournent un patch.
      addState: batch(
        assign(state => addState(state.context, state.event)),
        assign(state => reflow(state.context)),
        assign(state => recomputeDiagnostics(state.context)),
      ),
      // ...
      reflow: assign(state => reflow(state.context)),
    },
    guards: {
      canUndo: state => canUndo(state.context),
      // ...
    },
  })),
  { context: initialContext(contract) },
);

service.start();

// Le canvas s'abonne ; l'UI hôte peut aussi s'abonner au même service.
const subscription = service.subscribe(state => {
  renderer.draw(state.context);
});

// À chaque commit du document, produire un nouveau contrat :
onChange?.(toContract(service.state.context.document, contract));

// Fin de vie :
subscription.unsubscribe(); // ou subscription.close()
service.stop();
service.dispose();
```

### 4.7 Pourquoi `sync: true`

- Les pointer events doivent être traités immédiatement, sans `await`.
- Les actions sont pures et rapides (mises à jour immuables).
- Le canvas coalesce les redraws via `requestAnimationFrame`.
- Un compilateur/typage strict empêche les actions asynchrones dans la machine
  d'édition.

### 4.8 Drill-down et arêtes inter-niveaux

Le canvas ne rend **qu'un niveau à la fois** : les enfants directs du conteneur
`focusId`.

- `focusPath` contient les ancêtres (`['root', 'signIn']`) pour le breadcrumb.
- Double-clic sur un état `compound` → `FOCUS_CONTAINER`.
- Breadcrumb / bouton retour → `SET_FOCUS` / `FOCUS_PARENT`.
- Une arête dont la source et la cible sont dans le niveau focalisé est routée
  normalement.
- Une arête qui **sort** du conteneur focalisé est dessinée comme un **stub** vers la
  frontière du conteneur, avec sa pill d'événement ; la cible réelle est indiquée
  dans l'UI hôte.
- Au niveau parent, le conteneur est un nœud unique : ses transitions entrantes et
  sortantes y sont agrégées.
- Une transition vers un état d'un autre niveau se crée via l'inspecteur hôte
  (source/cible/événement), pas par un drag hors du canvas courant.

### 4.9 Inception : ce qui est « machine » et ce qui est « donnée »

- Le **contrat** est l'entrée : `contract.config` décrit la machine à éditer.
- La **machine d'édition** est statique (config `createMachine`).
- Le **document édité** est une projection dynamique du contrat, dans
  `context.document` ; il reste interne.
- Le **layout** et les **routes** sont des fonctions pures dérivées du document.
- La **sortie publique** est un nouveau `Contract` produit par `toContract` à chaque
  modification.
- La **machine simulée** est construite à partir de `context.document` par un service
  séparé (voir §10).
- L'inception : une machine à états édite le contrat d'une autre machine.
- On n'essaie pas de créer dynamiquement une machine enfant `@bemedev/app` pour
  chaque document : la config d'une machine enfant doit être connue à la
  construction. La simulation reste dans un service dédié, recréé à chaque changement
  de document. de document.

---

## 5. Modèle de données (IR)

```ts
// core/types.ts

export type StateKind = 'atomic' | 'compound' | 'parallel';

export type GraphState = {
  /** Identité technique stable, jamais dérivée du nom. */
  id: string;
  /** Clé dans `parent.states` de la config machine. */
  name: string;
  /** Parent technique ; `null` pour la racine. */
  parentId: string | null;
  kind: StateKind;
  /** Uniquement pour compound (et la racine). */
  initialChildId?: string;

  /** Aucune position : le layout calcule les rects. */

  entry: string[];
  exit: string[];
  tags: string[];

  /** Préservé tel quel, non édité en v0.1. */
  activities?: unknown;
  /** Préservé tel quel, non édité en v0.1. */
  actors?: unknown;
};

export type TransitionKind = 'on' | 'after' | 'always';

export type GuardRef = string | { and: GuardRef[] } | { or: GuardRef[] };

export type GraphTransition = {
  id: string;
  sourceId: string;
  /** `undefined` = transition interne (actions sans cible). */
  targetId?: string;
  kind: TransitionKind;
  /** `kind === 'on'`. */
  event?: string;
  /** `kind === 'after'` : nom du delay, pas une durée. */
  delay?: string;
  guards: GuardRef[];
  actions: string[];
  /** Ordre sémantique dans le tableau de transitions. */
  order: number;
};

export type MachineSchema = {
  events: string[];
  actions: string[];
  guards: string[];
  delays: string[];
  tags: string[];
  /** Source TS brute du 3e argument de createMachine. */
  typesSource?: string;
};

export type MachineDocument = {
  version: 1;
  meta: { name: string; strict?: boolean; longRuns?: boolean };
  schema: MachineSchema;
  states: GraphState[];
  transitions: GraphTransition[];
};

export type Diagnostic = {
  severity: 'error' | 'warning';
  code: string;
  message: string;
  stateId?: string;
  transitionId?: string;
  path?: string;
};
```

### 5.1 Invariants

- Racine virtuelle : `id = ROOT_ID`, `kind = 'compound'`, `parentId = null`,
  `name = ''`.
- Tout `parentId` pointe vers un `compound` ou `parallel`.
- Un `atomic` n'a aucun enfant.
- Un `compound` a un `initialChildId` vers un enfant direct.
- Un `parallel` n'a pas de `initialChildId`.
- `name` unique entre frères, non vide, sans `/`.
- `id` unique.
- Transitions vers des `id` existants.
- `order` unique par groupe `(sourceId, kind, event|delay)`.

### 5.2 Identifiants

- Création : `crypto.randomUUID()` si disponible, sinon
  `state_<timestamp>_<counter>`.
- Import d'une config brute : ids déterministes `s:<path>`.
- Export document : ids conservés.
- Export config : ids absents.
- Renommage : `name` change, `id` ne change pas.

---

## 6. Correspondance machine ↔ graphe

### 6.1 Table

| Concept `@bemedev/app` | Représentation graphe        | Remarques                   |
| ---------------------- | ---------------------------- | --------------------------- |
| Clé de `states`        | `GraphState.name`            | Unicité entre frères        |
| État atomique          | `kind: 'atomic'`             | Pas d'enfants               |
| État composé           | `kind: 'compound'` + enfants | `initialChildId`            |
| État parallèle         | `kind: 'parallel'` + enfants | Pas de `initial`            |
| `initial`              | point + flèche vers l'enfant | Pas un nœud machine         |
| `entry` / `exit`       | badges + inspecteur          | Tableaux de noms            |
| `tags`                 | badge + inspecteur           |                             |
| `activities`           | JSON brut                    | Préservé                    |
| `actors`               | JSON brut                    | Préservé, non édité         |
| `on.EVENT`             | arête `kind: 'on'`           | Une arête par entrée        |
| `after.DELAY`          | arête `kind: 'after'`        | `DELAY` est un nom          |
| `always`               | arête `kind: 'always'`       | Target obligatoire          |
| `target`               | `targetId`                   | Path reconstruit à l'export |
| `guards`               | `guards` de l'arête          | String ou `{and}`/`{or}`    |
| `actions`              | `actions` de l'arête         | Tableau de noms             |
| Transition sans target | arête interne pointillée     | `targetId` absent           |
| Self-transition        | boucle                       | `targetId === sourceId`     |
| `strict`, `__longRuns` | `meta`                       |                             |
| `eventsMap`, `context` | `schema.typesSource`         | Source brute optionnelle    |

### 6.2 Normalisation

Une transition peut être :

- une chaîne `'/loading'` ;
- un objet `{ target, actions, guards }` ;
- un tableau ordonné.

Chaque entrée devient une arête avec un `order` explicite. L'ordre est sémantique et
préservé à l'export.

### 6.3 Conteneurs et arêtes

- Le layout place les enfants à l'intérieur des conteneurs, avec des marges
  minimales.
- Le canvas dessine les fonds de conteneurs, puis les arêtes, puis les cartes.
- Une transition peut cibler un conteneur entier ou un enfant.
- Les arêtes internes sont routées dans le conteneur ; les arêtes inter-conteneurs
  traversent les frontières avec des ports dédiés.
- Aucune position n'est stockée dans le document.

### 6.4 Exemple

```ts
{
  initial: 'idle',
  states: {
    idle: {
      on: {
        START: [
          { guards: 'canStart', target: '/loading', actions: 'logStart' },
          '/error',
        ],
      },
    },
    loading: {
      after: { TIMEOUT: '/error' },
      always: [{ guards: 'isDone', target: '/success' }, '/error'],
      on: { SUCCESS: '/success' },
    },
    success: {},
    error: {},
  },
}
```

→ deux arêtes `START` ordonnées, une arête `after`, deux arêtes `always` ordonnées,
une arête `SUCCESS`.

---

## 7. Canvas view

### 7.1 API

```ts
// canvas/CanvasView.ts
export type CanvasView = {
  draw(context: EditorContext): void;
  scheduleDraw(): void;
  destroy(): void;
  fitView(): void;
  focusState(stateId: string): void;
};

export function createCanvasView(args: {
  canvas: HTMLCanvasElement;
  service: EditorService;
  theme?: Partial<EditorTheme>;
  options?: CanvasOptions;
}): CanvasView;
```

Le `CanvasView` :

- s'abonne à `service.subscribe` ;
- lit `service.state.context` ;
- redessine via `requestAnimationFrame` ;
- envoie des événements à `service.send` depuis les handlers pointer ;
- **ne stocke aucun document** et ne modifie jamais le contexte.

### 7.2 Surface et HiDPI

```ts
const dpr = window.devicePixelRatio || 1;
canvas.width = Math.floor(cssWidth * dpr);
canvas.height = Math.floor(cssHeight * dpr);
canvas.style.width = `${cssWidth}px`;
canvas.style.height = `${cssHeight}px`;
ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
```

À chaque frame :

```ts
ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
ctx.clearRect(0, 0, cssWidth, cssHeight);
ctx.save();
ctx.translate(viewport.x, viewport.y);
ctx.scale(viewport.zoom, viewport.zoom);

const { layout, routes, focusId } = context;
const level = visibleStates(context.document, focusId);

drawGrid(ctx, viewport);
drawContainerFrame(ctx, layout, focusId, theme);
drawInitialMarkers(ctx, layout, theme);
drawEdges(ctx, routes, theme);
drawNodes(ctx, level, layout, context, theme);
drawEdgeLabels(ctx, routes, theme);
drawSelection(ctx, context.selection, layout, theme);
drawConnectionPreview(ctx, context.interaction, theme);

ctx.restore();
```

`ResizeObserver` sur le conteneur → redimensionnement + `scheduleDraw`.

### 7.3 Boucle de rendu

Rendu à la demande, coalescé :

```ts
let raf = 0;
function scheduleDraw() {
  if (raf) return;
  raf = requestAnimationFrame(() => {
    raf = 0;
    draw(service.state.context);
  });
}
```

Déclencheurs : notification du service, simulation, resize, thème.

### 7.4 Ordre de dessin

1. Grille.
2. Fonds des conteneurs (triés par profondeur).
3. Arêtes.
4. Cartes des nœuds.
5. Badges et titres.
6. Labels d'arêtes.
7. Sélection / poignées.
8. Aperçu de connexion.

### 7.5 Layout engine (automatique, drill-down)

**Aucune position n'est stockée dans le document.**
`computeLayout(document, focusId)` retourne les rects des **enfants directs** du
conteneur focalisé :

```ts
type Rect = { x: number; y: number; width: number; height: number };

type LayoutResult = {
  rects: Map<string, Rect>;
  bounds: Rect;
  initialMarkers: InitialMarker[];
};
```

Algorithme `LayeredLayout` :

1. construire le sous-graphe des enfants directs de `focusId` et des transitions
   internes à ce niveau ;
2. condenser les cycles (SCC) pour obtenir un DAG ;
3. ranger les états par distance depuis l'état initial du niveau ;
4. ordonner chaque rang par barycentre (1–2 passes) ;
5. espacer avec des gaps minimaux et éviter les chevauchements ;
6. les états `compound`/`parallel` sont des **nœuds simples** à ce niveau ;
7. réserver la place du marqueur initial et des labels.

Les enfants d'un conteneur ne sont layoutés que lorsqu'on y entre (drill-down).

Le layout est **déterministe** : ordre stable basé sur le document, pas d'aléatoire.
Il est recalculé par `reflow` après chaque modification structurelle.

Constantes par défaut :

| Élément              | Valeur     |
| -------------------- | ---------- |
| État atomique        | `200 × 84` |
| En-tête de conteneur | `40`       |
| Padding              | `24`       |
| Gap horizontal       | `72`       |
| Gap vertical         | `56`       |
| Marge fitView        | `64`       |

Aucune lecture DOM pour la géométrie.

### 7.6 Nœuds (style Stately, drill-down)

- Carte arrondie, fond sombre, bordure fine, grande étiquette centrée.
- Badges discrets : kind, `entry`/`exit`, tags, activités.
- Un état `compound`/`parallel` affiche un badge « entrer » ; double-clic pour ouvrir
  son niveau.
- Marqueur initial : petit point + flèche courbe dessinés par le layout.
- Ports visibles au survol / à la sélection ; le routeur choisit les côtés.
- Hover : bordure plus claire ; sélection/actif : glow bleu (comme Stately).
- Erreur : bordure rouge + badge diagnostic.
- LOD :
  - zoom `< 0.4` : rectangles ;
  - `0.4–0.7` : titres ;
  - `> 0.7` : rendu complet.

### 7.7 Arêtes : segments droits + coins arrondis

**Style exact** : polyligne orthogonale (segments horizontaux/verticaux) avec **coins
arrondis** (fillets), comme Stately/XState. **Pas de Bézier.**

```ts
type Port = 'top' | 'right' | 'bottom' | 'left';

type RoutedEdge = {
  transitionId: string;
  /** Sommets de la polyligne orthogonale. */
  points: Point[];
  /** Rayon maximal des coins. */
  radius: number;
  label: { x: number; y: number; width: number; height: number };
  sourcePort: Port;
  targetPort: Port;
};

type EdgeRouter = {
  route(document: MachineDocument, layout: LayoutResult): Map<string, RoutedEdge>;
};
```

Dessin :

```ts
function strokeRoundedPolyline(
  ctx: CanvasRenderingContext2D,
  points: Point[],
  radius: number,
) {
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);

  for (let i = 1; i < points.length - 1; i++) {
    const prev = points[i - 1];
    const corner = points[i];
    const next = points[i + 1];

    const r = Math.min(
      radius,
      distance(corner, prev) / 2,
      distance(corner, next) / 2,
    );

    const a = pointTowards(corner, prev, r);
    const b = pointTowards(corner, next, r);

    ctx.lineTo(a.x, a.y);
    ctx.quadraticCurveTo(corner.x, corner.y, b.x, b.y);
  }

  ctx.lineTo(points.at(-1)!.x, points.at(-1)!.y);
  ctx.stroke();
}
```

Algorithme de routage :

1. choisir les ports (`top`/`right`/`bottom`/`left`) selon la position relative ;
2. construire une polyligne orthogonale de 2 à 4 segments ;
3. décaler le segment médian pour éviter les rects de nœuds ;
4. clamper le rayon à la moitié du plus court segment adjacent ;
5. décaler les arêtes multiples perpendiculairement ;
6. self-loop : boucle rectangulaire à coins arrondis ;
7. placer le label sur le plus long segment, puis le décaler en cas de collision.

Règles :

- **aucun waypoint exposé** : l'utilisateur ne définit que la topologie ;
- les segments restent horizontaux ou verticaux ;
- les coins sont arrondis via `quadraticCurveTo` (ou `arcTo`) ;
- les arêtes ne se croisent pas si un détour simple l'évite ;
- transition interne : pointillés, label « interne » ;
- flèche : triangle plein dessiné manuellement.

**Arêtes et drill-down** :

- seules les arêtes dont la source et la cible sont dans le niveau focalisé sont
  routées normalement ;
- une arête qui sort du conteneur focalisé devient un **stub** vers le bord du
  conteneur, avec sa pill d'événement ;
- les arêtes entrantes/sortantes d'un conteneur sont dessinées au niveau parent, sur
  le nœud du conteneur ;
- les labels restent dans la zone visible du niveau.

**Labels** :

- pilule arrondie avec le nom de l'événement (`SUBMIT`, `SUCCESS`, …) ;
- `after` → `after <delay>` ; `always` → `always` ;
- placement au milieu du segment le plus long, puis décalage le long de la polyligne
  ou perpendiculairement en cas de collision ;
- dessinés après les cartes pour rester lisibles.

**Hit-test** : échantillonnage de la polyligne + distance point-segment, seuil
`10 / zoom`.

### 7.8 Culling

Calculer le rect visible du monde et ignorer les nœuds/arêtes hors écran. Une arête
est conservée si sa bounding box intersecte le rect visible.

### 7.9 Thème

```ts
export type EditorTheme = {
  background: string;
  grid: { color: string; size: number };
  node: { background: string; border: string; selectedBorder: string; text: string };
  compound: { surface: string; border: string; header: string };
  edge: Record<TransitionKind | 'internal' | 'selected', string>;
  pill: { background: string; border: string; text: string };
  selection: string;
  active: string;
  initial: string;
  handle: { fill: string; stroke: string };
  font: { family: string; size: number; weight: string };
};
```

Thème sombre par défaut, aligné sur `graph-app` (slate/cyan). Surcharge possible.

### 7.10 Mapping pointer → événements

| Geste                         | Événement envoyé                    |
| ----------------------------- | ----------------------------------- |
| `pointerdown` sur port source | `START_CONNECT { sourceId, point }` |
| `pointerdown` sur nœud        | `SELECT`                            |
| double-clic sur compound      | `FOCUS_CONTAINER { stateId }`       |
| `pointerdown` sur arête       | `SELECT`                            |
| `pointerdown` sur fond        | `START_PAN { point }`               |
| `pointermove` en connexion    | `CONNECT_MOVE { point, targetId? }` |
| `pointermove` en pan          | `PAN_MOVE { point }`                |
| `pointerup` en connexion      | `END_CONNECT`                       |
| `pointerup` en pan            | `END_PAN`                           |
| `Escape`                      | `CANCEL`                            |
| clic fond                     | `CLEAR_SELECTION`                   |
| molette                       | `SET_VIEWPORT`                      |

**Aucun état local** : même le hover est un événement (`HOVER` / `LEAVE`) ou un état
éphémère du renderer, mais le document et l'interaction vivent dans la machine.

> **Aucun drag de nœud ou d'arête en v0.1.** Le layout et le routeur possèdent la
> géométrie. Un drag contraint pourra être ajouté en v0.2.

### 7.11 Modèle visuel Stately

Le rendu suit le modèle de Stately, sans reprendre son moteur :

- canvas sombre avec grille fine ;
- grandes cartes d'états, label centré et lisible ;
- **pills d'événements** sur les arêtes (`SUBMIT`, `SUCCESS`, `FAILURE`, `RETRY`, …)
  ;
- arêtes en **segments droits à coins arrondis** avec flèches, y compris pour les
  états internes ;
- marqueur initial : point + flèche courbe ;
- glow bleu pour l'état sélectionné ou actif ;
- breadcrumb `root > state` ;
- toolbar verticale et contrôles bas (zoom, fit, lock, play) ;
- **drill-down** : un niveau à la fois, breadcrumb hôte (`root > signIn`) ;
- double-clic sur un compound pour entrer, breadcrumb pour remonter ;
- arêtes internes routées dans le niveau courant ;
- aucun waypoint manuel, aucun point de contrôle exposé.

Cette liste sert de référence visuelle pour les tests de rendu et la revue design.

---

## 8. UI hôte (hors lib)

### 8.1 Principe

La lib ne fournit **aucun panneau** : ni toolbar, ni inspecteur, ni breadcrumb, ni
CSS. Elle expose une instance d'édition :

```ts
type Editor = {
  send(event: EditorEvent): void;
  subscribe(listener: (state: EditorState) => void): Subscription;
  getState(): EditorState;
  getContract(): Contract;
  getFocusPath(): string[];
  focusContainer(stateId: string): void;
  focusParent(): void;
  fitView(): void;
  destroy(): void;
};
```

L'hôte construit son UI (React, vanilla, Vue, Svelte, …) et envoie des événements au
service. La lib reste totalement agnostique du framework.

### 8.2 Responsabilités de l'hôte

- **Toolbar** : ajouter un état, fit, zoom, undo/redo, import/export, simulation.
- **Inspector** : état, transition, document, schéma.
- **Breadcrumb** `root > signIn` basé sur `getFocusPath()`.
- **Diagnostics** : liste cliquable, focus du nœud concerné.
- **Simulation** : démarrer/arrêter, événements, valeur courante, log.

### 8.3 Exemple minimal

```ts
const editor = createEditor({ container, contract });

toolbar.addEventListener('click', () => {
  editor.send({ type: 'ADD_STATE', state });
});

const subscription = editor.subscribe(state => {
  breadcrumb.textContent = state.focusPath.join(' > ');
});
```

### 8.4 Accessibilité

- L'UI hôte est du HTML natif : labels, inputs, boutons.
- Le canvas a `role="application"`, `aria-label`, instructions clavier.
- Les panneaux de l'hôte assurent l'édition clavier.
- Une liste cachée des états/transitions peut être rendue par l'hôte.

---

## 9. Validation

### 9.1 Emplacement

`validateDocument(document)` est une fonction pure. Les actions qui modifient le
document appellent `recomputeDiagnostics(context)` avant de retourner le nouveau
contexte. Les diagnostics sont stockés dans `context.diagnostics`.

### 9.2 Codes

| Code                    | Sévérité | Règle                        |
| ----------------------- | -------- | ---------------------------- |
| `E_ROOT_EMPTY`          | error    | Aucun état                   |
| `E_DUP_SIBLING_NAME`    | error    | Nom dupliqué                 |
| `E_EMPTY_NAME`          | error    | Nom vide                     |
| `E_NAME_SLASH`          | error    | Nom avec `/`                 |
| `E_COMPOUND_NO_INITIAL` | error    | Compound sans initial        |
| `E_INITIAL_NOT_CHILD`   | error    | Initial non direct           |
| `E_INITIAL_MISSING`     | error    | `initialChildId` inexistant  |
| `E_PARALLEL_INITIAL`    | error    | Parallel avec initial        |
| `E_ATOMIC_CHILDREN`     | error    | Atomique avec enfants        |
| `E_MISSING_TARGET`      | error    | Cible inexistante            |
| `E_EVENT_MISSING`       | error    | Événement vide               |
| `E_DELAY_MISSING`       | error    | Delay vide                   |
| `E_ALWAYS_NO_TARGET`    | error    | `always` sans cible          |
| `E_INTERNAL_NO_ACTIONS` | error    | Interne sans action          |
| `E_ORDER_DUPLICATE`     | error    | `order` dupliqué             |
| `E_RUNTIME_CONFIG`      | error    | `createMachine` refuse       |
| `W_UNKNOWN_EVENT`       | warning  | Événement inconnu            |
| `W_UNKNOWN_ACTION`      | warning  | Action inconnue              |
| `W_UNKNOWN_GUARD`       | warning  | Garde inconnue               |
| `W_UNKNOWN_DELAY`       | warning  | Delay inconnu                |
| `W_UNREACHABLE`         | warning  | État inatteignable           |
| `W_DEAD_END`            | warning  | Atomique sans sortie         |
| `W_AMBIGUOUS_MULTI`     | warning  | Multi-transitions sans garde |

### 9.3 Filet `createMachine`

Avant export/simulation :

```ts
try {
  createMachine(toMachineConfig(document));
} catch (error) {
  diagnostics.push({
    severity: 'error',
    code: 'E_RUNTIME_CONFIG',
    message: String(error),
  });
}
```

---

## 10. Simulation

### 10.1 Service séparé

La simulation n'est pas dans la machine d'édition. Un `SimulationService` :

- écoute les changements de `context.document` ;
- reconstruit la config et l'interpréteur ;
- s'abonne à l'interpréteur ;
- expose `{ activePaths, possibleEvents, log }` ;
- notifie le canvas pour le surlignage.

```ts
export function createSimulationService(args: {
  service: EditorService;
  options?: SimulationOptions;
}): SimulationService;
```

### 10.2 Options no-op

```ts
const options = {
  actions: Object.fromEntries(actions.map(a => [a, () => undefined])),
  guards: Object.fromEntries(guards.map(g => [g, () => true])),
  delays: Object.fromEntries(delays.map(d => [d, 1000])),
};
```

L'hôte peut fournir de vraies implémentations via `SimulationOptions`.

### 10.3 Surlignage

- `activePaths` → `activeStateIds` via `pathIndex`.
- Dernière transition : comparer valeur précédente/suivante + type d'événement.
- Halo cyan sur les états actifs, animation courte sur l'arête.
- `scheduleDraw()` sur notification.

### 10.4 Cycle de vie

- `stop()` / `dispose()` au démontage.
- Recréation à chaque `SET_DOCUMENT` ou commit de document.
- Nettoyage des timers `after`.

### 10.5 Limites v0.1

- Acteurs non simulés : warning + désactivation.
- Gardes par défaut `true`, actions no-op.
- Contexte initial via options.

---

## 11. Export et codegen

| Format        | Contenu                                | Usage              |
| ------------- | -------------------------------------- | ------------------ |
| Document JSON | IR + schéma (sans positions)           | Sauvegarde         |
| Config JSON   | `CommonConfig3`                        | Debug / import     |
| `.fsm.ts`     | `createMachine('nom', config, types?)` | `@bemedev/app-cli` |
| Snippet TS    | Config formatée                        | Copier/coller      |

```ts
import { createMachine } from '@bemedev/app';

export default createMachine('my-machine', {
  initial: 'idle',
  states: {
    idle: { on: { START: '/running' } },
    running: { on: { STOP: '/idle' } },
  },
});
```

Garanties :

- `config → document → config` sans perte, ordre préservé.
- `document → JSON → document` : ids préservés ; positions recalculées.
- Le contrat d'entrée est conservé comme référence (`sourceContract`).
- Champs inconnus (`actors`, `activities`) préservés.

---

## 12. Tests et qualité

### 12.1 Machine d'édition

Tester la machine sans canvas :

- transitions `idle → connecting → idle`, `idle → panning → idle` ;
- `CANCEL` remet l'interaction à zéro ;
- chaque commande met à jour `context.document` ;
- `DELETE_STATES` supprime enfants + transitions ;
- `SET_INITIAL` / `SET_PARENT` valident et mettent à jour ;
- undo/redo restaure le document ;
- `CONNECT_MOVE` / `PAN_MOVE` ne poussent pas d'historique ;
- `reflow` recalcule layout/routes de façon déterministe ;
- `recomputeDiagnostics` produit les bons codes.

Utiliser `@bemedev/app-vitest` et les helpers de test de machines du dépôt.

### 12.2 Cœur

- `fromMachineConfig` / `toMachineConfig` sur fixtures :
  - atomique ; compound ; parallel ;
  - `on` multiple ordonné ; `after` ; `always` ;
  - gardes `and`/`or` ;
  - transition interne ; self-transition ;
  - acteurs/activities préservés.
- Roundtrip config → document → config.
- Roundtrip document JSON.
- Un test par code de diagnostic.

### 12.3 Géométrie et hit-testing

- `computeLayout` sur hiérarchies imbriquées : pas de chevauchement, gaps respectés.
- `EdgeRouter` : ports, segments orthogonaux, coins arrondis, self-loop,
  multi-arêtes, labels sans collision.
- `chooseSides`, `edgePath`, `selfLoopPath`.
- Échantillonnage de polyligne, distance point-segment.
- `screenToWorld`, `worldToScreen`, `fitView`, `zoomAtPoint`.
- Priorité : handle > nœud > arête > fond.

### 12.4 Canvas

1. **Mock de contexte** : vérifier les appels (`roundRect`, `lineTo`,
   `quadraticCurveTo`, `fillText`, `stroke`).
2. **Snapshots PNG optionnels** : `@napi-rs/canvas` en dev, ou Playwright.
3. **E2E Playwright** dans `graph-app` :
   - créer deux états, les connecter, définir l'initial, exporter ;
   - importer une config, renommer, vérifier les arêtes ;
   - supprimer un compound, vérifier la cascade ;
   - simuler un événement, vérifier le surlignage.

### 12.5 Couverture et CI

| Cible                                        | Seuil  |
| -------------------------------------------- | ------ |
| `machine/`, `core/`, `geometry/`, `routing/` | ≥ 90 % |
| `canvas/`                                    | ≥ 80 % |

```bash
vp check
vp test
vp run --filter graph-app build
```

---

## 13. Roadmap détaillée

### Phase 0 — Spike machine + canvas (0,5–1 j)

- [ ] **P0.1** — Écrire `fromContract(contract)` et afficher le graphe.
- [ ] **P0.2** — Machine d'édition minimale (`idle` + `ADD_STATE`).
- [ ] **P0.3** — Service `interpret`, abonnement, dessin de 2 nœuds + 1 arête
      orthogonale arrondie.
- [ ] **P0.4** — Layout automatique + routage d'une arête.
- [ ] **P0.5** — Mesurer la fluidité et la taille du bundle.

**Acceptation**

- Le canvas ne stocke aucun état et se redessine après `service.send`.
- Aucune dépendance React ou graphe.

### Phase 1 — Cœur IR + machine d'édition (3–4 j)

- [ ] **P1.1** — Scaffolder `packages/editor` (package.json, tsconfig, vite).
- [ ] **P1.2** — `core/types.ts`, `ids.ts`, `paths.ts`, `constants.ts`.
- [ ] **P1.3** — `fromContract` / `fromMachineConfig` + normalisation + ids
      déterministes.
- [ ] **P1.4** — `toMachineConfig` + ordre + compaction.
- [ ] **P1.5** — `validateDocument` + codes.
- [ ] **P1.6** — Machine d'édition : contexte, événements, actions, guards.
- [ ] **P1.7** — Tests machine et roundtrip.

**Acceptation**

- La machine démarre, reçoit `ADD_STATE`, met à jour `context.document`.
- Roundtrip config/document sans perte.
- Aucun import React/DOM dans `core/` et `machine/`.

### Phase 2 — Moteur Canvas (4–6 j)

- [ ] **P2.1** — `createCanvasView` : DPR, resize, abonnement au service.
- [ ] **P2.2** — Viewport : pan, zoom pointeur, `fitView`, `focusState`.
- [ ] **P2.3** — `LayeredLayout` + `EdgeRouter` : rects, ports, segments orthogonaux,
      coins arrondis, labels.
- [ ] **P2.4** — Dessin : grille, conteneurs, nœuds, arêtes orthogonales arrondies,
      pills, marqueur initial.
- [ ] **P2.5** — Hit-test : handles, nœuds, arêtes, fond.
- [ ] **P2.6** — Mapping pointer → événements de la machine.
- [ ] **P2.7** — Hover, curseurs, preview de connexion, LOD, culling.
- [ ] **P2.8** — Tests géométrie + mock de contexte.

**Acceptation**

- Créer et connecter des états via le canvas.
- Les positions et les chemins sont calculés par le layout/routeur.
- Les arêtes sont orthogonales à coins arrondis et les labels ne se chevauchent pas.
- Le canvas ne modifie jamais le contexte directement.

### Phase 3 — UX hôte et sémantique (5–6 j)

- [ ] **P3.1** — Contrats d'API pour l'UI hôte : événements, sélecteurs,
      breadcrumb/drill-down.
- [ ] **P3.2** — `initial`, compound/parallel, ajout d'enfant, suppression cascade.
- [ ] **P3.3** — Ordre des transitions, internes, self-loop, `after`, `always`.
- [ ] **P3.4** — Validation dans `context.diagnostics` + badges canvas.
- [ ] **P3.5** — Undo/redo, clavier, a11y fallback DOM.
- [ ] **P3.6** — Import/export JSON, config, `.fsm.ts`, snippet TS.
- [ ] **P3.7** — Réglages du layout (gaps, orientation) + collision des labels.
- [ ] **P3.8** — Tests UI hôte (`graph-app`) et e2e.
- [ ] **P3.9** — Pills d'événements, marqueur initial, breadcrumb, glow actif (modèle
      Stately).

**Acceptation**

- Machine complète (hors acteurs) construite au canvas.
- Config acceptée par `createMachine`.
- Toutes les actions accessibles au clavier via l'UI hôte.

### Phase 4 — Simulation (2–3 j)

- [ ] **P4.1** — `SimulationService` : createMachine, provideOptions, interpret.
- [ ] **P4.2** — Options no-op + overrides.
- [ ] **P4.3** — API pour l'UI hôte de simulation (événements, valeur, log).
- [ ] **P4.4** — Surlignage actifs + dernière transition.
- [ ] **P4.5** — Cycle de vie, timers `after`, dispose.

**Acceptation**

- On démarre, on envoie des événements, on voit l'état actif.
- Les timers sont nettoyés au démontage.

### Phase 5 — Intégration, nettoyage, release (2–3 j)

- [ ] **P5.1** — Route de démonstration dans `graph-app`.
- [ ] **P5.2** — Persistance `localStorage` + import/export fichier (document sans
      positions).
- [ ] **P5.3** — Contrat d'exemple et machine d'exemple.
- [ ] **P5.4** — Retrait complet de React Flow.
- [ ] **P5.5** — README, budgets `size-limit`.
- [ ] **P5.6** — E2E Playwright.
- [ ] **P5.7** — Ajout à `packages.json` et release `0.1.0`.

**Acceptation**

- `vp check`, `vp test`, `vp run --filter graph-app build` verts.
- Aucune référence `reactflow`.
- Démo utilisable et documentée.

---

## 14. Intégration dans `graph-app` et retrait de React Flow

### 14.1 Montage vanilla

La lib ne contient aucun React. `graph-app` étant une app TanStack/React, la route se
contente de créer un conteneur et de monter l'éditeur :

```tsx
import { createEditor } from '@bemedev/app-editor';
// apps/graph-app/src/routes/editor.tsx
import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useRef } from 'react';

export const Route = createFileRoute('/editor')({ component: EditorPage });

function EditorPage() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!hostRef.current) return;
    const editor = createEditor({
      container: hostRef.current,
      contract: sampleContract,
    });
    return () => editor.destroy();
  }, []);

  return <div ref={hostRef} className='h-screen w-screen' />;
}
```

> Ici, React ne sert qu'à l'UI hôte : monter/démonter le conteneur, afficher la
> toolbar, l'inspecteur et le breadcrumb. Le canvas et la machine restent vanilla. Si
> l'on veut supprimer React de l'app entière, c'est un chantier séparé.

### 14.2 Retrait de React Flow

| Fichier                                               | Action                                                         |
| ----------------------------------------------------- | -------------------------------------------------------------- |
| `apps/graph-app/package.json`                         | retirer `"reactflow"`                                          |
| `pnpm-workspace.yaml`                                 | retirer `reactflow` du catalog                                 |
| `apps/graph-app/vite.config.ts`                       | retirer `'reactflow'` de `ssr.noExternal`                      |
| `apps/graph-app/src/styles.css`                       | retirer `@import 'reactflow/dist/style.css'` et `.react-flow*` |
| `apps/graph-app/src/ui/components/Handles.tsx`        | supprimer                                                      |
| `apps/graph-app/src/ui/helpers/styles.ts`             | supprimer si inutilisé                                         |
| `apps/graph-app/src/services/flow/machine.typings.ts` | retirer `EdgeMarkerType`                                       |
| `apps/graph-app/src/routes/index.tsx`                 | remplacer ou déplacer en `/legacy`                             |
| `apps/graph-app/src/routes/__root.tsx`                | titre + navigation                                             |

### 14.3 Vérifications

```bash
grep -rn "reactflow" apps packages pnpm-workspace.yaml
vp install
vp check
vp test
vp run --filter graph-app build
```

---

## 15. Risques et mitigations

| Risque                                 | Impact | Mitigation                                                     |
| -------------------------------------- | ------ | -------------------------------------------------------------- |
| Machine d'édition trop complexe        | Élevé  | Un état `idle` + 3 états d'interaction ; actions pures testées |
| Événements pointer à haute fréquence   | Moyen  | Machine synchrone + actions légères + rAF pour le draw         |
| Accessibilité canvas                   | Élevé  | UI hôte HTML + liste cachée + édition clavier                  |
| Hit-testing manuel                     | Moyen  | Fonctions pures + tests                                        |
| Texte (wrap, mesure)                   | Moyen  | Helpers + ellipsis + LOD                                       |
| Netteté HiDPI                          | Moyen  | `devicePixelRatio` + transforms                                |
| Performance drag/zoom                  | Moyen  | Culling, LOD, redraw coalescé                                  |
| Tests de rendu                         | Moyen  | Mock de contexte + Playwright                                  |
| Scope creep                            | Élevé  | Hors périmètre v0.1 explicite                                  |
| Simulation avec acteurs                | Moyen  | Warning + désactivation v0.1                                   |
| Bundle qui gonfle                      | Moyen  | `size-limit`, zéro dépendance UI                               |
| Régression après retrait de React Flow | Moyen  | Route `/legacy` temporaire + e2e                               |

---

## 16. Definition of Done (v0.1)

- [ ] `packages/editor` créé avec exports `.`, `./machine`, `./canvas`,
      `./simulation` (aucun `./panels`).
- [ ] Aucun React dans la lib (dépendances, imports, rendu).
- [ ] Machine d'édition = source de vérité ; canvas abonné.
- [ ] Canvas ne stocke aucun document et ne mute jamais le contexte.
- [ ] Roundtrip config ↔ document sur toutes les fixtures.
- [ ] Canvas : pan, zoom, fit, sélection, connexion, suppression, drill-down.
- [ ] Compound/parallel, initial, self-loop, interne, `on`/`after`/`always`.
- [ ] Layout automatique + arêtes orthogonales à coins arrondis.
- [ ] Aucun panneau dans la lib ; UI hôte de démonstration dans `graph-app`.
- [ ] `onChange` produit un nouveau `Contract` à chaque commit.
- [ ] Import/export JSON, config, `.fsm.ts`.
- [ ] Simulation avec surlignage et nettoyage.
- [ ] A11y : UI hôte clavier + liste cachée.
- [ ] `reactflow` totalement retiré du dépôt.
- [ ] CI verte et budgets de taille respectés.
- [ ] README + exemple.

---

## 17. Questions ouvertes

1. **Nom** : `@bemedev/app-editor` ou `@bemedev/app-canvas` ?
2. **Granularité de la machine** : un seul état `idle` avec toutes les commandes, ou
   des états par mode d'édition ?
3. **Hover** : événement machine ou état éphémère du renderer ?
4. **Simulation** : service séparé ou machine enfant (dynamique) plus tard ?
5. **Acteurs** : v0.1 ou v0.2 ?
6. **Codegen** : téléchargement/copie ou écriture disque via CLI ?
7. **Thème / i18n** : français par défaut ou anglais avec overrides ?
8. **Budget** : 22 Ko hors `@bemedev/app` est-il acceptable ?
9. **Drill-down** : conserver uniquement ce mode, ou ajouter un mode inline optionnel
   en v0.2 ?

---

## 18. Annexes

### 18.1 Commandes

```bash
vp install
vp check
vp test
vp run --filter @bemedev/app-editor pack
vp run --filter graph-app build
```

### 18.2 Références actuelles

| Sujet                            | Fichier                                              |
| -------------------------------- | ---------------------------------------------------- |
| Démo React Flow actuelle         | `apps/graph-app/src/routes/index.tsx`                |
| Handles actuels                  | `apps/graph-app/src/ui/components/Handles.tsx`       |
| Styles React Flow                | `apps/graph-app/src/styles.css`                      |
| Types machine                    | `packages/contract/src/internal/machine.types.ts`    |
| CLI / extraction `createMachine` | `packages/cli/src/core/helpers/extract.ts`           |
| Interpréteur                     | `packages/app/src/common/interpreter/interpreter.ts` |
| API `interpret`                  | `packages/app/README.md`                             |

### 18.3 Rappel

- La machine d'édition est une machine `@bemedev/app` : c'est l'inception.
- Le document édité est une **donnée** dans son contexte, pas une machine.
- Le canvas est un **abonné** : il lit et dessine, il ne décide rien.
- La simulation est un **autre** service : elle interprète le document.
- Aucun React n'est nécessaire à aucune de ces couches.

_Fin du plan._
