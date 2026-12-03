---
title: 'From service to screen'
summary:
  'The rendering flow: route-owned service, subscription, selector, event handler and
  the re-render boundary.'
group: flows
order: 4
tags:
  - flow
  - react
  - rendering
---

## The loop

A React page around a machine is a loop with four stations:

<figure style="margin:1.5rem 0">
<svg xmlns="http://www.w3.org/2000/svg" id="diagram-fr" role="img" viewBox="0 0 560 450" style="display:block;width:100%;height:auto">
<title>React rendering loop around a service</title>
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
<rect class="box" x="30" y="20" width="240" height="48" rx="10"/><text class="small" x="150.0" y="44.0" text-anchor="middle" dominant-baseline="central">route creates service</text>
<rect class="box" x="30" y="110" width="240" height="50" rx="10"/><text class="small" x="150.0" y="135.0" text-anchor="middle" dominant-baseline="central">component starts service</text>
<rect class="box" x="310" y="110" width="220" height="50" rx="10"/><text class="small" x="420.0" y="135.0" text-anchor="middle" dominant-baseline="central">useService subscribes</text>
<rect class="box" x="310" y="270" width="220" height="50" rx="10"/><text class="small" x="420.0" y="295.0" text-anchor="middle" dominant-baseline="central">selector reads snapshot</text>
<rect class="box" x="30" y="270" width="240" height="50" rx="10"/><text class="small" x="150.0" y="295.0" text-anchor="middle" dominant-baseline="central">event handler sends</text>
<rect class="box" x="310" y="390" width="220" height="48" rx="10"/><text class="small" x="420.0" y="414.0" text-anchor="middle" dominant-baseline="central">render output</text>
<path class="flow" d="M 150 68 V 106" marker-end="url(#diagram-fr-arrow)"/>
<path class="flow" d="M 270 135 H 306" marker-end="url(#diagram-fr-arrow)"/>
<path class="flow" d="M 420 160 V 266" marker-end="url(#diagram-fr-arrow)"/>
<path class="flow" d="M 310 295 H 274" marker-end="url(#diagram-fr-arrow)"/>
<path class="flow" d="M 150 270 V 164" marker-end="url(#diagram-fr-arrow)"/>
<path class="flow" d="M 420 320 V 386" marker-end="url(#diagram-fr-arrow)"/></svg>
</figure>

Every station has one responsibility. The route owns the session, the component owns
the subscription, the selector owns the read, and the event handler owns the write.
No station duplicates another.

## 1. The route owns the session

Creating a service at module scope would share it across every visit and every test.
Creating it in the route context gives each navigation a fresh session:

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

The route context is the non-serialized channel. Do not put interpreter instances in
a `beforeLoad` result: TanStack Start validates loader results as serializable and
will reject them.

## 2. The component starts the service

`useStartMachine` is the small helper used by every gallery page:

```ts
export const useStartMachine = (service: ManagedService) => {
  useEffect(() => {
    service.start();
    return service.stop;
  }, []);
};
```

`start()` enters the initial path, runs entry actions, arms timers and evaluates
`always`. `stop()` cancels all of them when the page unmounts. Without the cleanup, a
navigation could leave a `TIMEOUT` pending under a page that no longer exists.

## 3. `useService` subscribes

```tsx
const hooks = useService(service);
```

The hook subscribes to the service and re-renders the component when the selected
snapshot changes. It does not keep a full copy of machine state in a local variable.
The service remains the source of truth.

## 4. Selectors narrow the read

```tsx
const value = hooks.state({ selector: snapshot => String(snapshot.value) });
const message = hooks.state({ selector: snapshot => snapshot.context.message });
const busy = hooks.state({ selector: snapshot => snapshot.tags.includes('busy') });
const canPing = hooks.can('PING');
```

Each selector is a separate subscription with deep comparison. A change to `context`
that leaves `value` untouched does not re-render a component that only selected
`value`. This is the same idea as a memoized selector in a store, without a store.

Prefer two small selectors over one wide snapshot selection. The cost is one extra
comparison; the benefit is a much smaller re-render surface.

## 5. The event handler sends

```tsx
<button onClick={() => service.send('PING')}>Ping</button>
```

The handler does not compute the next state. It reports an intent. The machine
decides whether the intent is legal, runs guards, actions and timers, and publishes
the result.

If the control can be structurally unavailable, `hooks.can` can disable it as a
courtesy:

```tsx
<button disabled={!canPing} onClick={() => service.send('PING')}>
  Ping
</button>
```

The disabled attribute is not the rule. The guard is.

## 6. Notify and compare

After a transition, the service publishes the new snapshot. For each subscription:

1. the raw snapshot is compared with the previous one;
2. the selector runs if the snapshot changed;
3. the selected value is compared with the previous selection;
4. the component re-renders only if the selection changed.

This chain is why a machine can update `context.message` on every ping while a
component that only renders `value` stays quiet.

## 7. Cleanup

The component's effect cleanup calls `service.stop()`. If the service is owned by a
component instead of a route, start and stop in the same effect:

```tsx
useEffect(() => {
  service.start();
  return service.stop;
}, [service]);
```

If the service is created inside a component, create it with `useState` or `useMemo`
so a re-render does not create a second session:

```tsx
const [service] = useState(() => interpret(machine, { context }));
```

## Server rendering

The route context creates the service during rendering. `useStartMachine` starts it
in an effect, which runs only in the browser. The server renders the initial state;
the client starts the timers on mount. This is the intended behavior for a
documentation site: no timer should run during SSR, and no hydration mismatch should
depend on elapsed time.

If the initial snapshot is not enough for SSR, render a static fallback or defer the
interactive panel until the client is ready. Do not start the service at module scope
to "warm it up"; that would create one session per server process.

## Common mistakes

| Mistake                                  | Symptom                                        |
| ---------------------------------------- | ---------------------------------------------- |
| Service at module scope                  | Shared state, flaky tests, timers across pages |
| `start()` without `stop()`               | Pending timers after navigation                |
| Machine state copied into `useState`     | Renders that disagree with the machine         |
| `send` during render                     | Infinite update loops or double transitions    |
| One wide selector for the whole snapshot | Every context update re-renders the whole page |
| Putting the interpreter in `beforeLoad`  | Serialization error from TanStack Start        |

## Where to go next

- [React bindings](/docs/react) — the full hook surface.
- [Services](/docs/services) — the lifecycle in depth.
- [The event flow](/docs/flow-event) — what happens after `send`.
- [The timer flow](/docs/flow-time) — what happens after `start`.
