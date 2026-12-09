---
title: 'isValue'
summary:
  "Vérifie qu'un chemin dans le contexte, le contexte privé ou l'événement est égal à
  l'une de plusieurs valeurs."
group: guard-helpers
order: 1
tags:
  - gardes
  - helper
---

## Ce qu'il fait

`isValue(path, ...values)` construit une garde qui renvoie `true` lorsque la valeur
située à `path` est strictement égale à l'une des valeurs fournies.

```ts
machine.provideOptions(({ isValue }) => ({
  guards: {
    isAdmin: isValue('context.role', 'admin'),
    isEditorOrAdmin: isValue('context.role', 'editor', 'admin'),
  },
}));
```

`isValue` provient du callback d'options, comme toute autre implémentation.

## Les chemins sont absolus

Contrairement aux helpers d'action comme `assign`, les chemins des helpers de garde
incluent leur branche :

| Chemin           | Lit                               |
| ---------------- | --------------------------------- |
| `context.count`  | Une propriété du contexte public  |
| `pContext.token` | Une propriété du contexte privé   |
| `context`        | L'objet contexte public entier    |
| `pContext`       | L'objet contexte privé entier     |
| `events`         | L'événement courant               |
| `events.type`    | Le type de l'événement courant    |
| `events.payload` | Le payload de l'événement courant |

Une garde comme `isValue('count', 1)` lirait `event.count`, et non `context.count`.
Utilisez toujours le préfixe.

## Égalité stricte

La comparaison utilise `===`. C'est l'outil approprié pour les chaînes de caractères,
les nombres, les booléens et `null` / `undefined`. Les objets et les tableaux sont
comparés par référence : comparer un enregistrement à un littéral fraîchement
construit ne donnera aucune correspondance.

## Payloads d'événement

```ts
machine.provideOptions(({ isValue }) => ({
  guards: {
    isConfirm: isValue('events.type', 'CONFIRM'),
    isSuccess: isValue('events.payload.status', 'success'),
  },
}));
```

## Pour continuer

- [isNotValue](/docs/is-not-value) — la négation.
- [isDefined](/docs/is-defined) / [isNotDefined](/docs/is-not-defined) — les
  raccourcis `undefined` / `null`.
- [guardBatch](/docs/guard-batch) — combiner plusieurs helpers de garde.
