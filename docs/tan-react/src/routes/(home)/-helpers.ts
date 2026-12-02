import { docsMachine } from '#/machines/docs';
import { roadmapMachine } from '#/machines/roadmap';

import { NODE_RADIUS, NODES, RING_RADIUS, STAGE_ANGLE } from './-data';

export const nodePosition = (index: number) => {
  const angle = (-90 + (360 / NODES.length) * index) * (Math.PI / 180);

  return {
    left: `${50 + RING_RADIUS * Math.cos(angle)}%`,
    top: `${50 + RING_RADIUS * Math.sin(angle)}%`,
  };
};

export const AUTO_DELAY_MS = (() => {
  const delay = docsMachine.delays?.RESOLVE?.valueOf();
  return typeof delay === 'number' ? delay : 5_000;
})();

/** Screen angle of stage `index`, clockwise from 3 o'clock. */
export const stageAngle = (index: number) => -90 + STAGE_ANGLE * index;

/**
 * Duration of the auto-advance delay declared on the roadmap machine, in
 * milliseconds. The tick arc uses it exactly so the arc completes when the
 * transition fires.
 */
export const ROADMAP_AUTO_DELAY_MS = (() => {
  const delay = roadmapMachine.delays?.AUTO?.valueOf();
  return typeof delay === 'number' ? delay : 6000;
})();

/** Position of stage `index` on the ring, starting at 12 o'clock. */
export const stagePosition = (index: number) => {
  const angle = stageAngle(index) * (Math.PI / 180);

  return {
    left: `${50 + NODE_RADIUS * Math.cos(angle)}%`,
    top: `${50 + NODE_RADIUS * Math.sin(angle)}%`,
  };
};
