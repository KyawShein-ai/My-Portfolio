import js from '@eslint/js'
import globals from 'globals'
import react from 'eslint-plugin-react'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'

export default [
  {
    ignores: ['dist/**', 'node_modules/**'],
  },
  js.configs.recommended,
  {
    files: ['**/*.{js,jsx}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: globals.browser,
      parserOptions: {
        ecmaFeatures: {
          jsx: true,
        },
      },
    },
    settings: {
      react: {
        version: '18.3',
      },
    },
    plugins: {
      react,
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...react.configs.recommended.rules,
      ...react.configs['jsx-runtime'].rules,
      ...reactHooks.configs['recommended-latest'].rules,
      'react-refresh/only-export-components': [
        'warn',
        { allowConstantExport: true },
      ],
      // JavaScript project with the automatic JSX runtime. It does not use PropTypes.
      'react/prop-types': 'off',
      // React 18 warns on camelCase fetchPriority; the HTML attribute is lowercase.
      'react/no-unknown-property': ['error', { ignore: ['fetchpriority'] }],
    },
  },
  {
    files: ['src/components/OrbitingSkills.jsx'],
    rules: {
      // These files pass Three.js props through React Three Fiber, not DOM attributes.
      'react/no-unknown-property': 'off',
    },
  },
]
