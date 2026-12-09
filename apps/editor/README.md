# Machine Editor — Canvas 2D

Éditeur visuel de machines `@bemedev/app`, **sans React** et **sans React Flow**. Le
graphe est dessiné dans un `<canvas>` 2D ; la machine d'édition est elle-même une
machine `@bemedev/app` (inception).

## Lancer

```bash
# depuis la racine du monorepo
vp install
vp run --filter @bemedev/app-editor-demo dev
```

Build :

```bash
vp run --filter @bemedev/app-editor-demo build
```

## Ce qui est implémenté

- Canvas 2D HiDPI, grille, pan/zoom/fit.
- Nœuds atomiques, composés et parallèles.
- **Drill-down** : double-clic sur un état composé pour entrer, breadcrumb pour
  remonter.
- **Layout automatique** par niveau (rangs + espacement), aucune position stockée
  dans le document.
- **Arêtes orthogonales à coins arrondis** (pas de Bézier), routage calculé par
  l'éditeur, labels en pilules.
- Marqueur initial point + flèche.
- Sélection, suppression, undo/redo, création de transition par drag port → nœud.
- Inspecteur hôte (vanilla, Tailwind) : nom, initial, entry/exit/tags, événement,
  cible, gardes, actions.
- Diagnostics de structure.
- Simulation via `createMachine` + `interpret`, options no-op, surlignage des états
  actifs et des transitions.
- `onChange` produit un **nouveau `Contract`** à chaque commit du document.

## Architecture

```
src/
  core/         # IR, conversion contract ↔ document, validation, layout, routing
  machine/      # machine d'édition @bemedev/app + actions pures
  canvas/       # CanvasView, thème, dessin, hit-testing, interactions
  ui/           # UI hôte vanilla (toolbar, inspecteur, breadcrumb, diagnostics)
  simulation/   # SimulationEngine
  sample-machine.ts
  main.ts
```

Le canvas ne stocke pas le document : il s'abonne au service de la machine d'édition
et lit `service.state.context`.

## Limites v0.1

- Pas de drag libre des nœuds ni des arêtes : le layout et le routeur possèdent la
  géométrie.
- Les acteurs (`children` / `emitters`) sont préservés mais non édités.
- Les transitions inter-niveaux sont repliées sur le parent au niveau supérieur, puis
  représentées par une flèche d’entrée depuis le haut du conteneur vers l’enfant
  ciblé.
- La résolution de collision des labels est basique.
- Pas de minimap ni de multi-sélection.
- L'UI hôte est fournie ici à titre de démonstration ; la bibliothèque réutilisable
  n'est pas encore extraite dans `packages/`.
