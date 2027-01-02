/**
 * Statically evaluates a ts-morph AST node into a runtime JavaScript value.
 *
 * @param node - The ts-morph AST node to evaluate.
 * @param sourceFile - The containing source file node.
 *
 * @returns Evaluated literal value, array, or object structure.
 *
 * @throws type {@linkcode Error} When the node kind is unsupported or an
 * identifier cannot be resolved.
 */
export const evaluateNode = (node: any, sourceFile: any): any => {
  const kind = node.getKindName?.();

  if (kind === 'StringLiteral' || kind === 'NoSubstitutionTemplateLiteral') {
    return node.getLiteralValue?.();
  }
  if (kind === 'NumericLiteral') {
    return Number(node.getLiteralValue?.());
  }
  if (kind === 'TrueKeyword') {
    return true;
  }
  if (kind === 'FalseKeyword') {
    return false;
  }
  if (kind === 'NullKeyword') {
    return null;
  }
  if (kind === 'UndefinedKeyword') {
    return undefined;
  }

  if (kind === 'ArrayLiteralExpression') {
    const elements = node.getElements?.() ?? [];
    return elements.map((el: any) => evaluateNode(el, sourceFile));
  }

  if (kind === 'ObjectLiteralExpression') {
    const result: any = {};
    const props = node.getProperties?.() ?? [];
    for (const prop of props) {
      const propKind = prop.getKindName?.();

      if (propKind === 'PropertyAssignment') {
        const key = prop.getChildAtIndex?.(0);
        const value = prop.getChildAtIndex?.(2);
        const keyName = key?.getText?.().replace(/['"]/g, '');
        if (keyName && value) {
          result[keyName] = evaluateNode(value, sourceFile);
        }
      } else if (propKind === 'ShorthandPropertyAssignment') {
        const keyName = prop.getText?.();
        if (keyName) {
          try {
            result[keyName] = resolveIdentifier(keyName, sourceFile);
          } catch {
            throw new Error(`Cannot resolve identifier: ${keyName}`);
          }
        }
      } else if (propKind === 'SpreadAssignment') {
        const expression = prop.getExpression?.();
        if (expression) {
          const spreadResult = evaluateNode(expression, sourceFile);
          if (typeof spreadResult === 'object' && spreadResult !== null) {
            Object.assign(result, spreadResult);
          }
        }
      }
    }
    return result;
  }

  if (
    kind === 'AsExpression' ||
    kind === 'SatisfiesExpression' ||
    kind === 'ParenthesizedExpression' ||
    kind === 'TypeAssertionExpression'
  ) {
    const expression = node.getExpression?.();
    if (expression) {
      return evaluateNode(expression, sourceFile);
    }
  }

  if (kind === 'CallExpression') {
    const args = node.getArguments?.() ?? [];
    if (args.length > 0) {
      return evaluateNode(args[0], sourceFile);
    }
    return undefined;
  }

  if (kind === 'Identifier') {
    const text = node.getText?.();
    if (text) {
      return resolveIdentifier(text, sourceFile);
    }
    throw new Error('Cannot resolve identifier');
  }

  if (kind === 'PropertyAccessExpression') {
    const text = node.getText?.();
    if (text) {
      return resolveIdentifier(text, sourceFile);
    }
    throw new Error('Cannot resolve property access');
  }

  throw new Error(`Cannot evaluate node kind: ${kind}`);
};

/**
 * Resolves a base identifier from local variables or named imports.
 *
 * @param name - Base identifier name.
 * @param sourceFile - Containing source file.
 * @param depth - Recursion depth guard.
 *
 * @returns `{ found, value }` describing the resolution result.
 */
const resolveBase = (
  name: string,
  sourceFile: any,
  depth: number,
): { found: boolean; value: any } => {
  if (depth > 10) return { found: false, value: undefined };

  const declarations = sourceFile.getVariableDeclarations?.() ?? [];
  for (const decl of declarations) {
    if (decl.getName?.() !== name) continue;
    const initializer = decl.getInitializer?.();
    if (!initializer) continue;
    return { found: true, value: evaluateNode(initializer, sourceFile) };
  }

  const imports = sourceFile.getImportDeclarations?.() ?? [];
  for (const imp of imports) {
    const namedImports = imp.getNamedImports?.() ?? [];
    for (const named of namedImports) {
      const importedName = named.getName?.();
      const alias = named.getAliasNode?.()?.getText?.();
      const local = alias ?? importedName;
      if (local !== name) continue;

      const target = imp.getModuleSpecifierSourceFile?.();
      if (!target) return { found: false, value: undefined };

      const resolved = resolveBase(importedName, target, depth + 1);
      if (resolved.found) return resolved;
    }
  }

  return { found: false, value: undefined };
};

/**
 * Resolves an identifier or property access name to its static declaration value.
 *
 * @param name - The identifier name string.
 * @param sourceFile - The containing source file node.
 *
 * @returns Evaluated declaration value.
 *
 * @throws type {@linkcode Error} When no declaration matches the given name.
 */
const resolveIdentifier = (name: string, sourceFile: any): any => {
  const parts = name.split('.');
  const baseName = parts[0];

  const resolved = resolveBase(baseName, sourceFile, 0);
  if (!resolved.found) {
    throw new Error(`Cannot resolve identifier: ${name}`);
  }

  let current = resolved.value;
  for (const part of parts.slice(1)) {
    current = current?.[part];
  }
  return current;
};
