import { describe, expect, test } from 'vite-plus/test';

import {
  GUIDE_ENTRIES,
  findGuide,
  guideNeighbours,
  machineGuide,
} from '../content/guide';
import { MACHINES } from '../routes/machines/-data';

describe('documentation guide', () => {
  test('registers the two index documents', () => {
    expect(findGuide('index')?.group).toBe('start');
    expect(findGuide('machines')?.group).toBe('machines');
  });

  test('has one walkthrough for every machine in the gallery', () => {
    expect(MACHINES).toHaveLength(20);

    for (const machine of MACHINES) {
      const entry = machineGuide(machine.slug);

      expect(entry, machine.slug).toBeDefined();
      expect(entry?.machine).toBe(machine.slug);
      expect(entry?.title).toBe(machine.title);
    }
  });

  test('every document exposes an outline', () => {
    expect(GUIDE_ENTRIES.length).toBeGreaterThan(40);

    for (const entry of GUIDE_ENTRIES) {
      expect(entry.headings.length, entry.basePath).toBeGreaterThan(0);
    }
  });

  test('the helper pages are isolated from the main reading order', () => {
    const react = findGuide('react');
    const flowAuthoring = findGuide('flow-authoring');
    const assign = findGuide('assign');
    const guardBatch = findGuide('guard-batch');
    const lastActionHelper = findGuide('stop-timer');
    const firstGuardHelper = findGuide('is-value');

    expect(react).toBeDefined();
    expect(flowAuthoring).toBeDefined();
    expect(assign).toBeDefined();
    expect(guardBatch).toBeDefined();
    expect(lastActionHelper).toBeDefined();
    expect(firstGuardHelper).toBeDefined();

    // The main order skips the helpers entirely.
    expect(guideNeighbours(react!).next?.basePath).toBe('flow-authoring');
    expect(guideNeighbours(flowAuthoring!).previous?.basePath).toBe('react');

    // The helper island is bounded by the surrounding main pages.
    expect(guideNeighbours(assign!).previous?.basePath).toBe('react');
    expect(guideNeighbours(guardBatch!).next?.basePath).toBe('flow-authoring');

    // Action and guard helpers form one chain.
    expect(guideNeighbours(lastActionHelper!).next?.basePath).toBe('is-value');
    expect(guideNeighbours(firstGuardHelper!).previous?.basePath).toBe('stop-timer');
  });
});
