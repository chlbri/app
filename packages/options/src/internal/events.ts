/**
 * Event helpers used by the option runtime.
 *
 * Vendored from `@bemedev/app` so this package stays independent from the
 * machine implementation while producing the same `eventsList`.
 */

import { isChildConfig } from './checkers/children';

/**
 * Collects every event string supported by a configuration and its descendants.
 *
 * Duplicates are removed while preserving the first occurrence order so
 * repeated event names across states produce a single entry.
 *
 * @param node - State node configuration.
 *
 * @returns Array of event strings.
 */
export const constructEventsMap = (node: any): string[] => {
  const out: string[] = [];

  const add = (value: string) => {
    if (!out.includes(value)) out.push(value);
  };

  const visit = (current: any) => {
    const on = current?.on;
    if (on) Object.keys(on).forEach(add);

    const actors = current?.actors;
    if (actors) {
      for (const [key, actor] of Object.entries<any>(actors)) {
        if (isChildConfig(actor)) {
          const childOn = (actor as any).on;
          if (childOn) {
            Object.keys(childOn).forEach(k => add(`${key}::on::${k}`));
          }
        } else if ('next' in actor) {
          add(`${key}::next`);
          add(`${key}::error`);
        } else {
          add(`${key}::then`);
          add(`${key}::catch`);
        }
      }
    }

    const states = current?.states;
    if (states) Object.values(states).forEach(visit);
  };

  visit(node);
  return out;
};
