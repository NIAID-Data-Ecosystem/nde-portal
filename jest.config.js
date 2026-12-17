const nextJest = require('next/jest');

const esModules = [
  'bail',
  'ccount',
  'comma-separated-tokens',
  'd3-array',
  'decode-named-character-reference',
  'escape-string-regexp',
  'hast-util-.+',
  'hastscript',
  'html-void-elements',
  'internmap',
  'is-plain-obj',
  'markdown-table',
  'mdast-util-.+',
  'micromark(-.+)?',
  'property-information',
  'react-markdown',
  'rehype-raw',
  'rehype-sanitize',
  'remark-.+',
  'space-separated-tokens',
  'trim-lines',
  'trough',
  'unified',
  'unist-.+',
  'vfile',
  'vfile-location',
  'web-namespaces',
  'zwitch',
].join('|');

const createJestConfig = nextJest({
  dir: './',
});

const customJestConfig = {
  coverageProvider: 'v8',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  testEnvironment: 'jsdom',
  // One worker per core grows to ~6 GB of jsdom workers, which pushes a dev box
  // into swap; stalled workers then time out even trivial tests. Half the cores,
  // with workers recycled once bloated, peaks under ~3 GB for ~20% more time.
  maxWorkers: '50%',
  workerIdleMemoryLimit: '512MB',
  moduleDirectories: ['node_modules', '<rootDir>/'],
  testMatch: ['**/?(*.)+(spec|test).?([mc])[jt]s?(x)'],
  testPathIgnorePatterns: [
    '<rootDir>/e2e/',
    '<rootDir>/coverage/',
    '<rootDir>/dist/',
    // Skill scripts' tests use node:test, not Jest
    // (`node --test .claude/skills/<skill>/scripts/*.test.cjs`).
    '<rootDir>/.claude/',
    // /extract-copy's temporary equivalence tests. The skill runs them
    // explicitly, overriding this list.
    '<rootDir>/src/__extract-copy-tmp__/',
  ],
  moduleNameMapper: {
    '^react-markdown$':
      '<rootDir>/node_modules/react-markdown/react-markdown.min.js',
    '^parse5/lib/parser/index\\.js$': require.resolve(
      'parse5/lib/parser/index.js',
    ),
  },
};

// Override transformIgnorePatterns after next/jest generates its config so its
// default node_modules exclusion does not prevent transforming the ESM allowlist.
module.exports = async () => ({
  ...(await createJestConfig(customJestConfig)()),
  transformIgnorePatterns: [`/node_modules/(?!(${esModules})/)`],
});
