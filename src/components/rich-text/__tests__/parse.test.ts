import { isSafeHref, parseRichText } from '../parse';

const nodes = (source: string) => parseRichText(source).nodes;
const issues = (source: string) => parseRichText(source).issues;

describe('parseRichText', () => {
  it('returns plain text as one node', () => {
    expect(nodes('Find Resources By Topic')).toEqual([
      { type: 'text', value: 'Find Resources By Topic' },
    ]);
  });

  it('keeps leading and trailing whitespace as typed', () => {
    expect(nodes('  two **bold** ')).toEqual([
      { type: 'text', value: '  ' },
      { type: 'text', value: 'two ' },
      { type: 'strong', children: [{ type: 'text', value: 'bold' }] },
      { type: 'text', value: ' ' },
    ]);
    expect(nodes('   ')).toEqual([{ type: 'text', value: '   ' }]);
    expect(nodes('')).toEqual([]);
  });

  it.each([
    '1. Select a source',
    '- item',
    '+ item',
    '# Heading',
    '> quote',
    '---',
    '***',
  ])('keeps block syntax as text: %s', source => {
    expect(nodes(source)).toEqual([{ type: 'text', value: source }]);
  });

  it('parses nested emphasis', () => {
    expect(nodes('**bold _and italic_**')).toEqual([
      {
        type: 'strong',
        children: [
          { type: 'text', value: 'bold ' },
          {
            type: 'emphasis',
            children: [{ type: 'text', value: 'and italic' }],
          },
        ],
      },
    ]);
  });

  it('leaves intraword underscores and spaced asterisks alone', () => {
    expect(nodes('snake_case_name and 2 * 3 * 4')).toEqual([
      { type: 'text', value: 'snake_case_name and 2 * 3 * 4' },
    ]);
  });

  it('unescapes backslash escapes', () => {
    expect(nodes('\\*not bold\\* and \\[not a link\\]')).toEqual([
      { type: 'text', value: '*not bold* and [not a link]' },
    ]);
  });

  it('keeps special characters as typed', () => {
    const source =
      'AT&amp;T &mdash; p < 0.05, “quotes”, aren’t — 🦠 `code` <https://x.org>';
    expect(nodes(source)).toEqual([{ type: 'text', value: source }]);
  });

  it('parses links, including parentheses in the URL and markup in the text', () => {
    expect(
      nodes('[**Wiki** page](https://en.wikipedia.org/wiki/Foo_(bar)).'),
    ).toEqual([
      {
        type: 'link',
        href: 'https://en.wikipedia.org/wiki/Foo_(bar)',
        children: [
          { type: 'strong', children: [{ type: 'text', value: 'Wiki' }] },
          { type: 'text', value: ' page' },
        ],
      },
      { type: 'text', value: '.' },
    ]);
  });

  it('keeps reference-style and unfinished links as text', () => {
    expect(nodes('[text][ref] and [text] and [text](')).toEqual([
      { type: 'text', value: '[text][ref] and [text] and [text](' },
    ]);
  });

  it('pairs named tags, nested tags and self-closing tags', () => {
    expect(nodes('<a>one <b>two</b></a> <icon/><icon />')).toEqual([
      {
        type: 'tag',
        name: 'a',
        children: [
          { type: 'text', value: 'one ' },
          {
            type: 'tag',
            name: 'b',
            children: [{ type: 'text', value: 'two' }],
          },
        ],
      },
      { type: 'text', value: ' ' },
      { type: 'tag', name: 'icon' },
      { type: 'tag', name: 'icon' },
    ]);
  });

  it('parses tags inside links and links inside tags', () => {
    expect(nodes('[<icon/> Save](/saved) <ui>[Saved](/saved)</ui>')).toEqual([
      {
        type: 'link',
        href: '/saved',
        children: [
          { type: 'tag', name: 'icon' },
          { type: 'text', value: ' Save' },
        ],
      },
      { type: 'text', value: ' ' },
      {
        type: 'tag',
        name: 'ui',
        children: [
          {
            type: 'link',
            href: '/saved',
            children: [{ type: 'text', value: 'Saved' }],
          },
        ],
      },
    ]);
  });

  it('is case-sensitive about tag names', () => {
    expect(nodes('<saveButton>Save</saveButton>')).toEqual([
      {
        type: 'tag',
        name: 'saveButton',
        children: [{ type: 'text', value: 'Save' }],
      },
    ]);
    expect(issues('<saveButton>Save</savebutton>')).toHaveLength(2);
  });

  it('keeps tags with attributes, comments and raw HTML as literal text', () => {
    const source =
      '<img src=x onerror=alert(1)> <a href="javascript:alert(1)">x</a> <!-- c -->';
    const parsed = parseRichText(source);
    expect(parsed.nodes.every(node => node.type === 'text')).toBe(true);
    expect(
      parsed.nodes.map(node => (node as { value: string }).value).join(''),
    ).toBe(source);
    expect(parsed.issues).toHaveLength(4);
  });

  it('keeps unmatched, unclosed and crossing tags as text and reports them', () => {
    expect(nodes('a <b>bold')).toEqual([
      { type: 'text', value: 'a ' },
      { type: 'text', value: '<b>' },
      { type: 'text', value: 'bold' },
    ]);
    expect(issues('a <b>bold')).toEqual(['opening tag is never closed: <b>']);
    expect(issues('a </b> b')).toEqual([
      'closing tag without a matching opening tag: </b>',
    ]);
    expect(issues('<x>**a</x>**')).toHaveLength(2);
  });

  it('keeps images as written', () => {
    expect(nodes('see ![alt](/x.png) here')).toEqual([
      { type: 'text', value: 'see ' },
      { type: 'text', value: '![alt](/x.png)' },
      { type: 'text', value: ' here' },
    ]);
    expect(issues('see ![alt](/x.png) here')).toHaveLength(1);
  });

  it('splits placeholders in text, emphasis and link text, and keeps them in hrefs', () => {
    expect(
      nodes('{{count}} results for _{{topic}}_ [view]({{query}})'),
    ).toEqual([
      { type: 'value', name: 'count' },
      { type: 'text', value: ' results for ' },
      { type: 'emphasis', children: [{ type: 'value', name: 'topic' }] },
      { type: 'text', value: ' ' },
      {
        type: 'link',
        href: '{{query}}',
        children: [{ type: 'text', value: 'view' }],
      },
    ]);
  });

  it('keeps malformed placeholders as text', () => {
    expect(nodes('{{ count }} and {{1st}} and {{a_b}}')).toEqual([
      { type: 'text', value: '{{ count }} and {{1st}} and {{a_b}}' },
    ]);
  });

  it('reports blank lines', () => {
    expect(issues('one\n\ntwo')).toEqual([
      'blank lines split the text into paragraphs',
    ]);
  });
});

describe('isSafeHref', () => {
  it.each([
    '/diseases/asthma',
    '#filters',
    '?q=asthma',
    'relative/page',
    '/search?q=a:b',
    '//cdn.example.org/x',
    'http://example.org',
    'https://example.org/a_(b)',
    'HTTPS://EXAMPLE.ORG',
    'mailto:NIAIDDataEcosystem@mail.nih.gov',
    'tel:+15555550100',
  ])('allows %s', href => expect(isSafeHref(href)).toBe(true));

  it.each([
    '',
    '   ',
    'javascript:alert(1)',
    'JavaScript:alert(1)',
    ' javascript:alert(1)',
    'java\tscript:alert(1)',
    'java\nscript:alert(1)',
    '\u0001javascript:alert(1)',
    'data:text/html,<script>alert(1)</script>',
    'vbscript:msgbox(1)',
    'file:///etc/passwd',
  ])('rejects %j', href => expect(isSafeHref(href)).toBe(false));
});
