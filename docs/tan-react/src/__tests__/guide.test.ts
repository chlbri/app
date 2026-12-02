import { describe, expect, test } from 'vite-plus/test';

import { GUIDE_ENTRIES, findGuide, machineGuide } from '../content/guide';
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
      expect(entry.headings.length, entry._meta.path).toBeGreaterThan(0);
    }
  });
});
