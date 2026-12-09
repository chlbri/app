---
title: 'Del servicio a la pantalla'
summary:
  'El flujo de renderizado: servicio propiedad de la ruta, suscripción, selector,
  manejador de eventos y el límite de re-renderizado.'
group: flows
order: 4
tags:
  - flujo
  - react
  - renderizado
---

## El bucle

Una página React alrededor de una máquina es un bucle con cuatro estaciones:

<figure style="margin:1.5rem 0">
<svg xmlns="http://www.w3.org/2000/svg" id="diagram-fr" role="img" viewBox="0 0 560 450" style="display:block;width:100%;height:auto">
<title>Bucle de renderizado React alrededor de un servicio</title>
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
<rect class="box" x="30" y="20" width="240" height="48" rx="10"/><text class="small" x="150.0" y="44.0" text-anchor="middle" dominant-baseline="central">la ruta crea el servicio</text>
<rect class="box" x="30" y="110" width="240" height="50" rx="10"/><text class="small" x="150.0" y="135.0" text-anchor="middle" dominant-baseline="central">componente inicia servicio</text>
<rect class="box" x="310" y="110" width="220" height="50" rx="10"/><text class="small" x="420.0" y="135.0" text-anchor="middle" dominant-baseline="central">useService se suscribe</text>
<rect class="box" x="310" y="270" width="220" height="50" rx="10"/><text class="small" x="420.0" y="295.0" text-anchor="middle" dominant-baseline="central">selector lee la instantánea</text>
<rect class="box" x="30" y="270" width="240" height="50" rx="10"/><text class="small" x="150.0" y="295.0" text-anchor="middle" dominant-baseline="central">manejador envía evento</text>
<rect class="box" x="310" y="390" width="220" height="48" rx="10"/><text class="small" x="420.0" y="414.0" text-anchor="middle" dominant-baseline="central">salida del render</text>
<path class="flow" d="M 150 68 V 106" marker-end="url(#diagram-fr-arrow)"/>
<path class="flow" d="M 270 135 H 306" marker-end="url(#diagram-fr-arrow)"/>
<path class="flow" d="M 420 160 V 266" marker-end="url(#diagram-fr-arrow)"/>
<path class="flow" d="M 310 295 H 274" marker-end="url(#diagram-fr-arrow)"/>
<path class="flow" d="M 150 270 V 164" marker-end="url(#diagram-fr-arrow)"/>
<path class="flow" d="M 420 320 V 386" marker-end="url(#diagram-fr-arrow)"/></svg>
</figure>

Cada estación tiene una sola responsabilidad. La ruta posee la sesión, el componente
posee la suscripción, el selector posee la lectura y el manejador de eventos posee la
escritura. Ninguna estación duplica a otra.

## 1. La ruta posee la sesión

Crear un servicio a nivel de módulo lo compartiría entre cada visita y cada prueba.
Crearlo en el contexto de la ruta da a cada navegación una sesión nueva:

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

El contexto de la ruta es el canal no serializado. No pongas instancias de intérprete
en un resultado de `beforeLoad`: TanStack Start valida los resultados de los loaders
como serializables y los rechazará.

## 2. El componente inicia el servicio

`useStartMachine` es el pequeño helper que usa cada página de la galería:

```ts
export const useStartMachine = (service: ManagedService) => {
  useEffect(() => {
    service.start();
    return service.stop;
  }, []);
};
```

`start()` entra en la ruta inicial, ejecuta las acciones de entrada, arma los
temporizadores y evalúa `always`. `stop()` los cancela todos cuando la página se
desmonta. Sin esa limpieza, una navegación podría dejar un `TIMEOUT` pendiente bajo
una página que ya no existe.

## 3. `useService` se suscribe

```tsx
const hooks = useService(service);
```

El hook se suscribe al servicio y vuelve a renderizar el componente cuando cambia la
instantánea seleccionada. No guarda una copia completa del estado de la máquina en
una variable local. El servicio sigue siendo la fuente de verdad.

## 4. Los selectores acotan la lectura

```tsx
const value = hooks.state({ selector: snapshot => String(snapshot.value) });
const message = hooks.state({ selector: snapshot => snapshot.context.message });
const busy = hooks.state({ selector: snapshot => snapshot.tags.includes('busy') });
const canPing = hooks.can('PING');
```

Cada selector es una suscripción independiente con comparación profunda. Un cambio en
`context` que deja `value` intacto no vuelve a renderizar un componente que solo
seleccionó `value`. Es la misma idea que un selector memoizado en un store, pero sin
store.

Prefiere dos selectores pequeños antes que una selección amplia de toda la
instantánea. El coste es una comparación extra; el beneficio es una superficie de
re-renderizado mucho menor.

## 5. El manejador de eventos envía

```tsx
<button onClick={() => service.send('PING')}>Ping</button>
```

El manejador no calcula el estado siguiente. Comunica una intención. La máquina
decide si la intención es legal, ejecuta guardas, acciones y temporizadores, y
publica el resultado.

Si el control puede estar estructuralmente no disponible, `hooks.can` puede
desactivarlo como cortesía:

```tsx
<button disabled={!canPing} onClick={() => service.send('PING')}>
  Ping
</button>
```

El atributo disabled no es la regla. La guarda sí.

## 6. Notificar y comparar

Tras una transición, el servicio publica la nueva instantánea. Para cada suscripción:

1. la instantánea sin procesar se compara con la anterior;
2. el selector se ejecuta si la instantánea cambió;
3. el valor seleccionado se compara con la selección anterior;
4. el componente solo se vuelve a renderizar si la selección cambió.

Esta cadena es la razón por la que una máquina puede actualizar `context.message` en
cada ping mientras un componente que solo renderiza `value` permanece tranquilo.

## 7. Limpieza

La limpieza del efecto del componente llama a `service.stop()`. Si el servicio
pertenece a un componente en lugar de a una ruta, inícialo y detenlo en el mismo
efecto:

```tsx
useEffect(() => {
  service.start();
  return service.stop;
}, [service]);
```

Si el servicio se crea dentro de un componente, créalo con `useState` o `useMemo`
para que un re-renderizado no cree una segunda sesión:

```tsx
const [service] = useState(() => interpret(machine, { context }));
```

## Renderizado en el servidor

El contexto de la ruta crea el servicio durante el renderizado. `useStartMachine` lo
inicia en un efecto, que solo se ejecuta en el navegador. El servidor renderiza el
estado inicial; el cliente inicia los temporizadores al montar. Este es el
comportamiento previsto para un sitio de documentación: ningún temporizador debe
ejecutarse durante el SSR y ninguna discrepancia de hidratación debe depender del
tiempo transcurrido.

Si la instantánea inicial no basta para el SSR, renderiza un contenido estático de
respaldo o aplaza el panel interactivo hasta que el cliente esté listo. No inicies el
servicio a nivel de módulo para "calentarlo"; eso crearía una sesión por cada proceso
del servidor.

## Errores comunes

| Error                                       | Síntoma                                                             |
| ------------------------------------------- | ------------------------------------------------------------------- |
| Servicio a nivel de módulo                  | Estado compartido, pruebas inestables, temporizadores entre páginas |
| `start()` sin `stop()`                      | Temporizadores pendientes tras la navegación                        |
| Estado de la máquina copiado en `useState`  | Renderizados que no concuerdan con la máquina                       |
| `send` durante el renderizado               | Bucles de actualización infinitos o transiciones dobles             |
| Un selector amplio para toda la instantánea | Cada actualización del contexto vuelve a renderizar toda la página  |
| Poner el intérprete en `beforeLoad`         | Error de serialización de TanStack Start                            |

## A dónde ir después

- [Bindings de React](/docs/react) — toda la superficie de hooks.
- [Servicios](/docs/services) — el ciclo de vida en profundidad.
- [El flujo de eventos](/docs/flow-event) — qué ocurre después de `send`.
- [El flujo de temporizadores](/docs/flow-time) — qué ocurre después de `start`.
