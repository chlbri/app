import { roadmapMachine } from '#/machines/docs/roadmap';

import { NODE_RADIUS, STAGE_ANGLE } from '../-data';

/** Screen angle of stage `index`, clockwise from 3 o'clock. */
export const stageAngle = (index: number) => -90 + STAGE_ANGLE * index;

/**
 * Duration of the auto-advance delay declared on the machine, in milliseconds.
 * The tick arc uses it exactly so the arc completes when the transition fires.
 */
export const AUTO_DELAY_MS = (() => {
  const delay = roadmapMachine.delays?.AUTO?.valueOf();
  return typeof delay === 'number' ? delay : 6000;
})();

/** Position of stage `index` on the ring, starting at 12 o'clock. */
export const nodePosition = (index: number) => {
  const angle = stageAngle(index) * (Math.PI / 180);

  return {
    left: `${50 + NODE_RADIUS * Math.cos(angle)}%`,
    top: `${50 + NODE_RADIUS * Math.sin(angle)}%`,
  };
};
