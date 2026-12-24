---
title: 'Machine walkthroughs'
summary:
  'One deep explanation per example machine, grouped by family and mapped to the live
  page and the source file.'
group: machines
order: 0
tags:
  - examples
  - gallery
---

## What these walkthroughs are

The [live gallery](/machines) contains twenty machines, each running on its own page
with its own interpreter. These walkthroughs explain the **why** behind each one:

- the domain sentence the machine encodes;
- the role of every state;
- the payload and intent of every event;
- the flows that matter, step by step;
- the statechart mechanisms the machine demonstrates;
- what to try on the live page.

They are not API reference pages. They are reading guides for the configs in
`packages/machines/src/machines/<slug>/<slug>.fsm.ts`.

## How to read a walkthrough

Each page follows the same shape:

1. **The idea** — the invariant in one paragraph.
2. **The states** — a table of what each state means and what can happen next.
3. **The events** — the typed inputs the page can send.
4. **Flows** — the important sequences, including the failure and cancellation paths.
5. **Statechart mechanisms** — why this machine is in the gallery.
6. **Try it** — the interactions that make the behavior visible.
7. **Read the code** — links to the live page and the source file.

If you are learning the library, read one machine per concept: traffic light for
`after`, vending for payload guards, coffee for hierarchy, pomodoro for twin states.

## Motion & infrastructure

Things that move. Their philosophy is timing, direction and physical preconditions.

| Machine                                       | Teaches                                          | Live page                       |
| --------------------------------------------- | ------------------------------------------------ | ------------------------------- |
| [Traffic light](/docs/machines/traffic-light) | Timed cycle, tags, emergency branch              | [Open](/machines/traffic-light) |
| [Elevator](/docs/machines/elevator)           | Direction as state, retargeting, delayed arrival | [Open](/machines/elevator)      |
| [Garage door](/docs/machines/garage-door)     | Reversal mid-travel, idempotent commands         | [Open](/machines/garage-door)   |
| [Rocket launch](/docs/machines/rocket)        | Activities, countdown, guarded preflight         | [Open](/machines/rocket)        |

## Commerce

Things that trade. Each step has a price, a guard and a receipt.

| Machine                                   | Teaches                                         | Live page                  |
| ----------------------------------------- | ----------------------------------------------- | -------------------------- |
| [Vending machine](/docs/machines/vending) | Credit context, payload guards, delayed drop    | [Open](/machines/vending)  |
| [ATM](/docs/machines/atm)                 | Ordered PIN candidates, balance guard, dispense | [Open](/machines/atm)      |
| [Checkout](/docs/machines/checkout)       | Funnel, guarded steps, processing race          | [Open](/machines/checkout) |
| [Order fulfilment](/docs/machines/order)  | Pipeline, automatic progression, back-steps     | [Open](/machines/order)    |

## Home & hardware

Appliances and rooms. The interesting part is the safe sequence underneath.

| Machine                                   | Teaches                                       | Live page                    |
| ----------------------------------------- | --------------------------------------------- | ---------------------------- |
| [Coffee machine](/docs/machines/coffee)   | Compound brewing journey, parent cancellation | [Open](/machines/coffee)     |
| [Thermostat](/docs/machines/thermostat)   | Two temperatures, explicit heating/cooling    | [Open](/machines/thermostat) |
| [Door lock](/docs/machines/door-lock)     | Keypad buffer, payload guards, lockout        | [Open](/machines/door-lock)  |
| [Washing machine](/docs/machines/washing) | Linear program, door guard                    | [Open](/machines/washing)    |
| [Desk lamp](/docs/machines/desk-lamp)     | A five-state cycle                            | [Open](/machines/desk-lamp)  |

## Software

Sessions, sockets, players and forms. The machine is the protocol.

| Machine                                     | Teaches                                       | Live page                      |
| ------------------------------------------- | --------------------------------------------- | ------------------------------ |
| [Authentication](/docs/machines/auth)       | Network as event source, guarded retry budget | [Open](/machines/auth)         |
| [Media player](/docs/machines/media-player) | Transport states, dynamic delays, twin state  | [Open](/machines/media-player) |
| [Network handshake](/docs/machines/network) | Timeout race, cancellation, retries           | [Open](/machines/network)      |
| [Form wizard](/docs/machines/wizard)        | Steps as states, validation as guards         | [Open](/machines/wizard)       |
| [Kanban ticket](/docs/machines/kanban)      | Workflow map, review gate, blocking branch    | [Open](/machines/kanban)       |

## Time & play

Timers and characters. Behavior has rhythm, stamina and consequences.

| Machine                                    | Teaches                                     | Live page                   |
| ------------------------------------------ | ------------------------------------------- | --------------------------- |
| [Pomodoro](/docs/machines/pomodoro)        | Twin-state countdown, `always`, pause state | [Open](/machines/pomodoro)  |
| [Game character](/docs/machines/character) | Hierarchy, inherited `HIT`, entry actions   | [Open](/machines/character) |

## Cross-cutting mechanisms

| Mechanism           | Walkthroughs                                  | Concept chapter                           |
| ------------------- | --------------------------------------------- | ----------------------------------------- |
| Delayed transitions | Traffic light, elevator, checkout, network    | [`after`](/docs/time)                     |
| Eventless settling  | Pomodoro, media player                        | [`always`](/docs/time)                    |
| Guarded candidates  | ATM, door lock, checkout                      | [Guards](/docs/guards)                    |
| Compound states     | Coffee, game character                        | [Hierarchy](/docs/hierarchy)              |
| Payload events      | Vending, ATM, door lock, wizard               | [Context & assign](/docs/context)         |
| Root transitions    | Checkout, order, wizard, kanban, media player | [Events & transitions](/docs/transitions) |
| Activities          | Rocket                                        | [Time: `after` and `always`](/docs/time)  |

## Beyond the gallery

The [roadmap section](/#roadmap) of the home page renders the authoring pipeline
itself itself as an animated machine. It is a good complement to these walkthroughs:
the machines here model domains, while the roadmap models the library's own build
flow.
