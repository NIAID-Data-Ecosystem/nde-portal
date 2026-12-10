'use strict';
/* Run with: node --test .claude/skills/extract-copy/scripts/*.test.cjs */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { describe, it } = require('node:test');

const {
  cleanJsxText,
  compare,
  format,
  listFiles,
  looksLikeProse,
  scanSource,
} = require('./inventory.cjs');

/** `kind[:name] value` for each candidate in a snippet. */
const scan = (code, file = 'x.tsx') =>
  scanSource(code, file).candidates.map(
    c => `${c.name ? `${c.kind}:${c.name}` : c.kind} ${c.value}`,
  );

describe('JSX', () => {
  it('reports text with JSX whitespace applied, entities as written', () => {
    assert.deepEqual(
      scan(`const A = () => (
        <p>
          Find datasets
          and tools &mdash; fast
          <b>now</b>!
        </p>
      );`),
      ['text Find datasets and tools &mdash; fast', 'text now'],
    );
  });

  it('skips glue: punctuation, spaces and entities alone', () => {
    assert.deepEqual(
      scan(`const A = () => <p>{a}{' '}&mdash;{b}, {c}</p>;`),
      [],
    );
  });

  it('reports copy attributes and leaves technical and style ones', () => {
    assert.deepEqual(
      scan(`const A = () => (
        <Box id='hero-card' className='x' bg='white' px='4' key='k'
          aria-label='Close' alt='A map' title='About' href='/about'
          data-testid='hero' colorPalette='blue' boxShadow='0 1px 2px rgba(0,0,0,.1)' />
      );`),
      ['attr:aria-label Close', 'attr:alt A map', 'attr:title About'],
    );
  });

  it('reports prose passed to custom props', () => {
    assert.deepEqual(
      scan(`const A = () => <Section name='Host Species' mode='compact' />;`),
      ['attr:name Host Species'],
    );
  });

  it('follows conditionals and fallbacks to their place', () => {
    assert.deepEqual(
      scan(`const A = () => (
        <Button aria-label={open ? 'Hide details' : 'Show details'}>
          {open ? 'Hide' : 'Show'}{label ?? 'More'}
        </Button>
      );`),
      [
        'attr:aria-label Hide details',
        'attr:aria-label Show details',
        'text Hide',
        'text Show',
        'text More',
      ],
    );
  });

  it('reports the line and column of the first character', () => {
    const [c] = scanSource(
      'const A = () => (\n  <p>\n    Hello\n  </p>\n);',
      'x.tsx',
    ).candidates;
    assert.deepEqual([c.line, c.col], [3, 5]);
  });
});

describe('template literals', () => {
  it('reports the whole template once, with its expressions', () => {
    assert.deepEqual(
      scan(
        'const a = <p title={`Use your ${open ? "work" : "home"} account`} />;',
      ),
      ['attr:title Use your ${open ? "work" : "home"} account'],
    );
  });

  it('skips templates without static text, and tagged templates', () => {
    assert.deepEqual(
      scan(
        'const a = <p>{`${formatText(COPY.x, { n })} `}</p>; const s = css`color: red; Hello World`;',
      ),
      [],
    );
  });
});

describe('existing copy', () => {
  it('counts references and never reports them', () => {
    const result = scanSource(
      `const A = () => <p title={SEARCH_COPY.title}>{SEARCH_COPY['heading']}</p>;`,
      'x.tsx',
    );
    assert.deepEqual(result.candidates, []);
    assert.equal(result.copyReferences, 2);
  });

  it('still reports literals beside them, node by node', () => {
    assert.deepEqual(
      scan(
        `const A = () => <X label={COPY.label} aria-label='Close' tip={COPY.tip ?? 'Fallback text'} />;`,
      ),
      ['attr:aria-label Close', 'attr:tip Fallback text'],
    );
  });
});

describe('code that is not copy', () => {
  it('skips imports, types, enums, keys, element access, logs and errors', () => {
    assert.deepEqual(
      scan(`
        'use client';
        import COPY from 'configs/content/search.json';
        type Mode = 'Compact View' | 'Full View';
        enum Kind { A = 'Resource Catalog' }
        const o = { 'Shared / Dataset': 1 };
        const v = o['Shared / Dataset'];
        console.warn('Something went wrong here');
        throw new Error('Data fetching error occurred');
      `),
      [],
    );
  });

  it('reports user-facing errors set in state', () => {
    assert.deepEqual(scan(`setError('Something went wrong.');`), [
      'arg:setError Something went wrong.',
    ]);
  });

  it('marks prose used as logic as compare, and skips technical tokens', () => {
    assert.deepEqual(
      scan(`
        if (category === 'Computational Tool') {}
        if (type === 'dataset' || typeof x === 'string') {}
        switch (c) { case 'Data Collection': break; }
        title.includes('Question');
      `),
      [
        'compare Computational Tool',
        'compare Data Collection',
        'compare Question',
      ],
    );
  });

  it('reports object, variable, default and return values by name', () => {
    assert.deepEqual(
      scan(`
        const FILTERS = [{ id: 'sources', name: 'Sources', property: 'includedInDataCatalog.name' }];
        const errorMessage = 'try';
        function Search({ placeholder = 'search' }) {}
        const getLabel = () => 'Missing';
        function empty() { return 'No results found'; }
      `),
      [
        'prop:name Sources',
        'var:errorMessage try',
        'var:placeholder search',
        'return:getLabel Missing',
        'return:empty No results found',
      ],
    );
  });

  it("judges a returned value on its text, not the function's name", () => {
    assert.deepEqual(
      scan(`
        const formatType = () => 'Resource Catalog';
        function getUrl() { return '/search'; }
        const toId = () => 'resource-catalog';
      `),
      ['return:formatType Resource Catalog'],
    );
  });

  it("doesn't take a callee's name as a sign of copy", () => {
    assert.deepEqual(scan(`getMetadataDescription('input');`), []);
  });
});

describe('looksLikeProse', () => {
  it('accepts words and sentences, rejects technical shapes', () => {
    for (const s of ['Search', 'Loading…', 'no results found', 'Sources:'])
      assert.equal(looksLikeProse(s), true, s);
    for (const s of [
      'search',
      'camelCase',
      'flex-start',
      'gray.200',
      'ResourceCatalog',
      'NIAID_API',
      '/search?q=1',
      'https://example.org',
      'all 0.2s ease',
      'row wrap',
      '42',
    ])
      assert.equal(looksLikeProse(s), false, s);
  });
});

describe('cleanJsxText', () => {
  it('matches the JSX whitespace rules', () => {
    assert.equal(cleanJsxText('\n  a\n  b  \n'), 'a b');
    assert.equal(cleanJsxText(' keep  inner '), ' keep  inner ');
    assert.equal(cleanJsxText('\n\n'), '');
  });
});

describe('files', () => {
  it('walks directories, skipping tests, stories, declarations and temp runs', () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'inventory-'));
    const write = file => {
      fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
      fs.writeFileSync(path.join(root, file), '');
    };
    [
      'src/a.tsx',
      'src/b.ts',
      'src/b.test.ts',
      'src/c.stories.tsx',
      'src/d.d.ts',
      'src/__tests__/e.tsx',
      'src/__extract-copy-tmp__/run/f.tsx',
      'src/g.json',
    ].forEach(write);
    try {
      assert.deepEqual(listFiles(['src'], root), ['src/a.tsx', 'src/b.ts']);
      assert.deepEqual(listFiles(['src/b.test.ts'], root), ['src/b.test.ts']);
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });
});

describe('compare and format', () => {
  const c = (line, value, file = 'a.tsx') => ({
    file,
    line,
    col: 1,
    kind: 'text',
    value,
  });

  it('matches by file, place and value, not line, and counts what is gone', () => {
    const base = [c(1, 'Same'), c(2, 'Same'), c(3, 'Extracted')];
    const now = [c(5, 'Same'), c(6, 'Same'), c(7, 'Added')];
    const { candidates, gone } = compare(base, now);
    assert.deepEqual(
      candidates.map(x => x.isNew),
      [false, false, true],
    );
    assert.equal(gone, 1);
  });

  it('groups by file and quotes values', () => {
    assert.equal(
      format(
        [
          { ...c(2, 'Say "hi"'), isNew: true },
          { ...c(1, 'Hi', 'b.tsx'), kind: 'attr', name: 'title' },
        ],
        'summary',
      ),
      'a.tsx\n+ 2:1 text "Say \\"hi\\""\nb.tsx\n  1:1 attr:title "Hi"\nsummary',
    );
  });
});

describe('baseline comparison (--base)', () => {
  /** Scans both versions of each file and compares them, as --base does. */
  const diff = (before, after) => {
    const scanAll = files =>
      Object.entries(files).flatMap(
        ([file, code]) => scanSource(code, file).candidates,
      );
    const { candidates, gone } = compare(scanAll(before), scanAll(after));
    return {
      added: candidates
        .filter(c => c.isNew)
        .map(c => `${c.file}:${c.line} ${c.value}`),
      kept: candidates.filter(c => !c.isNew).length,
      gone,
    };
  };

  it('ignores line and column changes', () => {
    assert.deepEqual(
      diff(
        { 'a.tsx': `const A = () => <p title='About'>Hello</p>;` },
        {
          'a.tsx': `import X from 'x';\n\n\nconst A = () => (\n  <p title='About'>\n    Hello\n  </p>\n);`,
        },
      ),
      { added: [], kept: 2, gone: 0 },
    );
  });

  it('treats a string moved within a file as unchanged', () => {
    assert.deepEqual(
      diff(
        { 'a.tsx': `const A = () => <><h1>Title</h1><p>Body text</p></>;` },
        { 'a.tsx': `const A = () => <><p>Body text</p>\n<h1>Title</h1></>;` },
      ),
      { added: [], kept: 2, gone: 0 },
    );
  });

  it('treats a string moved to another file as gone there and new here', () => {
    assert.deepEqual(
      diff(
        { 'a.tsx': `const A = () => <p>Hello</p>;`, 'b.tsx': '' },
        { 'a.tsx': '', 'b.tsx': `const B = () => <p>Hello</p>;` },
      ),
      { added: ['b.tsx:1 Hello'], kept: 0, gone: 1 },
    );
  });

  it('counts duplicates one by one', () => {
    const three = `const A = () => <><b>Save</b><i>Save</i><u>Save</u></>;`;
    // One of three extracted, the rest shifted down a line.
    assert.deepEqual(
      diff(
        { 'a.tsx': three },
        {
          'a.tsx': `\nconst A = () => <><b>{COPY.save}</b><i>Save</i><u>Save</u></>;`,
        },
      ),
      { added: [], kept: 2, gone: 1 },
    );
    // A fourth copy added: the extra one, the last in the file, is new.
    assert.deepEqual(
      diff(
        { 'a.tsx': three },
        {
          'a.tsx': `const A = () => <><b>Save</b><i>Save</i><u>Save</u></>;\nconst B = () => <s>Save</s>;`,
        },
      ),
      { added: ['a.tsx:2 Save'], kept: 3, gone: 0 },
    );
  });

  it('treats the same text in a new place as new', () => {
    assert.deepEqual(
      diff(
        { 'a.tsx': `const A = () => <button>Close</button>;` },
        { 'a.tsx': `const A = () => <button aria-label='Close' />;` },
      ),
      { added: ['a.tsx:1 Close'], kept: 0, gone: 1 },
    );
  });
});
