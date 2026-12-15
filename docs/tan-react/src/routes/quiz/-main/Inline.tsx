import { Link } from '@tanstack/react-router';

import { INLINE_LINK } from './constants';

/** Renders backtick code spans and `[label](/docs/page)` links without `innerHTML`. */
export function Inline({ text }: { text: string }) {
  // The capturing group keeps the code spans and links in the split output;
  // without it, `split` would drop the delimiters and erase them from the text.
  const parts = text.split(/(`[^`]*`|\[[^\]]+\]\([^)]+\))/g).filter(Boolean);

  return (
    <>
      {parts.map((part, index) => {
        if (part.startsWith('`') && part.endsWith('`')) {
          return (
            <code
              key={index}
              className='border-mono-line bg-mono-raise text-mono-yellow rounded-[0.35rem] border px-[0.35em] py-[0.08em] font-mono text-[0.88em] wrap-anywhere'
            >
              {part.slice(1, -1)}
            </code>
          );
        }

        const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);

        if (link) {
          const [, label, href] = link;
          const docsPage = href.startsWith('/docs/')
            ? href.slice('/docs/'.length)
            : null;

          return docsPage ? (
            <Link
              key={index}
              to='/docs/$pageId'
              params={{ pageId: docsPage }}
              className={INLINE_LINK}
            >
              {label}
            </Link>
          ) : (
            <a key={index} href={href} className={INLINE_LINK}>
              {label}
            </a>
          );
        }

        return <span key={index}>{part}</span>;
      })}
    </>
  );
}
