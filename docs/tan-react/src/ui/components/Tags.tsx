import { cn } from '../cn';

export interface TagsProps {
  tags: readonly string[];
  className?: string;
  /** Number of tags rendered before collapsing the rest into `+n`. */
  max?: number;
}

/**
 * Small pill list used by the example cards and the detail header.
 *
 * Adapted from the `beme.dev` blog tag list — collapsed rather than wrapped so a
 * card keeps a stable height whatever the frontmatter contains.
 */
export function Tags({ tags, className, max = 4 }: TagsProps) {
  const shown = tags.slice(0, max);
  const rest = tags.length - shown.length;

  return (
    <div className={cn('flex flex-wrap items-center gap-1.5', className)}>
      {shown.map(tag => (
        <span
          key={tag}
          className='border-mono-orange-light/25 bg-mono-orange-light/10 text-mono-orange-light text-2xs inline-flex items-center rounded-full border px-2 py-0.5 font-mono whitespace-nowrap'
        >
          {tag}
        </span>
      ))}

      {rest > 0 ? (
        <span className='border-mono-line bg-mono-panel text-mono-comment text-2xs inline-flex items-center rounded-full border px-2 py-0.5 font-mono whitespace-nowrap'>
          +{rest}
        </span>
      ) : null}
    </div>
  );
}
