import { describe, expect, test } from 'vite-plus/test';

import {
  GUIDE_ENTRIES,
  findGuide,
  guideNeighbours,
  machineGuide,
} from '../content/guide';
import { MACHINES } from '../routes/machines/-data';

describe('#01 => documentation guide', () => {
  const react = findGuide('react');
  const flowAuthoring = findGuide('flow-authoring');
  const assign = findGuide('assign');
  const guardBatch = findGuide('guard-batch');
  const lastActionHelper = findGuide('stop-timer');
  const firstGuardHelper = findGuide('is-value');

  test('#01 => index is in group start', () =>
    expect(findGuide('index')?.group).toBe('start'));

  test('#02 => machines is in group machines', () =>
    expect(findGuide('machines')?.group).toBe('machines'));

  test('#03 => there are 20 machines', () => expect(MACHINES).toHaveLength(20));

  test('#04 => every machine has a guide entry', () => {
    for (const machine of MACHINES) {
      expect(machineGuide(machine.slug), machine.slug).toBeDefined();
    }
  });

  test('#05 => every guide entry exposes its machine slug', () => {
    for (const machine of MACHINES) {
      expect(machineGuide(machine.slug)?.machine).toBe(machine.slug);
    }
  });

  test('#06 => every guide entry exposes its title', () => {
    for (const machine of MACHINES) {
      expect(machineGuide(machine.slug)?.title).toBe(machine.title);
    }
  });

  test('#07 => there are more than 40 guide entries', () =>
    expect(GUIDE_ENTRIES.length).toBeGreaterThan(40));

  test('#08 => every guide entry exposes headings', () => {
    for (const entry of GUIDE_ENTRIES) {
      expect(entry.headings.length, entry.basePath).toBeGreaterThan(0);
    }
  });

  test('#09 => react is defined', () => expect(react).toBeDefined());

  test('#10 => flow-authoring is defined', () =>
    expect(flowAuthoring).toBeDefined());

  test('#11 => assign is defined', () => expect(assign).toBeDefined());
  test('#12 => guard-batch is defined', () => expect(guardBatch).toBeDefined());
  test('#13 => stop-timer is defined', () => expect(lastActionHelper).toBeDefined());
  test('#14 => is-value is defined', () => expect(firstGuardHelper).toBeDefined());

  test('#15 => next after react is flow-authoring', () =>
    expect(guideNeighbours(react!).next?.basePath).toBe('flow-authoring'));

  test('#16 => previous before flow-authoring is react', () =>
    expect(guideNeighbours(flowAuthoring!).previous?.basePath).toBe('react'));

  test('#17 => previous before assign is react', () =>
    expect(guideNeighbours(assign!).previous?.basePath).toBe('react'));

  test('#18 => next after guard-batch is flow-authoring', () =>
    expect(guideNeighbours(guardBatch!).next?.basePath).toBe('flow-authoring'));

  test('#19 => next after stop-timer is is-value', () =>
    expect(guideNeighbours(lastActionHelper!).next?.basePath).toBe('is-value'));

  test('#20 => previous before is-value is stop-timer', () =>
    expect(guideNeighbours(firstGuardHelper!).previous?.basePath).toBe(
      'stop-timer',
    ));
});
