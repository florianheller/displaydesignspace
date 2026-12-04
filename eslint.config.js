import js from '@eslint/js'
import vue from 'eslint-plugin-vue'

// The original project linted with `plugin:vue/essential` (style-tolerant).
// eslint-plugin-vue v10 exposes the equivalent preset as `flat/essential`.
export default [
  js.configs.recommended,
  ...vue.configs['flat/essential'],
  {
    languageOptions: {
      globals: {
        // browser globals (the app runs in the browser, not node)
        window: 'readonly',
        document: 'readonly',
        fetch: 'readonly',
        console: 'readonly',
        localStorage: 'readonly',
        // Node global used in vite.config.js
        process: 'readonly',
      },
    },
    rules: {
      'no-console': 0,
      'vue/multi-word-component-names': 0,
    },
  },
]
