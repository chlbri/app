import { NODES, RING_RADIUS } from '../-data';

export const nodePosition = (index: number) => {
  const angle = (-90 + (360 / NODES.length) * index) * (Math.PI / 180);

  return {
    left: `${50 + RING_RADIUS * Math.cos(angle)}%`,
    top: `${50 + RING_RADIUS * Math.sin(angle)}%`,
  };
};
