import { docsMachine } from '#/machines/docs/docs';

import { NODES, RING_RADIUS } from '../-data';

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
