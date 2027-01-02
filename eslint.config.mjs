import { defineConfig, globalIgnores } from 'eslint/config'
import js from '@eslint/js'
import next from 'eslint-config-next'
import nextTypescript from 'eslint-config-next/typescript'
import react from 'eslint-plugin-react'
import prettier from 'eslint-plugin-prettier'
import prettierConfig from 'eslint-config-prettier'

export default defineConfig([
  globalIgnores(['.next/**', 'public/**', 'coverage/**', 'next-env.d.ts']),
  js.configs.recommended,
  ...next,
  ...nextTypescript,
  {
    files: ['**/*.{js,jsx,mjs,ts,tsx}'],
    plugins: { prettier },
    rules: {
      ...react.configs.recommended.rules,
      ...prettierConfig.rules,
      ...prettier.configs.recommended.rules,
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
      'react/prop-types': 'off',
      'react/react-in-jsx-scope': 'off',
      // Regras novas do eslint-config-next 16. Acusam código que já existia
      // (sessão no localStorage, Date.now no cache inicial); religar quando
      // esses trechos forem refatorados.
      'react-hooks/set-state-in-effect': 'off',
      'react-hooks/purity': 'off'
    }
  },
  {
    // O TypeScript já acusa nomes inexistentes, e conhece os tipos globais.
    files: ['**/*.{ts,tsx}'],
    rules: { 'no-undef': 'off' }
  }
])
