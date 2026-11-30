import { cn } from '../cn';

/**
 * Minimal Monokai-flavored syntax highlighter.
 *
 * A tiny tokenizer is enough for documentation snippets: comments, strings,
 * keywords, @bemedev package names and numbers are colored exactly the way the
 * Monokai editor colors them. No highlighting dependency required.
 */

const TS_PATTERN =
  /(\/\/[^\n]*)|('(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*")|(\b(?:import|from|export|const|let|return|function|type|interface|new|await|async|default|true|false|null|undefined|never|as|satisfies)\b)|(@bemedev\/[a-z0-9-]+)|(\b\d+(?:\.\d+)?\b)/g;

const BASH_PATTERN =
  /(#[^\n]*)|(\b(?:npx|pnpm|npm|node|cd|app-cli)\b)|(--[a-z][a-z0-9-]*)|(@bemedev\/[a-z0-9-]+)/g;

const CLASSES = [
  'italic text-mono-comment', // 1 — comment
  'text-mono-yellow', // 2 — string
  'text-mono-red', // 3 — keyword
  'text-mono-orange-light', // 4 — package
  'text-mono-purple', // 5 — number
];

type Token = { text: string; cls?: string };

const tokenize = (line: string, lang: string): Token[] => {
  const pattern = lang === 'bash' ? BASH_PATTERN : TS_PATTERN;
  pattern.lastIndex = 0;

  const tokens: Token[] = [];
  let last = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(line)) !== null) {
    if (match.index > last) {
      tokens.push({ text: line.slice(last, match.index) });
    }

    const groupIndex = match.slice(1).findIndex(group => group !== undefined);
    const cls = groupIndex >= 0 ? CLASSES[groupIndex] : undefined;

    tokens.push({ text: match[0], cls });
    last = match.index + match[0].length;
  }

  if (last < line.length) {
    tokens.push({ text: line.slice(last) });
  }

  return tokens;
};

export interface CodeBlockProps {
  code: string;
  lang?: 'ts' | 'tsx' | 'bash';
  title?: string;
  className?: string;
  /** Extra classes for the scrollable `<pre>` body. */
  bodyClassName?: string;
}

export function CodeBlock({
  code,
  lang = 'ts',
  title,
  className,
  bodyClassName,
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
          'overflow-y-auto overscroll-contain p-4 font-mono text-2xs md:text-xs leading-relaxed',
          bodyClassName,
        )}
      >
        <code>
          {lines.map((line, i) => (
            <span key={i} className='flex min-w-max'>
              <span className='text-mono-comment w-7 shrink-0 text-right select-none'>
                {i + 1}
              </span>
              <span className='pl-4 whitespace-pre'>
                {tokenize(line, lang).map((token, j) => (
                  <span key={j} className={token.cls}>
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
