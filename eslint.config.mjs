import nextCoreWebVitals from 'eslint-config-next/core-web-vitals';
import prettier from 'eslint-config-prettier';
import simpleImportSort from 'eslint-plugin-simple-import-sort';

export default [
  {
    ignores: [
      'node_modules/**',
      '.next/**',
      'out/**',
      'build/**',
      'dist/**',
      'coverage/**',
      'src/__extract-copy-tmp__/**',
      'test-results/**',
      'playwright-report/**',
      'blob-report/**',
      'playwright/.cache/**',
    ],
  },
  ...nextCoreWebVitals,
  prettier,
  {
    rules: {
      'import/no-anonymous-default-export': 'off',
      'react/display-name': 'off',
    },
  },
  {
    // eslint-config-next 16 brings eslint-plugin-react-hooks v7, whose
    // recommended set adds React Compiler rules as errors. These ones report
    // existing code, so they warn until a follow-up fixes those reports; the
    // other new rules report nothing yet and stay errors. `files` matches the
    // config object where eslint-config-next registers the plugin.
    files: ['**/*.{js,jsx,mjs,ts,tsx,mts,cts}'],
    rules: {
      'react-hooks/immutability': 'warn',
      'react-hooks/preserve-manual-memoization': 'warn',
      'react-hooks/purity': 'warn',
      'react-hooks/refs': 'warn',
      'react-hooks/set-state-in-effect': 'warn',
      'react-hooks/static-components': 'warn',
      'react-hooks/use-memo': 'warn',
    },
  },
  {
    plugins: {
      'simple-import-sort': simpleImportSort,
    },
    rules: {
      'simple-import-sort/exports': 'error',
      'simple-import-sort/imports': 'error',
    },
  },
];
