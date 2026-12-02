import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FlatCompat } from '@eslint/eslintrc';

const compat = new FlatCompat({
  baseDirectory: dirname(fileURLToPath(import.meta.url)),
});

const config = [
  {
    ignores: ['.next/**', 'node_modules/**', 'next-env.d.ts', 'prisma/migrations/**', 'scripts/make-og-abc.js'],
  },
  ...compat.extends('next/core-web-vitals', 'next/typescript'),
  {
    rules: {
      // The catalogue uses plain anchors on purpose. The site is mostly static,
      // and full page loads keep the reading experience predictable.
      '@next/next/no-html-link-for-pages': 'off',
    },
  },
];

export default config;
