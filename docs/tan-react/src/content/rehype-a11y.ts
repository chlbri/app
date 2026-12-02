/**
 * Rehype plugin that adds accessibility attributes to compiled markdown.
 *
 * Two generated structures need help that markdown cannot express directly:
 *
 * 1. `<pre>` blocks become keyboard-focusable, named regions, so a code sample
 *    that overflows horizontally can be scrolled without a pointer;
 * 2. `<th>` cells receive `scope="col"`, because `remark-gfm` tables do not
 *    emit a scope by default.
 *
 * The plugin uses a minimal HAST shape, like `highlight.ts`, so it stays
 * dependency-free.
 */

interface HastNode {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
}

const LANGUAGE_LABELS: Record<string, string> = {
  bash: 'Shell',
  javascript: 'JavaScript',
  js: 'JavaScript',
  json: 'JSON',
  mermaid: 'Mermaid',
  sh: 'Shell',
  text: 'Text',
  ts: 'TypeScript',
  tsx: 'TSX',
  typescript: 'TypeScript',
};

const isElement = (
  node: HastNode,
): node is HastNode & { type: 'element'; tagName: string } =>
  node.type === 'element' && typeof node.tagName === 'string';

const classNames = (properties?: Record<string, unknown>) => {
  const value = properties?.className;

  if (Array.isArray(value)) return value.map(String).join(' ');
  return typeof value === 'string' ? value : '';
};

const languageOf = (node: HastNode) => {
  const match = /(?:^|\s)language-([\w-]+)/.exec(classNames(node.properties));
  return match?.[1];
};

const labelFor = (language?: string) => {
  if (!language) return 'Code sample';

  return `Code sample, ${LANGUAGE_LABELS[language] ?? language}`;
};

/**
 * Creates the rehype transformer.
 *
 * @returns A transformer that annotates the markdown HAST in place.
 */
export const rehypeA11y = () => (tree: HastNode) => {
  const walk = (node: HastNode) => {
    if (!node.children) return;

    for (const child of node.children) {
      if (!isElement(child)) {
        walk(child);
        continue;
      }

      if (child.tagName === 'pre') {
        const code = child.children?.find(
          candidate => isElement(candidate) && candidate.tagName === 'code',
        );

        child.properties = {
          ...child.properties,
          tabIndex: 0,
          role: 'region',
          'aria-label': labelFor(
            code && isElement(code) ? languageOf(code) : undefined,
          ),
        };
      }

      if (child.tagName === 'th') {
        child.properties = { ...child.properties, scope: 'col' };
      }

      walk(child);
    }
  };

  walk(tree);
};
