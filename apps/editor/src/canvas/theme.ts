import type { EditorTheme } from '../core/types';

export const theme: EditorTheme = {
  background: '#0a0e14',
  grid: { color: '#1b2433', size: 28 },
  node: {
    background: '#111722',
    border: '#2a3546',
    selectedBorder: '#4f8cff',
    text: '#e5e7eb',
    mutedText: '#8b98ab',
    radius: 14,
  },
  compound: {
    surface: 'rgba(17, 23, 34, 0.4)',
    border: '#2a3546',
    header: '#8b98ab',
  },
  edge: {
    on: '#7c8ba1',
    after: '#fbbf24',
    always: '#64748b',
    internal: '#64748b',
    selected: '#4f8cff',
  },
  pill: { background: '#1a2230', border: '#3b4a61', text: '#e5e7eb' },
  badge: {
    states: {
      background: 'rgba(79, 140, 255, 0.14)',
      border: 'rgba(79, 140, 255, 0.4)',
      text: '#9dc0ff',
    },
    events: {
      background: 'rgba(251, 191, 36, 0.12)',
      border: 'rgba(251, 191, 36, 0.36)',
      text: '#fcd34d',
    },
    activities: {
      background: 'rgba(52, 211, 153, 0.12)',
      border: 'rgba(52, 211, 153, 0.36)',
      text: '#6ee7b7',
    },
  },
  danger: '#f43f5e',
  selection: '#4f8cff',
  active: '#4f8cff',
  initial: '#8b98ab',
  handle: { fill: '#4f8cff', stroke: '#0a0e14' },
  font: {
    family:
      'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
    size: 12,
    weight: '500',
  },
};
