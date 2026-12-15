import { useId } from 'react';

/**
 * Returns a CSS-safe, per-instance id for SVG definitions (markers, patterns,
 * gradients). React's `useId` output contains colons that must not appear in
 * `url(#...)` references.
 */
export const useSvgId = (prefix: string) => {
  const raw = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  return `${prefix}-${raw}`;
};

export const SvgArrowMarker = ({
  id,
  color = 'var(--color-mono-comment)',
}: {
  id: string;
  color?: string;
}) => (
  <marker
    id={id}
    viewBox='0 0 10 10'
    refX='9'
    refY='5'
    markerWidth='6'
    markerHeight='6'
    orient='auto-start-reverse'
  >
    <path d='M 0 0 L 10 5 L 0 10 z' fill={color} />
  </marker>
);

export const SvgDotPattern = ({
  id,
  color = 'var(--color-mono-line)',
}: {
  id: string;
  color?: string;
}) => (
  <pattern id={id} width='20' height='20' patternUnits='userSpaceOnUse'>
    <circle cx='1.5' cy='1.5' r='1' fill={color} fillOpacity='0.55' />
  </pattern>
);
