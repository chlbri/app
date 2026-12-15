---
title: 'React bindings'
summary:
  'useService, selectors, can/isInside, render props and the rules that keep React a
  projection rather than a second state machine.'
group: concepts
order: 11
tags:
  - react
  - hooks
---

## A projection, not a copy

The React package exists to answer one question efficiently:

> Given a service, which part of the machine state does this component read?

It does not create a second state machine, and it does not ask you to mirror machine
state in `useState`. It subscribes to the service and selects the smallest slice each
component needs.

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

The derived boolean `playing` is fine: it is recomputed from the snapshot on every
render. What is not fine is storing it in local state and updating it from a
subscription.

## The `useService` surface

| Helper     | Signature                           | Purpose                                                    |
| ---------- | ----------------------------------- | ---------------------------------------------------------- |
| `state`    | `(options?) => T`                   | Select a slice of the current snapshot.                    |
| `can`      | `(...events) => boolean`            | Structural check: does the active state declare the event? |
| `isInside` | `(...states) => boolean`            | Is the active configuration inside these nodes?            |
| `effect`   | `(options?) => void`                | Subscribe callbacks through React effects.                 |
| `wrap`     | `(selector, options?) => Component` | Render-prop component for a selection.                     |
| `Wrapper`  | `(props) => ReactNode`              | Inline render-prop helper.                                 |

### Selectors

```tsx
const credit = hooks.state({ selector: snapshot => snapshot.context.credit });
const busy = hooks.state({ selector: snapshot => snapshot.tags.includes('busy') });
```

The binding compares the selected value with deep equality. A component that only
reads `credit` does not re-render when `message` changes. This is why selectors are
preferred over selecting the whole snapshot and destructuring in the component.

### `can` is structural

```tsx
const canPay = hooks.can('PAY');
```

`can` reports whether the active state declares `PAY`. It does not evaluate guards,
because a guard can depend on payload data that the UI has not supplied yet. Treat it
as a hint for disabling a control; the machine remains the authority when the event
is sent.

### `isInside`

```tsx
const extracting = hooks.isInside('brewing.extracting');
```

Hierarchy queries use dot paths. This is the right tool for a component that renders
a different sub-panel while a compound state is active.

## Render props

`Wrapper` renders a selection without an intermediate component:

```tsx
const hooks = useService(service);

return hooks.Wrapper({
  selector: snapshot => snapshot.context.credit,
  children: credit => <p>Credit: {credit} €</p>,
});
```

When the render function needs its own hooks, pass a `hook` option; its return value
becomes the second argument:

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

React hooks cannot be called inside the render callback, so keeping them in `hook` is
the safe pattern.

## Effects

`hooks.effect` subscribes a callback to the service through React effects. A selector
projects the state into the value passed to the callback, and the `equals` option
receives those selected values:

```tsx
const hooks = useService(service);

hooks.effect(
  snapshot => snapshot.value,
  value => console.log('next', value),
);
```

The subscription is cleaned up when the component unmounts. If the callback closes
over values that change, pass the `hook` option so the subscription is refreshed when
those values change.

## Ownership and lifecycle

The most common React bug with an external service is forgetting to start and stop
it. The pattern is always the same:

```tsx
useEffect(() => {
  service.start();
  return service.stop;
}, [service]);
```

If the service is created by the route, the route owns its lifetime and the page only
starts it. That is the pattern used by the entire [machine gallery](/machines): each
route declares its own interpreter in the route context, so a navigation creates a
fresh session and leaving the page cancels every pending timer.

## Do not imitate the machine

Rules that keep the projection honest:

- Do not keep `isLoading`, `isOpen` or `step` in local state if the machine already
  models them.
- Do not call `service.send` inside a render. Send from an event handler or an
  effect.
- Do not read `service.context` directly in a component that needs to update when it
  changes; use a selector.
- Do not disable a control as a security measure. Guards are the security measure.
- Do not render a different machine value manually; derive it from the snapshot.

## Where to go next

- [Services](/docs/services) — the lifecycle behind the hooks.
- [Tags](/docs/tags) — selecting by role instead of exact state.
- [From service to screen](/docs/flow-react) — the full rendering flow.
- [Machine walkthroughs](/docs/machines) — every gallery page uses these hooks.
