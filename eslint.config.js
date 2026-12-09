import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import tseslint from 'typescript-eslint';
import { defineConfig, globalIgnores } from 'eslint/config';

export default defineConfig([
  globalIgnores(['dist', 'coverage', 'scripts', 'docs']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      ...tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2023,
      globals: globals.browser,
    },
    rules: {
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
    },
  },
  // Frontière stricte : les contenus éditables ne doivent jamais importer le moteur d'interface.
  {
    files: ['src/content/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@/features/*', '@/features/**', '@/app/*', '@/app/**', '../features/**', '../app/**', '../../features/**', '../../app/**'],
              message:
                'src/content/ doit rester indépendant de src/features/ et src/app/ afin de garantir la séparation contenus / moteur.',
            },
          ],
        },
      ],
    },
  },
  // Frontière stricte : les services cœur ne doivent pas importer les écrans ni l'enveloppe applicative.
  {
    files: ['src/core/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@/features/*', '@/features/**', '@/app/*', '@/app/**', '../features/**', '../app/**', '../../features/**', '../../app/**'],
              message: 'src/core/ ne doit jamais dépendre de src/features/ ni de src/app/.',
            },
          ],
        },
      ],
    },
  },
]);
