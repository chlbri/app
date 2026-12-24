---
title: 'Personaje de juego'
summary:
  'Estar vivo es un estado padre: el movimiento, el salto y el ataque heredan un HIT
  letal de su ancestro.'
group: machines
order: 12
machine: character
tags:
  - jerarquía
  - transiciones-heredadas
  - acciones-entrada
  - guardas
---

## La idea

Un personaje de juego es un caso perfecto para la jerarquía. La inactividad, el
movimiento, el salto y el ataque no son cuatro modos independientes; son cuatro
formas de estar **vivo**. Un golpe puede impactar en cualquiera de ellos, y un golpe
letal debería terminar con todo el árbol, no solo con el subestado actual.

La máquina lo modela directamente:

<figure style="margin:1.5rem 0">
<svg xmlns="http://www.w3.org/2000/svg" id="diagram-char" role="img" viewBox="0 0 720 220" style="display:block;width:100%;height:auto">
<title>Jerarquía del personaje: alive con cuatro hijos, más dead</title>
<style>
#diagram-char text { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
#diagram-char .box { fill: var(--color-mono-panel, #2e2f28); stroke: var(--color-mono-line, #49483e); stroke-width: 1.6; }
#diagram-char .inner { fill: var(--color-mono-bg, #272822); stroke: var(--color-mono-line, #49483e); stroke-width: 1.6; }
#diagram-char .state { fill: var(--color-mono-fg, #f8f8f2); font-size: 15px; font-weight: 600; }
#diagram-char .small { fill: var(--color-mono-fg, #f8f8f2); font-size: 13px; font-weight: 600; }
#diagram-char .event { fill: var(--color-mono-orange-light, #ffb86c); font-size: 11px; font-weight: 600; letter-spacing: 0.06em; }
#diagram-char .flow { fill: none; stroke: var(--color-mono-comment, #a09c88); stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; }
#diagram-char .arrow { fill: var(--color-mono-comment, #a09c88); }
#diagram-char .note { fill: var(--color-mono-comment, #a09c88); font-size: 12px; }
#diagram-char .code { fill: var(--color-mono-fg, #f8f8f2); font-size: 12.5px; }
#diagram-char .accent { fill: var(--color-mono-orange-light, #ffb86c); font-size: 12.5px; }
</style>
<defs>
<marker id="diagram-char-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
<path class="arrow" d="M0,0 L10,5 L0,10 Z"/>
</marker>
</defs>
<rect class="box" x="200" y="20" width="160" height="48" rx="10"/><text class="state" x="280.0" y="44.0" text-anchor="middle" dominant-baseline="central">alive</text>
<rect class="box" x="560" y="20" width="120" height="48" rx="10"/><text class="state" x="620.0" y="44.0" text-anchor="middle" dominant-baseline="central">dead</text>
<rect class="box" x="30" y="140" width="100" height="48" rx="10"/><text class="state" x="80.0" y="164.0" text-anchor="middle" dominant-baseline="central">idle</text>
<rect class="box" x="150" y="140" width="100" height="48" rx="10"/><text class="state" x="200.0" y="164.0" text-anchor="middle" dominant-baseline="central">moving</text>
<rect class="box" x="270" y="140" width="100" height="48" rx="10"/><text class="state" x="320.0" y="164.0" text-anchor="middle" dominant-baseline="central">jumping</text>
<rect class="box" x="400" y="140" width="100" height="48" rx="10"/><text class="state" x="450.0" y="164.0" text-anchor="middle" dominant-baseline="central">attacking</text>
<path class="flow" d="M 280 68 V 100 H 80"/>
<path class="flow" d="M 280 100 H 450"/>
<path class="flow" d="M 80 100 V 136" marker-end="url(#diagram-char-arrow)"/>
<path class="flow" d="M 200 100 V 136" marker-end="url(#diagram-char-arrow)"/>
<path class="flow" d="M 320 100 V 136" marker-end="url(#diagram-char-arrow)"/>
<path class="flow" d="M 450 100 V 136" marker-end="url(#diagram-char-arrow)"/></svg>
</figure>

`HIT` se declara una sola vez en `alive`, y cada hijo lo hereda.

## Los estados

| Estado            | Significado                         |
| ----------------- | ----------------------------------- |
| `alive.idle`      | Quieto.                             |
| `alive.moving`    | Caminando o corriendo.              |
| `alive.jumping`   | En el aire.                         |
| `alive.attacking` | Comprometido con un golpe (900 ms). |
| `dead`            | El personaje está en el suelo.      |

## Los eventos

| Evento   | Significado                                                  |
| -------- | ------------------------------------------------------------ |
| `MOVE`   | Empezar a moverse.                                           |
| `RETURN` | Dejar de moverse y volver a idle.                            |
| `JUMP`   | Salir del suelo.                                             |
| `LAND`   | Volver a idle tras un salto.                                 |
| `ATTACK` | Golpear si la resistencia es de al menos 20.                 |
| `HIT`    | Recibir daño; letal si los HP son iguales o inferiores a 20. |
| `HEAL`   | Restaurar 30 HP y volver a idle.                             |
| `REFILL` | Restaurar 30 de resistencia sin cambiar de estado.           |
| `REVIVE` | Volver de la muerte con 60 HP y 60 de resistencia.           |

## Flujo: el movimiento

1. `alive.idle` recibe `MOVE` y entra en `alive.moving`.
2. `RETURN` desde `moving` entra en `alive.idle`.
3. `JUMP` desde `idle` o `moving` entra en `alive.jumping`.
4. `LAND` desde `jumping` entra en `alive.idle` y escribe un mensaje de aterrizaje.

Cada destino es una ruta completa. Los estados hijos no dependen de un padre actual
implícito.

## Flujo: el ataque

`ATTACK` lo declaran `idle`, `moving` y `jumping`, siempre con la misma guarda:

```ts
ATTACK: { guards: 'canAttack', target: '/alive/attacking' },
```

1. `canAttack` exige `stamina >= 20`.
2. Entrar en `alive.attacking` ejecuta la acción de entrada `spendStamina`, que
   resta 20.
3. El estado arma `RECOVER` (900 ms).
4. Cuando se dispara el temporizador, `strike` suma 25 XP y vuelve a `alive.idle`.

El coste de resistencia es una acción de entrada, no una acción de transición, porque
es una propiedad de **estar en** el estado de ataque. La guarda lee la resistencia
antes de que se pague el coste, así que la transición se rechaza cuando el personaje
no puede permitírsela.

## Flujo: el golpe heredado

`HIT` se declara en `alive`, así que está disponible desde cada hijo:

```ts
alive: {
  on: {
    HIT: [
      { guards: 'lethal', target: '/dead', actions: 'kill' },
      { target: '/alive/idle', actions: 'wound' },
    ],
  },
  states: { /* … */ },
}
```

- Si `hp <= 20`, `lethal` pasa y la máquina apunta a `/dead`. Eso sale de todo el
  subárbol `alive`, cancela el temporizador de ataque y ejecuta `kill` (HP a 0).
- En caso contrario, el fallback apunta a `/alive/idle` y ejecuta `wound`, restando
  20 HP.

Una sola transición cubre cuatro subestados. Sin jerarquía, habría que repetirla en
cada hijo, y un hijo nuevo carecería de ella en silencio.

## Flujo: recuperación y reaparición

- `HEAL` se declara en `alive`; vuelve a `idle` y restaura 30 HP, con un máximo
  de 100.
- `REFILL` se declara en `alive` sin destino; solo añade resistencia, así que el
  personaje permanece en el subestado actual.
- `REVIVE` solo lo declara `dead`; entra en `alive.idle` y restaura 60 HP y 60 de
  resistencia.

La transición de reaparición es la única forma de volver al árbol. `dead` no tiene un
`HIT` heredado, porque no es hijo de `alive`; es un hermano.

## Mecanismos de statechart

### Una transición heredada

El `HIT` del nivel padre está disponible en los cuatro hijos. Es el uso práctico más
claro de los estados compuestos: un peligro compartido que puede interrumpir
cualquier actividad.

### Acciones de entrada para los costes

`spendStamina` es una acción de entrada en `attacking`. Cualquier transición que
entra en el estado paga el coste, y una transición que sale antes de que se dispare
el temporizador simplemente cancela la recuperación. La página no tiene que acordarse
de restar resistencia antes de enviar `ATTACK`.

### Destinos anidados

Destinos como `/alive/attacking` y `/alive/idle` son absolutos. Hacen imposible
referirse por accidente a un `dead.idle` o a un `idle` de nivel raíz.

### Guardas para sobrevivir

`canAttack` y `lethal` son predicados puros sobre el contexto. La máquina no puede
atacar sin resistencia ni sobrevivir a un golpe letal, independientemente de lo que
muestre la interfaz.

## Pruébalo en la página interactiva

- Muévete, salta y ataca; cada estado hijo tiene su propio visual.
- Ataca hasta que la resistencia sea baja: `ATTACK` deja de estar disponible cuando
  falla la guarda.
- Recibe golpes hasta que los HP sean 20 o menos y luego uno más: el `HIT` del padre
  envía todo el árbol a `dead`.
- Cúrate y recarga para continuar; revive tras la muerte para reiniciar la lucha.

## Lee el código

- [Página interactiva](/machines/character)
- [Código fuente de la máquina](https://github.com/chlbri/app/blob/main/packages/machines/src/machines/character/character.fsm.ts)
- Conceptos relacionados: [Jerarquía y estados anidados](/docs/hierarchy),
  [Acciones](/docs/actions), [Guardas](/docs/guards)
