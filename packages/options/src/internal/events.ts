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
 * @param node - State node configuration.
 *
 * @returns Array of event strings.
 */
export const constructEventsMap = (node: any): string[] => {
  const out: string[] = [];

  const on = node?.on;
  if (on) out.push(...Object.keys(on));

  const actors = node?.actors;
  if (actors) {
    for (const [key, actor] of Object.entries<any>(actors)) {
      if (isChildConfig(actor)) {
        const on = (actor as any).on;
        if (on) Object.keys(on).forEach(k => out.push(`${key}::on::${k}`));
      } else if ('next' in actor) {
        out.push(`${key}::next`);
        out.push(`${key}::error`);
      } else {
        out.push(`${key}::then`);
        out.push(`${key}::catch`);
      }
    }
  }

  const states = node?.states;
  if (states) {
    Object.values(states).forEach(state => out.push(...constructEventsMap(state)));
  }

  return out;
};
