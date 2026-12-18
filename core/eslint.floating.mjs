import parser from '@typescript-eslint/parser';

export default [
  { ignores: ['**/dist/**', '**/coverage/**'] },
  {
    files: ['packages/**/*.{ts,tsx,js,jsx}'],
    linterOptions: { reportUnusedDisableDirectives: false },
    languageOptions: { parser, parserOptions: { ecmaFeatures: { jsx: true } } },
    rules: {
      'no-restricted-imports': ['error', { patterns: ['@floating-ui/*'] }],
    },
  },
  { files: ['packages/floating/**'], rules: { 'no-restricted-imports': 'off' } },
];
