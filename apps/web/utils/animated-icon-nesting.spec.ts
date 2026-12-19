import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

/**
 * Guard against a hydration failure (React error #418).
 *
 * `AnimatedIcon` renders a `<div>`: it comes with the icons of
 * `@heroicons-animated/react`. HTML allows no `<div>` inside a `<p>`, so the
 * browser closes the paragraph before the icon, and the page React hydrates
 * is no longer the one the server sent. React then throws the server HTML
 * away and renders the page again.
 *
 * `Text` renders a `<p>` unless `as` says otherwise, and `Button` and
 * `LinkButton` render an `AnimatedIcon` for `iconLeft` and `iconRight`.
 *
 * The test reads the JSX of each file. It does not follow an icon into
 * another component, such as a link component rendered inside a paragraph.
 */
const appDir = path.resolve(__dirname, '..');
const repoRoot = path.resolve(appDir, '../..');
const SOURCE_DIRS = [
  path.join(appDir, 'app'),
  path.join(appDir, 'components'),
  path.join(appDir, 'pages'),
  path.join(repoRoot, 'libs/ui/src'),
];

type JsxTag = ts.JsxOpeningElement | ts.JsxSelfClosingElement;

function walk(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return walk(full);
    return entry.name.endsWith('.tsx') ? [full] : [];
  });
}

function attribute(tag: JsxTag, name: string): ts.JsxAttribute | undefined {
  return tag.attributes.properties.find(
    (property): property is ts.JsxAttribute =>
      ts.isJsxAttribute(property) && property.name.getText() === name,
  );
}

/** The value of a string attribute: `as="p"` or `as={'p'}`. */
function stringValue(attr: ts.JsxAttribute): string | undefined {
  const value = attr.initializer;
  if (!value) return undefined;
  if (ts.isStringLiteral(value)) return value.text;
  if (
    ts.isJsxExpression(value) &&
    value.expression &&
    ts.isStringLiteralLike(value.expression)
  )
    return value.expression.text;
  return undefined;
}

function rendersAnimatedIcon(tag: JsxTag): boolean {
  return (
    tag.tagName.getText() === 'AnimatedIcon' ||
    Boolean(attribute(tag, 'iconLeft') || attribute(tag, 'iconRight'))
  );
}

function rendersParagraph(tag: JsxTag): boolean {
  const name = tag.tagName.getText();
  if (name === 'p') return true;
  if (name !== 'Text') return false;
  const as = attribute(tag, 'as');
  return !as || stringValue(as) === 'p';
}

function isInParagraph(node: ts.Node): boolean {
  for (let parent = node.parent; parent; parent = parent.parent)
    if (ts.isJsxElement(parent) && rendersParagraph(parent.openingElement))
      return true;
  return false;
}

/** `file:line` of each animated icon written inside a paragraph. */
function animatedIconsInParagraphs(file: string, source: string) {
  const sourceFile = ts.createSourceFile(
    file,
    source,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  const offenders: string[] = [];
  const visit = (node: ts.Node) => {
    if (
      (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) &&
      rendersAnimatedIcon(node) &&
      // An opening tag is a child of its element: start from the element.
      isInParagraph(ts.isJsxOpeningElement(node) ? node.parent : node)
    ) {
      const { line } = sourceFile.getLineAndCharacterOfPosition(
        node.getStart(sourceFile),
      );
      offenders.push(`${file}:${line + 1}`);
    }
    ts.forEachChild(node, visit);
  };
  visit(sourceFile);
  return offenders;
}

describe('animatedIconsInParagraphs', () => {
  it.each([
    ['a Text, which renders a <p>', '<Text><AnimatedIcon icon={A} /></Text>'],
    ['a Text as="p"', '<Text as="p"><AnimatedIcon icon={A} /></Text>'],
    ['a <p>', '<p><AnimatedIcon icon={A} /></p>'],
    [
      'a link inside a paragraph',
      '<Text><Link href="/"><AnimatedIcon icon={A} /></Link></Text>',
    ],
    [
      'a button icon inside a paragraph',
      '<Text><LinkButton href="/" iconRight={A}>Go</LinkButton></Text>',
    ],
  ])('reports an icon in %s', (_case, jsx) => {
    expect(animatedIconsInParagraphs('page.tsx', `const a = ${jsx};`)).toEqual([
      'page.tsx:1',
    ]);
  });

  it.each([
    ['a Text as="div"', '<Text as="div"><AnimatedIcon icon={A} /></Text>'],
    ['a heading', '<Text as="h3"><AnimatedIcon icon={A} /></Text>'],
    ['a <div>', '<div><AnimatedIcon icon={A} /></div>'],
    [
      'a sibling paragraph',
      '<div><Text>Hi</Text><AnimatedIcon icon={A} /></div>',
    ],
    ['a static Icon', '<Text><Icon icon={A} /></Text>'],
  ])('accepts an icon in %s', (_case, jsx) => {
    expect(animatedIconsInParagraphs('page.tsx', `const a = ${jsx};`)).toEqual(
      [],
    );
  });
});

describe('Animated icons', () => {
  it('are never written inside a paragraph', () => {
    const offenders = SOURCE_DIRS.flatMap(walk).flatMap((file) =>
      animatedIconsInParagraphs(
        path.relative(repoRoot, file),
        fs.readFileSync(file, 'utf8'),
      ),
    );
    expect(offenders.sort()).toEqual([]);
  });
});
