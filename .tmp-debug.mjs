import { Project } from 'ts-morph';

const project = new Project({ skipAddingFilesFromTsConfig: true });
const file = project.addSourceFileAtPath(
  'apps/editor/src/machine/editor.machine.ts',
);

const assignment = file.getExportAssignments()[0];
let call = assignment.getExpression();
while (call.getKindName() === 'CallExpression') {
  const callee = call.getExpression();
  if (callee.getKindName() === 'PropertyAccessExpression') {
    call = callee.getExpression();
  } else {
    break;
  }
}
const args = call.getArguments();
const config = args[1];

const walk = (node, path) => {
  const kind = node.getKindName();
  if (kind === 'ObjectLiteralExpression') {
    for (const prop of node.getProperties()) {
      const propKind = prop.getKindName();
      if (propKind === 'PropertyAssignment') {
        const key = prop.getChildAtIndex(0);
        const value = prop.getChildAtIndex(2);
        if (value?.getKindName() === 'ColonToken') {
          console.log('COLON AT', path + '.' + key.getText());
          console.log(
            'CHILDREN',
            prop.getChildren().map(c => `${c.getKindName()}:${c.getText()}`),
          );
        }
        walk(value, path + '.' + key.getText());
      } else if (propKind !== 'ShorthandPropertyAssignment') {
        console.log('NON-PROP', path, propKind, prop.getText());
      }
    }
  } else if (kind === 'ArrayLiteralExpression') {
    node.getElements().forEach((el, i) => walk(el, `${path}[${i}]`));
  }
};

walk(config, 'config');
