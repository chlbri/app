import { cn } from '../cn';

export interface MarkdownProps {
  /** HTML compiled from the markdown source by content-collections. */
  html: string;
  className?: string;
}

/**
 * Renders the compiled markdown body.
 *
 * The markup comes from local files written by the documentation team, compiled
 * at build time by `content-collections` — no user input ever reaches
 * `dangerouslySetInnerHTML`.
 */
export function Markdown({ html, className }: MarkdownProps) {
  return (
    <div
      className={cn('markdown-content', className)}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
