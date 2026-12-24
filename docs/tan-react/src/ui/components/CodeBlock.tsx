import { tokenizeLine, type CodeLanguage } from '#/content/highlight';

import { cn } from '../cn';

export interface CodeBlockProps {
  code: string;
  lang?: CodeLanguage;
  title?: string;
  className?: string;
  /** Extra classes for the scrollable `<pre>` body. */
  bodyClassName?: string;
  /** Show the line-number gutter. Defaults to `true`. */
  lineNumbers?: boolean;
}

export function CodeBlock({
  code,
  lang = 'ts',
  title,
  className,
  bodyClassName,
  lineNumbers = true,
}: CodeBlockProps) {
  const lines = code.replace(/\n$/, '').split('\n');
  const snippetName = title ?? `snippet.${lang === 'bash' ? 'sh' : lang}`;

  return (
    <div
      className={cn(
        'overflow-hidden rounded-xl border border-mono-line bg-mono-bg shadow-lg shadow-black/20',
        className,
      )}
    >
      <div className='border-mono-line bg-mono-panel flex items-center gap-2 border-b px-4 py-2'>
        <span className='bg-mono-red/80 h-2.5 w-2.5 rounded-full' />
        <span className='bg-mono-yellow/80 h-2.5 w-2.5 rounded-full' />
        <span className='bg-mono-green/80 h-2.5 w-2.5 rounded-full' />

        <span className='text-mono-comment ml-2 truncate font-mono text-xs'>
          {snippetName}
        </span>
      </div>

      <pre
        tabIndex={0}
        role='region'
        aria-label={snippetName}
        className={cn(
          'overflow-y-auto overscroll-contain  p-4 font-mono text-2xs md:text-xs leading-relaxed',
          bodyClassName,
        )}
      >
        <code>
          {lines.map((line, i) => (
            <span key={i} className='flex min-w-max'>
              {lineNumbers ? (
                <span className='text-mono-comment w-7 shrink-0 text-right select-none'>
                  {i + 1}
                </span>
              ) : null}
              <span className={cn('whitespace-pre', lineNumbers && 'pl-4')}>
                {tokenizeLine(line, lang).map((token, j) => (
                  <span key={j} className={token.className}>
                    {token.text}
                  </span>
                ))}
              </span>
            </span>
          ))}
        </code>
      </pre>
    </div>
  );
}
