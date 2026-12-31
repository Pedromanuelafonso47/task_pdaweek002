// Configuração ESLint 9 (flat config) partilhada por todo o monorepo.
// Variáveis, argumentos e capturas começadas por "_" são intencionais e não geram aviso.
import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import reactHooks from 'eslint-plugin-react-hooks';
import nextPlugin from '@next/eslint-plugin-next';
import globals from 'globals';

const UNUSED_IGNORE = '^_';

export default tseslint.config(
  {
    ignores: [
      '**/node_modules/**',
      '**/dist/**',
      '**/.next/**',
      '**/build/**',
      '**/coverage/**',
      '**/out/**',
      '**/*.tsbuildinfo',
      '**/next-env.d.ts',
      'firmware/**',
      'packages/shared/dist/**',
    ],
  },

  js.configs.recommended,
  ...tseslint.configs.recommended,

  {
    files: ['**/*.{ts,tsx,mts,cts,js,jsx,mjs,cjs}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        ...globals.node,
        ...globals.browser,
      },
    },
    rules: {
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          argsIgnorePattern: UNUSED_IGNORE,
          varsIgnorePattern: UNUSED_IGNORE,
          caughtErrorsIgnorePattern: UNUSED_IGNORE,
          destructuredArrayIgnorePattern: UNUSED_IGNORE,
        },
      ],
    },
  },

  // React Hooks (apenas código de interface)
  {
    files: ['apps/web/**/*.{ts,tsx,js,jsx,mjs}'],
    plugins: {
      'react-hooks': reactHooks,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
    },
  },

  // Next.js: o plugin fica registado em todo o monorepo porque o `next build` verifica
  // a sua presença ao calcular a configuração (também para o package.json da web).
  {
    plugins: {
      '@next/next': nextPlugin,
    },
  },
  // Regras Next só para a aplicação web.
  {
    files: ['apps/web/**/*.{ts,tsx,js,jsx,mjs}'],
    rules: {
      ...nextPlugin.configs.recommended.rules,
      ...nextPlugin.configs['core-web-vitals'].rules,
      // A web usa App Router; esta regra é para o Pages Router.
      '@next/next/no-html-link-for-pages': 'off',
    },
  },
);
