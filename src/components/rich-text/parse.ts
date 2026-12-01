import { fromMarkdown } from 'mdast-util-from-markdown';

/*
Parses one copy string from `configs/content/*.json` into a small tree that
`RichText` renders. The syntax is inline Markdown plus named tags:

  **bold**  _italic_  [link text](/href)  <tag>text</tag>  <tag/>  {{value}}

CommonMark parsing (links, emphasis, escapes) comes from mdast-util-from-markdown,
the same parser react-markdown already ships with on every page. Block syntax is
switched off, so a string starting with "1." or "#" stays text. Tags arrive from
the parser as separate raw-HTML tokens (`<tag>`, text, `</tag>`). Here they're
paired by name. Anything that isn't a bare tag (attributes, comments,
`<img onerror=…>`) is kept as literal text. Nothing is ever rendered as HTML.
*/

export type RichTextNode =
  | { type: 'text'; value: string }
  | { type: 'value'; name: string }
  | { type: 'strong' | 'emphasis'; children: RichTextNode[] }
  | { type: 'link'; href: string; children: RichTextNode[] }
  /** `children` is undefined for a self-closing `<tag/>`. */
  | { type: 'tag'; name: string; children?: RichTextNode[] };

export interface ParsedRichText {
  nodes: RichTextNode[];
  /** Problems found while parsing. The text still renders (as literal text). */
  issues: string[];
}

/*
Block constructs, plus inline ones the syntax doesn't use. `characterReference`
is off so `&amp;` shows as typed, `autolink` so `<https://…>` isn't a second link
syntax, and `codeText` so backticks are plain characters.
*/
const DISABLED_CONSTRUCTS = [
  'autolink',
  'blockQuote',
  'characterReference',
  'codeFenced',
  'codeIndented',
  'codeText',
  'definition',
  'hardBreakEscape',
  'headingAtx',
  'htmlFlow',
  'list',
  'setextUnderline',
  'thematicBreak',
];

const PARSE_OPTIONS = {
  extensions: [{ disable: { null: DISABLED_CONSTRUCTS } }],
};

/** A bare tag: `<name>`, `</name>`, `<name/>` or `<name />`. No attributes. */
const TAG = /^<(\/)?([A-Za-z][A-Za-z0-9]*)\s*(\/)?>$/;

/** `{{name}}` with a camelCase name. */
export const PLACEHOLDER = /\{\{([A-Za-z][A-Za-z0-9]*)\}\}/g;

/**
 * Characters that can start markup (and line breaks, so blank lines are always
 * reported). Strings without any skip the parser.
 */
const MARKUP_HINT = /[*_[\]<\\{!\n]/;

type Root = ReturnType<typeof fromMarkdown>;
type MdNode = Root['children'][number];

const text = (value: string): RichTextNode => ({ type: 'text', value });

/** Splits a text value into text and `{{value}}` nodes. */
const splitPlaceholders = (value: string): RichTextNode[] => {
  const nodes: RichTextNode[] = [];
  let last = 0;
  for (const match of value.matchAll(PLACEHOLDER)) {
    if (match.index! > last) nodes.push(text(value.slice(last, match.index)));
    nodes.push({ type: 'value', name: match[1] });
    last = match.index! + match[0].length;
  }
  if (last < value.length) nodes.push(text(value.slice(last)));
  return nodes;
};

export const parseRichText = (source: string): ParsedRichText => {
  const issues: string[] = [];

  // The parser trims a paragraph's outer whitespace. Keep it as typed.
  const [, leading, body, trailing] = source.match(/^(\s*)([\s\S]*?)(\s*)$/)!;
  if (!body) return { nodes: source ? [text(source)] : [], issues };

  const wrap = (nodes: RichTextNode[]) => [
    ...(leading ? [text(leading)] : []),
    ...nodes,
    ...(trailing ? [text(trailing)] : []),
  ];

  if (!MARKUP_HINT.test(body)) return { nodes: wrap([text(body)]), issues };

  /** The node exactly as written in the source string. */
  const literal = (node: MdNode): RichTextNode =>
    text(body.slice(node.position!.start.offset, node.position!.end.offset));

  /*
  Converts a list of sibling inline nodes, pairing `<tag>`/`</tag>` tokens with
  a stack. Tags only pair within the same parent, so `<x>**a</x>**` is reported
  and kept as text rather than guessed at.
  */
  const convert = (siblings: MdNode[]): RichTextNode[] => {
    type Frame = { name: string; raw: string; children: RichTextNode[] };
    const root: RichTextNode[] = [];
    const stack: Frame[] = [];
    const current = () =>
      stack.length ? stack[stack.length - 1].children : root;

    for (const node of siblings) {
      switch (node.type) {
        case 'text':
          current().push(...splitPlaceholders(node.value));
          break;
        case 'strong':
        case 'emphasis':
          current().push({ type: node.type, children: convert(node.children) });
          break;
        case 'link':
          if (node.title)
            issues.push(`link titles aren't supported: "${node.title}"`);
          current().push({
            type: 'link',
            href: node.url,
            children: convert(node.children),
          });
          break;
        case 'html': {
          const match = node.value.match(TAG);
          if (!match) {
            issues.push(`unsupported markup kept as text: ${node.value}`);
            current().push(text(node.value));
            break;
          }
          const [, closing, name, selfClosing] = match;
          if (selfClosing && !closing) {
            current().push({ type: 'tag', name });
          } else if (!closing) {
            stack.push({ name, raw: node.value, children: [] });
          } else if (stack.length && stack[stack.length - 1].name === name) {
            const frame = stack.pop()!;
            current().push({ type: 'tag', name, children: frame.children });
          } else {
            issues.push(
              `closing tag without a matching opening tag: ${node.value}`,
            );
            current().push(text(node.value));
          }
          break;
        }
        default:
          // Images, hard breaks and anything else render exactly as written.
          issues.push(`unsupported syntax kept as text (${node.type})`);
          current().push(literal(node));
      }
    }

    // Unclosed tags: keep the opening tag as text, its content in place.
    while (stack.length) {
      const frame = stack.pop()!;
      issues.push(`opening tag is never closed: ${frame.raw}`);
      current().push(text(frame.raw), ...frame.children);
    }
    return root;
  };

  const tree = fromMarkdown(body, PARSE_OPTIONS);
  const nodes: RichTextNode[] = [];
  tree.children.forEach((block, index) => {
    if (index > 0) {
      issues.push('blank lines split the text into paragraphs');
      nodes.push(text('\n\n'));
    }
    nodes.push(
      ...(block.type === 'paragraph'
        ? convert(block.children)
        : [literal(block)]),
    );
  });

  return { nodes: wrap(nodes), issues };
};

/*
Allowed link targets: relative URLs (`/path`, `#anchor`, `?query`, `page`) and
http(s), mailto and tel. Mirrors react-markdown's check: a colon before any
`/`, `?` or `#` starts a scheme. Whitespace and control characters are removed
first, as browsers do (`java\tscript:` is `javascript:`).
*/
const SAFE_SCHEME = /^(https?|mailto|tel)$/i;

export const isSafeHref = (href: string): boolean => {
  const url = href.replace(/[\u0000- \u007f]/g, '');
  if (!url) return false;
  const colon = url.indexOf(':');
  if (colon === -1) return true;
  const firstDelimiter = url.search(/[/?#]/);
  if (firstDelimiter !== -1 && firstDelimiter < colon) return true;
  return SAFE_SCHEME.test(url.slice(0, colon));
};
