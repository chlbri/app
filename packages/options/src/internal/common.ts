/**
 * Helpers shared by the synchronous and asynchronous option surfaces.
 *
 * @see -- module sync, -- module async
 */

import type { Contract } from '@bemedev/app-contract';
import { isDefined as _isDefined } from '@bemedev/app-contract/bemedev';
import { recompose } from '@bemedev/decompose';

import { type UtilityMap } from '../plugins';
import {
  reduceFnMapFilterArray,
  reduceFnMapFilterObject,
} from '../plugins/internal';
import { constructEventsMap } from './events';
import { isDefined, isNotDefined, isNotValue, isValue } from './guards';
import { byKey2 } from './objects';

/**
 * Creates the option helpers that do not depend on the sync/async mode.
 *
 * @param contract - Contract carrying the configuration.
 *
 * @returns Shared helpers plus the derived events list.
 */
export const createCommonHelpers = (contract: Contract) => {
  const config = contract.config as any;
  const eventsList = constructEventsMap(config);

  /**
   * Creates an action marking an activity or timer operation.
   *
   * @param name - Activity or timer operation name.
   *
   * @returns Action factory.
   */
  const timeAction =
    (name: string) =>
    (id: string) =>
    ({ context, pContext }: any) => ({ context, pContext, [name]: id });

  /**
   * Filters an array or object property of the context.
   *
   * @param key - Context key path to filter.
   * @param fn - Filter predicate or predicate map.
   *
   * @returns Action filtering the property.
   */
  const filter = (key: string, fn: any) => (state: any) => {
    const currentValue = byKey2.low(state.context, key);
    let filteredValue: any;

    if (Array.isArray(currentValue)) {
      const predicate = reduceFnMapFilterArray(fn, ...eventsList);
      filteredValue = currentValue.filter((item, index) =>
        predicate(item, index, state),
      );
    } else if (_isDefined(currentValue) && typeof currentValue === 'object') {
      const predicate = reduceFnMapFilterObject(fn, ...eventsList);
      filteredValue = Object.entries(currentValue).reduce((acc, [objKey, value]) => {
        if (predicate(value, state)) acc[objKey] = value;
        return acc;
      }, {} as any);
    }

    return {
      mergers: [
        { key: key as any, source: recompose({ [key]: filteredValue }) as any },
      ],
    };
  };

  /**
   * Erases context properties.
   *
   * @param keys - Key paths to erase.
   *
   * @returns Action erasing the properties.
   */
  const erase =
    (...keys: string[]) =>
    () => ({
      mergers:
        keys.length === 0
          ? [{ source: undefined }]
          : keys.map(key => ({
              key: key as any,
              source: recompose.low({ [key]: undefined }) as any,
            })),
    });

  /**
   * Creates an action marking the current event for resending.
   *
   * @param resend - Value forwarded as the `resend` marker.
   *
   * @returns Action factory returning the resend marker.
   */
  const resend = (resend: any) => () => ({ resend });

  /**
   * Creates an action forcing the emission of the current event.
   *
   * @param forceSend - Value forwarded as the `forceSend` marker.
   *
   * @returns Action factory returning the force-send marker.
   */
  const forceSend = (forceSend: any) => () => ({ forceSend });

  /** Action factory pausing the activity identified by its argument. */
  const pauseActivity = timeAction('pauseActivity');
  /** Action factory resuming the activity identified by its argument. */
  const resumeActivity = timeAction('resumeActivity');
  /** Action factory stopping the activity identified by its argument. */
  const stopActivity = timeAction('stopActivity');
  /** Action factory pausing the timer identified by its argument. */
  const pauseTimer = timeAction('pauseTimer');
  /** Action factory resuming the timer identified by its argument. */
  const resumeTimer = timeAction('resumeTimer');
  /** Action factory stopping the timer identified by its argument. */
  const stopTimer = timeAction('stopTimer');

  const utilities: UtilityMap = {
    isValue: { sync: isValue, async: isValue },
    isNotValue: { sync: isNotValue, async: isNotValue },
    isDefined: { sync: isDefined, async: isDefined },
    isNotDefined: { sync: isNotDefined, async: isNotDefined },
    filter: { sync: filter, async: filter },
    erase: { sync: erase, async: erase },
    pauseActivity: { sync: pauseActivity, async: pauseActivity },
    resumeActivity: { sync: resumeActivity, async: resumeActivity },
    stopActivity: { sync: stopActivity, async: stopActivity },
    pauseTimer: { sync: pauseTimer, async: pauseTimer },
    resumeTimer: { sync: resumeTimer, async: resumeTimer },
    stopTimer: { sync: stopTimer, async: stopTimer },
    resend: { sync: resend, async: resend },
    forceSend: { sync: forceSend, async: forceSend },
  };

  return {
    eventsList,
    utilities,
    isValue,
    isNotValue,
    isDefined,
    isNotDefined,
    filter,
    erase,
    timeAction,
    resend,
    forceSend,
  };
};
