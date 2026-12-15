---
title: 'Liaisons React'
summary:
  "useService, les sélecteurs, can/isInside, les render props et les règles qui font
  de React une projection plutôt qu'une seconde machine à états."
group: concepts
order: 11
tags:
  - react
  - hooks
---

## Une projection, pas une copie

Le paquet React existe pour répondre efficacement à une question :

> Étant donné un service, quelle partie de l'état de la machine ce composant lit-il ?

Il ne crée pas une seconde machine à états et ne vous demande pas de recopier l'état
de la machine dans `useState`. Il s'abonne au service et sélectionne la plus petite
tranche dont chaque composant a besoin.

```tsx
import { useService } from '@bemedev/app-reactjs';

export function Transport({ service }: { service: Service }) {
  const hooks = useService(service);
  const value = hooks.state({ selector: snapshot => snapshot.value });
  const playing = value === 'playing';

  return (
    <button onClick={() => service.send(playing ? 'PAUSE' : 'PLAY')}>
      {playing ? 'Pause' : 'Play'}
    </button>
  );
}
```

Le booléen dérivé `playing` convient : il est recalculé à partir du snapshot à chaque
rendu. Ce qui ne convient pas, c'est de le stocker dans l'état local et de le mettre
à jour depuis un abonnement.

## La surface de `useService`

| Helper     | Signature                           | Rôle                                                                |
| ---------- | ----------------------------------- | ------------------------------------------------------------------- |
| `state`    | `(options?) => T`                   | Sélectionne une tranche du snapshot courant.                        |
| `can`      | `(...events) => boolean`            | Vérification structurelle : l'état actif déclare-t-il l'événement ? |
| `isInside` | `(...states) => boolean`            | La configuration active est-elle à l'intérieur de ces nœuds ?       |
| `effect`   | `(options?) => void`                | Abonne des callbacks via les effets React.                          |
| `wrap`     | `(selector, options?) => Component` | Composant render prop pour une sélection.                           |
| `Wrapper`  | `(props) => ReactNode`              | Helper de render prop en ligne.                                     |

### Les sélecteurs

```tsx
const credit = hooks.state({ selector: snapshot => snapshot.context.credit });
const busy = hooks.state({ selector: snapshot => snapshot.tags.includes('busy') });
```

La liaison compare la valeur sélectionnée en profondeur. Un composant qui lit
uniquement `credit` n'est pas rendu à nouveau lorsque `message` change. C'est
pourquoi les sélecteurs sont préférés à la sélection du snapshot entier puis à sa
déstructuration dans le composant.

### `can` est structurel

```tsx
const canPay = hooks.can('PAY');
```

`can` indique si l'état actif déclare `PAY`. Il n'évalue pas les gardes, car une
garde peut dépendre de données de payload que l'interface n'a pas encore fournies.
Traitez-le comme une indication pour désactiver un contrôle ; la machine reste
l'autorité lorsque l'événement est envoyé.

### `isInside`

```tsx
const extracting = hooks.isInside('brewing.extracting');
```

Les requêtes de hiérarchie utilisent des chemins avec points. C'est le bon outil pour
un composant qui affiche un sous-panneau différent pendant qu'un état composé est
actif.

## Render props

`Wrapper` rend une sélection sans composant intermédiaire :

```tsx
const hooks = useService(service);

return hooks.Wrapper({
  selector: snapshot => snapshot.context.credit,
  children: credit => <p>Credit: {credit} €</p>,
});
```

Lorsque la fonction de rendu a besoin de ses propres hooks, passez une option `hook`
; sa valeur de retour devient le second argument :

```tsx
return hooks.Wrapper({
  selector: snapshot => snapshot.context.credit,
  hook: () => {
    const [offset] = useState(10);
    return offset;
  },
  children: (credit, offset) => <p>Total: {credit + offset}</p>,
});
```

Les hooks React ne peuvent pas être appelés dans le callback de rendu ; les garder
dans `hook` est donc le schéma sûr.

## Effets

`hooks.effect` abonne un callback au service via les effets React. Un sélecteur
projette l'état en une valeur transmise au callback, et l'option `equals` reçoit ces
valeurs sélectionnées :

```tsx
const hooks = useService(service);

hooks.effect(
  snapshot => snapshot.value,
  value => console.log('next', value),
);
```

L'abonnement est nettoyé lorsque le composant est démonté. Si le callback capture des
valeurs qui changent, passez l'option `hook` pour que l'abonnement soit rafraîchi
lorsque ces valeurs changent.

## Propriété et cycle de vie

Le bug React le plus courant avec un service externe est d'oublier de le démarrer et
de l'arrêter. Le schéma est toujours le même :

```tsx
useEffect(() => {
  service.start();
  return service.stop;
}, [service]);
```

Si le service est créé par la route, la route possède sa durée de vie et la page se
contente de le démarrer. C'est le schéma utilisé par toute la
[galerie de machines](/machines) : chaque route déclare son propre interpréteur dans
le contexte de route, de sorte qu'une navigation crée une session fraîche et que
quitter la page annule tous les minuteurs en attente.

## N'imitez pas la machine

Des règles pour que la projection reste honnête :

- Ne conservez pas `isLoading`, `isOpen` ou `step` dans l'état local si la machine
  les modélise déjà.
- N'appelez pas `service.send` pendant un rendu. Envoyez depuis un gestionnaire
  d'événement ou un effet.
- Ne lisez pas `service.context` directement dans un composant qui doit se mettre à
  jour lorsqu'il change ; utilisez un sélecteur.
- Ne désactivez pas un contrôle comme mesure de sécurité. Les gardes sont la mesure
  de sécurité.
- Ne rendez pas manuellement une valeur de machine différente ; dérivez-la du
  snapshot.

## Où aller ensuite

- [Services](/docs/services) — le cycle de vie derrière les hooks.
- [Tags](/docs/tags) — sélectionner par rôle plutôt que par état exact.
- [Du service à l'écran](/docs/flow-react) — le flux de rendu complet.
- [Parcours de machines](/docs/machines) — chaque page de la galerie utilise ces
  hooks.
