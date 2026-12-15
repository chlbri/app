---
title: 'Enlaces de React'
summary:
  'useService, los selectores, can/isInside, las render props y las reglas que
  mantienen a React como una proyección en lugar de una segunda máquina de estados.'
group: concepts
order: 11
tags:
  - react
  - hooks
---

## Una proyección, no una copia

El paquete React existe para responder con eficacia a una pregunta:

> Dado un servicio, ¿qué parte del estado de la máquina lee este componente?

No crea una segunda máquina de estados ni le pide que refleje el estado de la máquina
en `useState`. Se suscribe al servicio y selecciona la porción más pequeña que cada
componente necesita.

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

El booleano derivado `playing` está bien: se recalcula a partir de la instantánea en
cada renderizado. Lo que no está bien es guardarlo en el estado local y actualizarlo
desde una suscripción.

## La superficie de `useService`

| Ayudante   | Firma                               | Propósito                                                      |
| ---------- | ----------------------------------- | -------------------------------------------------------------- |
| `state`    | `(options?) => T`                   | Selecciona una porción de la instantánea actual.               |
| `can`      | `(...events) => boolean`            | Comprobación estructural: ¿el estado activo declara el evento? |
| `isInside` | `(...states) => boolean`            | ¿La configuración activa está dentro de estos nodos?           |
| `effect`   | `(options?) => void`                | Suscribe callbacks mediante efectos de React.                  |
| `wrap`     | `(selector, options?) => Component` | Componente render prop para una selección.                     |
| `Wrapper`  | `(props) => ReactNode`              | Ayudante de render prop en línea.                              |

### Los selectores

```tsx
const credit = hooks.state({ selector: snapshot => snapshot.context.credit });
const busy = hooks.state({ selector: snapshot => snapshot.tags.includes('busy') });
```

El enlace compara el valor seleccionado con igualdad profunda. Un componente que solo
lee `credit` no se vuelve a renderizar cuando `message` cambia. Por eso se prefieren
los selectores frente a seleccionar la instantánea completa y desestructurarla en el
componente.

### `can` es estructural

```tsx
const canPay = hooks.can('PAY');
```

`can` indica si el estado activo declara `PAY`. No evalúa las guardas, porque una
guarda puede depender de datos de payload que la interfaz aún no ha proporcionado.
Trátelo como una pista para deshabilitar un control; la máquina sigue siendo la
autoridad cuando se envía el evento.

### `isInside`

```tsx
const extracting = hooks.isInside('brewing.extracting');
```

Las consultas de jerarquía usan rutas con puntos. Es la herramienta adecuada para un
componente que renderiza un subpanel diferente mientras un estado compuesto está
activo.

## Render props

`Wrapper` renderiza una selección sin un componente intermedio:

```tsx
const hooks = useService(service);

return hooks.Wrapper({
  selector: snapshot => snapshot.context.credit,
  children: credit => <p>Credit: {credit} €</p>,
});
```

Cuando la función de render necesita sus propios hooks, pase una opción `hook`; su
valor de retorno se convierte en el segundo argumento:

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

Los hooks de React no se pueden llamar dentro del callback de render, así que
mantenerlos en `hook` es el patrón seguro.

## Efectos

`hooks.effect` suscribe un callback al servicio mediante efectos de React. Un
selector proyecta el estado en el valor que recibe el callback, y la opción `equals`
recibe esos valores seleccionados:

```tsx
const hooks = useService(service);

hooks.effect(
  snapshot => snapshot.value,
  value => console.log('next', value),
);
```

La suscripción se limpia cuando el componente se desmonta. Si el callback captura
valores que cambian, pase la opción `hook` para que la suscripción se actualice
cuando esos valores cambien.

## Propiedad y ciclo de vida

El error de React más común con un servicio externo es olvidar iniciarlo y detenerlo.
El patrón es siempre el mismo:

```tsx
useEffect(() => {
  service.start();
  return service.stop;
}, [service]);
```

Si la ruta crea el servicio, la ruta posee su ciclo de vida y la página solo lo
inicia. Ese es el patrón que usa toda la [galería de máquinas](/machines): cada ruta
declara su propio intérprete en el contexto de ruta, de modo que una navegación crea
una sesión nueva y salir de la página cancela todos los temporizadores pendientes.

## No imite a la máquina

Reglas que mantienen honesta la proyección:

- No guarde `isLoading`, `isOpen` o `step` en el estado local si la máquina ya los
  modela.
- No llame a `service.send` dentro de un render. Envíe desde un manejador de eventos
  o un efecto.
- No lea `service.context` directamente en un componente que debe actualizarse cuando
  cambia; use un selector.
- No deshabilite un control como medida de seguridad. Las guardas son la medida de
  seguridad.
- No renderice manualmente un valor de máquina diferente; derívelo de la instantánea.

## A dónde ir a continuación

- [Servicios](/docs/services) — el ciclo de vida que hay detrás de los hooks.
- [Etiquetas](/docs/tags) — seleccionar por rol en lugar de por estado exacto.
- [Del servicio a la pantalla](/docs/flow-react) — el flujo de renderizado completo.
- [Recorridos de máquinas](/docs/machines) — cada página de la galería usa estos
  hooks.
