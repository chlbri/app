---
title: 'Network handshake'
summary:
  'A race between an event and a timeout: success wins if it arrives first, and
  leaving connecting cancels the loser.'
group: machines
order: 16
machine: network
tags:
  - race
  - timeouts
  - retries
  - after
---

## The idea

Connecting to a network is a handshake with a deadline. Either the success event
arrives before the timeout, or the timeout fires first. There is no third outcome and
no `isConnecting` flag left behind.

The machine models the race directly:

```ts
connecting: {
  after: { TIMEOUT: { target: '/error', actions: 'timeout' } },
  on: {
    SUCCESS: { target: '/online', actions: 'online' },
    TIMEOUT: { target: '/error', actions: 'timeout' },
  },
},
```

## The states

| State        | Meaning                                  | What can happen next                  |
| ------------ | ---------------------------------------- | ------------------------------------- |
| `offline`    | No connection.                           | `CONNECT` → `connecting`              |
| `connecting` | Waiting for the handshake.               | `SUCCESS`; `TIMEOUT`; `after TIMEOUT` |
| `online`     | Handshake accepted; the link is healthy. | `PING`; `DISCONNECT` → `offline`      |
| `error`      | The handshake failed or timed out.       | `RETRY`; `CONNECT` → `connecting`     |

## The events

| Event        | Meaning                                  |
| ------------ | ---------------------------------------- |
| `CONNECT`    | Open a socket and begin the handshake.   |
| `SUCCESS`    | The remote side completed the handshake. |
| `TIMEOUT`    | Force the timeout outcome manually.      |
| `RETRY`      | Retry while the budget allows it.        |
| `DISCONNECT` | Close an online link.                    |
| `PING`       | Send a packet and record the echo.       |

## Flow: the race

1. `offline` receives `CONNECT`. `begin` increments `attempts` and the machine enters
   `connecting`.
2. Entering `connecting` arms `TIMEOUT` (2.8 s).
3. If `SUCCESS` arrives first, the machine exits `connecting`, enters `online`, and
   the pending `TIMEOUT` is cancelled. `online` resets `attempts` and sets a latency
   message.
4. If the timer fires first, the machine enters `error` and writes a timeout message.
5. A manual `TIMEOUT` event produces the same outcome. It is useful for a demo
   button.

The key guarantee: whichever outcome arrives first wins, and the loser cannot fire
later. The timer belongs to `connecting`; leaving the state cancels it.

## Flow: retries

`error` declares `RETRY` with a guarded candidate and an unguarded fallback:

```ts
RETRY: [
  { guards: 'canRetry', target: '/connecting', actions: 'retry' },
  { actions: 'exhausted' },
];
```

`canRetry` requires `attempts < 3`. After three failed attempts, `RETRY` only updates
the message; the machine stays in `error`. `CONNECT` is still available as a manual
restart, which increments the attempt counter again.

The retry transition targets `connecting`, so it re-arms the timeout. Each retry has
its own fresh deadline.

## Flow: online

- `PING` runs `ping` (increments `packets`) and `receipt` (writes a message), and
  stays in `online`.
- `DISCONNECT` enters `offline` and clears the latency.

The online state is stable: no timers are armed, and only an explicit event can leave
it. A heartbeat or a periodic ping would be modeled as an activity if the demo needed
it.

## Statechart mechanisms

### Race by state lifetime

The timeout is not a promise race in an action. It is a delayed transition owned by
`connecting`. Entering the state arms it; leaving the state cancels it. This is the
same mechanism as the checkout approval and the garage door arrival.

### A guarded retry budget

`attempts` is context because it only feeds a guard. The states `connecting`,
`online` and `error` describe the behavior. The budget is finite and visible in one
guard.

### Manual and automatic triggers

`TIMEOUT` exists both as an `after` transition and as an `on` transition. The `on`
version lets the page demonstrate the failure path without waiting 2.8 seconds. Both
target the same state and run the same action, so the semantics are identical.

### Tags for link status

`down`, `busy`, `up` and `failed` describe the connection at a glance. A status
indicator can select by tag instead of matching every state name.

## Try it on the live page

- Connect and send `SUCCESS` before the timeout: the link goes online.
- Connect and wait 2.8 seconds, or press `TIMEOUT`: the link goes to error.
- Retry three times and watch the budget exhaust.
- While online, ping to increment the packet counter, then disconnect.

## Read the code

- [Live page](/machines/network)
- [Machine source](https://github.com/chlbri/app/blob/main/docs/tan-react/src/routes/machines/network/-machine.ts)
- Related concepts: [`after`](/docs/time), [Guards](/docs/guards),
  [The timer loop](/docs/flow-time)
