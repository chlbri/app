---
title: "Du service à l'écran"
summary:
  "Le flux de rendu : service porté par la route, abonnement, sélecteur, gestionnaire
  d'événements et frontière de re-rendu."
group: flows
order: 4
tags:
  - flux
  - react
  - rendu
---

## La boucle

Une page React autour d'une machine est une boucle à quatre stations :

<figure style="margin:1.5rem 0">
<svg xmlns="http://www.w3.org/2000/svg" id="diagram-fr" role="img" viewBox="0 0 560 450" style="display:block;width:100%;height:auto">
<title>Boucle de rendu React autour d'un service</title>
<style>
#diagram-fr text { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
#diagram-fr .box { fill: var(--color-mono-panel, #2e2f28); stroke: var(--color-mono-line, #49483e); stroke-width: 1.6; }
#diagram-fr .inner { fill: var(--color-mono-bg, #272822); stroke: var(--color-mono-line, #49483e); stroke-width: 1.6; }
#diagram-fr .state { fill: var(--color-mono-fg, #f8f8f2); font-size: 15px; font-weight: 600; }
#diagram-fr .small { fill: var(--color-mono-fg, #f8f8f2); font-size: 13px; font-weight: 600; }
#diagram-fr .event { fill: var(--color-mono-orange-light, #ffb86c); font-size: 11px; font-weight: 600; letter-spacing: 0.06em; }
#diagram-fr .flow { fill: none; stroke: var(--color-mono-comment, #a09c88); stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; }
#diagram-fr .arrow { fill: var(--color-mono-comment, #a09c88); }
#diagram-fr .note { fill: var(--color-mono-comment, #a09c88); font-size: 12px; }
#diagram-fr .code { fill: var(--color-mono-fg, #f8f8f2); font-size: 12.5px; }
#diagram-fr .accent { fill: var(--color-mono-orange-light, #ffb86c); font-size: 12.5px; }
</style>
<defs>
<marker id="diagram-fr-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
<path class="arrow" d="M0,0 L10,5 L0,10 Z"/>
</marker>
</defs>
<rect class="box" x="30" y="20" width="240" height="48" rx="10"/><text class="small" x="150.0" y="44.0" text-anchor="middle" dominant-baseline="central">route crée le service</text>
<rect class="box" x="30" y="110" width="240" height="50" rx="10"/><text class="small" x="150.0" y="135.0" text-anchor="middle" dominant-baseline="central">composant démarre le service</text>
<rect class="box" x="310" y="110" width="220" height="50" rx="10"/><text class="small" x="420.0" y="135.0" text-anchor="middle" dominant-baseline="central">useService s'abonne</text>
<rect class="box" x="310" y="270" width="220" height="50" rx="10"/><text class="small" x="420.0" y="295.0" text-anchor="middle" dominant-baseline="central">sélecteur lit l'instantané</text>
<rect class="box" x="30" y="270" width="240" height="50" rx="10"/><text class="small" x="150.0" y="295.0" text-anchor="middle" dominant-baseline="central">gestionnaire envoie</text>
<rect class="box" x="310" y="390" width="220" height="48" rx="10"/><text class="small" x="420.0" y="414.0" text-anchor="middle" dominant-baseline="central">sortie de rendu</text>
<path class="flow" d="M 150 68 V 106" marker-end="url(#diagram-fr-arrow)"/>
<path class="flow" d="M 270 135 H 306" marker-end="url(#diagram-fr-arrow)"/>
<path class="flow" d="M 420 160 V 266" marker-end="url(#diagram-fr-arrow)"/>
<path class="flow" d="M 310 295 H 274" marker-end="url(#diagram-fr-arrow)"/>
<path class="flow" d="M 150 270 V 164" marker-end="url(#diagram-fr-arrow)"/>
<path class="flow" d="M 420 320 V 386" marker-end="url(#diagram-fr-arrow)"/></svg>
</figure>

Chaque station a une seule responsabilité. La route détient la session, le composant
détient l'abonnement, le sélecteur détient la lecture et le gestionnaire d'événements
détient l'écriture. Aucune station ne duplique une autre.

## 1. La route détient la session

Créer un service au niveau du module le partagerait entre chaque visite et chaque
test. Le créer dans le contexte de route donne à chaque navigation une session neuve
:

```tsx
// src/routes/machines/network/index.tsx
export const Route = createFileRoute('/machines/network/')({
  context: () => ({ machineService: createNetworkService() }),
  component: function NetworkRoute() {
    const service = Route.useRouteContext({ select: state => state.machineService });
    return <NetworkPage service={service} />;
  },
});
```

Le contexte de route est le canal non sérialisé. Ne placez pas d'instances
d'interpréteur dans un résultat de `beforeLoad` : TanStack Start valide les résultats
de loader comme sérialisables et les rejettera.

## 2. Le composant démarre le service

`useStartMachine` est le petit utilitaire utilisé par chaque page de la galerie :

```ts
export const useStartMachine = (service: ManagedService) => {
  useEffect(() => {
    service.start();
    return service.stop;
  }, []);
};
```

`start()` entre dans le chemin initial, exécute les actions d'entrée, arme les
minuteurs et évalue `always`. `stop()` les annule tous lorsque la page est démontée.
Sans ce nettoyage, une navigation pourrait laisser un `TIMEOUT` en attente sous une
page qui n'existe plus.

## 3. `useService` s'abonne

```tsx
const hooks = useService(service);
```

Le hook s'abonne au service et rend à nouveau le composant lorsque l'instantané
sélectionné change. Il ne conserve pas une copie complète de l'état de la machine
dans une variable locale. Le service reste la source de vérité.

## 4. Les sélecteurs affinent la lecture

```tsx
const value = hooks.state({ selector: snapshot => String(snapshot.value) });
const message = hooks.state({ selector: snapshot => snapshot.context.message });
const busy = hooks.state({ selector: snapshot => snapshot.tags.includes('busy') });
const canPing = hooks.can('PING');
```

Chaque sélecteur est un abonnement distinct avec une comparaison profonde. Une
modification de `context` qui laisse `value` intacte ne rend pas à nouveau un
composant qui n'a sélectionné que `value`. C'est la même idée qu'un sélecteur mémoïsé
dans un store, mais sans store.

Préférez deux petits sélecteurs à une sélection large de l'instantané entier. Le coût
est une comparaison supplémentaire ; le bénéfice est une surface de re-rendu bien
plus réduite.

## 5. Le gestionnaire d'événements envoie

```tsx
<button onClick={() => service.send('PING')}>Ping</button>
```

Le gestionnaire ne calcule pas l'état suivant. Il signale une intention. La machine
décide si l'intention est légale, exécute les gardes, les actions et les minuteurs,
puis publie le résultat.

Si le contrôle peut être structurellement indisponible, `hooks.can` peut le
désactiver par courtoisie :

```tsx
<button disabled={!canPing} onClick={() => service.send('PING')}>
  Ping
</button>
```

L'attribut disabled n'est pas la règle. La garde l'est.

## 6. Notifier et comparer

Après une transition, le service publie le nouvel instantané. Pour chaque abonnement
:

1. l'instantané brut est comparé au précédent ;
2. le sélecteur s'exécute si l'instantané a changé ;
3. la valeur sélectionnée est comparée à la sélection précédente ;
4. le composant n'est rendu à nouveau que si la sélection a changé.

Cette chaîne explique pourquoi une machine peut mettre à jour `context.message` à
chaque ping alors qu'un composant qui ne rend que `value` reste silencieux.

## 7. Nettoyage

Le nettoyage de l'effet du composant appelle `service.stop()`. Si le service
appartient à un composant plutôt qu'à une route, démarrez-le et arrêtez-le dans le
même effet :

```tsx
useEffect(() => {
  service.start();
  return service.stop;
}, [service]);
```

Si le service est créé à l'intérieur d'un composant, créez-le avec `useState` ou
`useMemo` afin qu'un re-rendu ne crée pas une seconde session :

```tsx
const [service] = useState(() => interpret(machine, { context }));
```

## Rendu côté serveur

Le contexte de route crée le service pendant le rendu. `useStartMachine` le démarre
dans un effet, qui ne s'exécute que dans le navigateur. Le serveur rend l'état
initial ; le client démarre les minuteurs au montage. C'est le comportement voulu
pour un site de documentation : aucun minuteur ne doit s'exécuter pendant le SSR, et
aucune divergence d'hydratation ne doit dépendre du temps écoulé.

Si l'instantané initial ne suffit pas pour le SSR, rendez un contenu statique de
repli ou différez le panneau interactif jusqu'à ce que le client soit prêt. Ne
démarrez pas le service au niveau du module pour le « préchauffer » ; cela créerait
une session par processus serveur.

## Erreurs courantes

| Erreur                                    | Symptôme                                                    |
| ----------------------------------------- | ----------------------------------------------------------- |
| Service au niveau du module               | État partagé, tests instables, minuteurs entre les pages    |
| `start()` sans `stop()`                   | Minuteurs en attente après une navigation                   |
| État de la machine copié dans `useState`  | Des rendus qui contredisent la machine                      |
| `send` pendant le rendu                   | Boucles de mise à jour infinies ou transitions doubles      |
| Un sélecteur large pour tout l'instantané | Chaque mise à jour du contexte rend toute la page à nouveau |
| Placer l'interpréteur dans `beforeLoad`   | Erreur de sérialisation de TanStack Start                   |

## Où aller ensuite

- [Bindings React](/docs/react) — toute la surface des hooks.
- [Services](/docs/services) — le cycle de vie en profondeur.
- [Le flux d'événements](/docs/flow-event) — ce qui se passe après `send`.
- [Le flux des minuteurs](/docs/flow-time) — ce qui se passe après `start`.
