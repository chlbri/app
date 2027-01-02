/**
 * Serializes the third `types` argument of `createMachine` / `createContract`
 * into hermetic inline TypeScript type strings.
 *
 * The generated `app.gen.ts` must not import anything, so every extracted type
 * is emitted inline: `context`, `pContext`, `eventsMap` and `actorsMap`
 * (children, emitters and promise actors).
 */

const ANY = 'any';

/** Extracted inline type strings of a machine/contract. */
export type ExtractedTypes = {
  /** Serialized public context type (`context`). */
  contextType: string;
  /** Serialized private context type (`pContext`). */
  pContextType: string;
  /** Serialized events map type (`eventsMap`). */
  eventsMapType: string;
  /** Serialized actors map type (`actorsMap`). */
  actorsMapType: string;
  /** Serialized tags union preserved from a previous register entry. */
  tagsType?: string;
};

/** Default types when the source declares no schema. */
export const DEFAULT_TYPES: ExtractedTypes = {
  contextType: ANY,
  pContextType: ANY,
  eventsMapType: '{}',
  actorsMapType: '{}',
};

/**
 * Removes wrappers that do not change the evaluated expression.
 *
 * @param node - AST node to unwrap.
 *
 * @returns The innermost expression node.
 */
const unwrap = (node: any): any => {
  let current = node;

  while (current) {
    const kind = current.getKindName?.();
    if (
      kind === 'AsExpression' ||
      kind === 'SatisfiesExpression' ||
      kind === 'ParenthesizedExpression' ||
      kind === 'TypeAssertionExpression'
    ) {
      current = current.getExpression?.();
      continue;
    }
    return current;
  }

  return current;
};

/**
 * Resolves an identifier or property access to its declaration node.
 *
 * Local variable declarations are resolved first; imported identifiers are
 * resolved through their import declaration source file.
 *
 * @param name - Identifier text.
 * @param sourceFile - Containing source file.
 * @param depth - Recursion depth guard.
 *
 * @returns Resolved expression node when found, otherwise the input text.
 */
const resolveIdentifier = (name: string, sourceFile: any, depth: number): any => {
  if (depth > 10) return undefined;

  const parts = name.split('.');
  const base = parts[0];

  const declarations = sourceFile.getVariableDeclarations?.() ?? [];
  for (const decl of declarations) {
    if (decl.getName?.() !== base) continue;

    let current = decl.getInitializer?.();
    current = resolveNode(current, sourceFile, depth + 1);

    for (const part of parts.slice(1)) {
      if (!current) return current;
      const kind = current.getKindName?.();
      if (kind !== 'ObjectLiteralExpression') return undefined;

      const props = current.getProperties?.() ?? [];
      const prop = props.find(
        (p: any) =>
          p.getKindName?.() === 'PropertyAssignment' &&
          p.getChildAtIndex?.(0)?.getText?.().replace(/['"]/g, '') === part,
      );
      current = prop?.getChildAtIndex?.(2);
      current = resolveNode(current, sourceFile, depth + 1);
    }

    return current;
  }

  const imports = sourceFile.getImportDeclarations?.() ?? [];
  for (const imp of imports) {
    const namedImports = imp.getNamedImports?.() ?? [];
    for (const named of namedImports) {
      const importedName = named.getName?.();
      const alias = named.getAliasNode?.()?.getText?.();
      const local = alias ?? importedName;
      if (local !== base) continue;

      const target = imp.getModuleSpecifierSourceFile?.();
      if (!target) return undefined;

      const resolved = resolveIdentifier(importedName, target, depth + 1);
      if (!resolved) return undefined;

      let current = resolved;
      for (const part of parts.slice(1)) {
        if (!current) return current;
        const kind = current.getKindName?.();
        if (kind !== 'ObjectLiteralExpression') return undefined;
        const props = current.getProperties?.() ?? [];
        const prop = props.find(
          (p: any) =>
            p.getKindName?.() === 'PropertyAssignment' &&
            p.getChildAtIndex?.(0)?.getText?.().replace(/['"]/g, '') === part,
        );
        current = prop?.getChildAtIndex?.(2);
        current = resolveNode(current, target, depth + 1);
      }

      return current;
    }
  }

  return undefined;
};

/**
 * Resolves a node to its evaluated expression.
 *
 * @param node - Input AST node.
 * @param sourceFile - Containing source file.
 * @param depth - Recursion depth guard.
 *
 * @returns Resolved AST node.
 */
export const resolveNode = (node: any, sourceFile: any, depth = 0): any => {
  const out = unwrap(node);
  if (!out) return out;

  const kind = out.getKindName?.();
  if (kind === 'Identifier' || kind === 'PropertyAccessExpression') {
    const resolved = resolveIdentifier(out.getText?.(), sourceFile, depth);
    if (resolved && resolved !== out) {
      return resolveNode(resolved, sourceFile, depth + 1);
    }
  }

  return out;
};

/**
 * Serializes an object literal schema node into an inline object type string.
 *
 * @param node - Object literal AST node.
 * @param sourceFile - Containing source file.
 * @param depth - Recursion depth guard.
 *
 * @returns Serialized object type.
 */
const objectToType = (node: any, sourceFile: any, depth: number): string => {
  const entries: string[] = [];
  const props = node.getProperties?.() ?? [];

  for (const prop of props) {
    const kind = prop.getKindName?.();
    if (kind !== 'PropertyAssignment') continue;

    const keyNode = prop.getChildAtIndex?.(0);
    const valueNode = prop.getChildAtIndex?.(2);
    const key = keyNode?.getText?.().replace(/['"]/g, '');
    if (!key) continue;

    const typeStr = valueToType(valueNode, sourceFile, depth + 1);
    entries.push(`${key}: ${typeStr}`);
  }

  if (entries.length === 0) return '{}';
  return `{ ${entries.join('; ')} }`;
};

/**
 * Converts a schema value AST node into an inline TypeScript type string.
 *
 * @param node - AST value node.
 * @param sourceFile - Containing source file.
 * @param depth - Recursion depth guard.
 *
 * @returns Serialized type string.
 */
const valueToType = (node: any, sourceFile: any, depth: number): string => {
  if (depth > 20) return ANY;

  const n = resolveNode(node, sourceFile, depth);
  if (!n) return ANY;

  const kind = n.getKindName?.();

  if (kind === 'StringLiteral' || kind === 'NoSubstitutionTemplateLiteral') {
    const val = n.getLiteralValue?.();
    switch (val) {
      case 'string':
      case 'number':
      case 'boolean':
      case 'never':
      case 'any':
      case 'unknown':
      case 'null':
      case 'undefined':
      case 'void':
      case 'object':
      case 'symbol':
      case 'bigint':
        return val;
      default:
        return `'${val}'`;
    }
  }

  if (
    kind === 'NumericLiteral' ||
    kind === 'TrueKeyword' ||
    kind === 'FalseKeyword'
  ) {
    return n.getText?.() ?? ANY;
  }

  if (kind === 'ObjectLiteralExpression') {
    return objectToType(n, sourceFile, depth);
  }

  if (kind === 'ArrayLiteralExpression') {
    const elements = n.getElements?.() ?? [];
    const types = elements.map((el: any) => valueToType(el, sourceFile, depth + 1));
    return `(${types.join(' | ')})[]`;
  }

  if (kind === 'CallExpression') {
    const callee = n.getExpression?.()?.getText?.();
    if (callee === 'type') {
      const args = n.getArguments?.() ?? [];
      if (args.length > 0) return valueToType(args[0], sourceFile, depth + 1);
    }
    console.warn('[app] Unsupported dynamic type schema; falling back to any');
    return ANY;
  }

  if (kind === 'ArrowFunction' || kind === 'FunctionExpression') {
    console.warn('[app] Unsupported dynamic type schema; falling back to any');
    return ANY;
  }

  return ANY;
};

/**
 * Extracts every serializable type of a machine/contract `types` argument.
 *
 * @param typingsArg - AST node of the third factory argument.
 * @param sourceFile - Containing source file.
 *
 * @returns Extracted inline type strings.
 */
export const extractTypes = (typingsArg: any, sourceFile: any): ExtractedTypes => {
  const out: ExtractedTypes = { ...DEFAULT_TYPES };

  try {
    if (!typingsArg) return out;

    const node = resolveNode(typingsArg, sourceFile);
    if (!node || node.getKindName?.() !== 'ObjectLiteralExpression') {
      const text = typingsArg.getText?.() ?? '<unknown>';
      console.warn(
        `[app] Unresolved types identifier (${text}); falling back to default types`,
      );
      return out;
    }

    for (const prop of node.getProperties?.() ?? []) {
      if (prop.getKindName?.() !== 'PropertyAssignment') continue;

      const key = prop.getChildAtIndex?.(0)?.getText?.().replace(/['"]/g, '');
      const value = prop.getChildAtIndex?.(2);
      if (!key || !value) continue;

      if (key === 'context') out.contextType = valueToType(value, sourceFile, 0);
      else if (key === 'pContext')
        out.pContextType = valueToType(value, sourceFile, 0);
      else if (key === 'eventsMap')
        out.eventsMapType = valueToType(value, sourceFile, 0);
      else if (key === 'actorsMap')
        out.actorsMapType = valueToType(value, sourceFile, 0);
    }
  } catch (err) {
    console.warn('[app] Error extracting types:', err);
  }

  return out;
};
