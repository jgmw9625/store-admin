import js from '@eslint/js'
import globals from 'globals'
import pluginVue from 'eslint-plugin-vue'
import pluginVuePug from 'eslint-plugin-vue-pug' // 1. 引入外掛
import {
  defineConfigWithVueTs,
  vueTsConfigs,
} from '@vue/eslint-config-typescript'
import stylistic from '@stylistic/eslint-plugin'

export default defineConfigWithVueTs(
  {
    name: 'app/files-to-lint',
    files: ['**/*.{ts,mts,tsx,vue,js,mjs}'],
  },
  {
    name: 'app/files-to-ignore',
    ignores: [
      '**/dist/**',
      '**/dist-ssr/**',
      '**/coverage/**',
      'node_modules/**',
    ],
  },
  {
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        ...globals.browser,
        ...globals.node,
      },
    },
  },
  js.configs.recommended,
  ...pluginVue.configs['flat/recommended'],
  vueTsConfigs.recommended,
  // 2. 必須放在 pluginVue 與 vueTsConfigs 之後
  // eslint-plugin-vue-pug 0.6.2 只提供舊式（eslintrc）設定，沒有 flat config，
  // 這裡依其 vue3-recommended 鏈（base -> vue3-essential -> vue3-strongly-recommended）手動展開
  {
    name: 'app/vue-pug',
    files: ['**/*.vue'],
    plugins: {
      'vue-pug': pluginVuePug,
    },
    languageOptions: {
      parserOptions: {
        templateTokenizer: {
          pug: 'vue-eslint-parser-template-tokenizer-pug',
        },
      },
    },
    rules: {
      'vue/component-name-in-template-casing': 'off',
      'vue/html-self-closing': 'off',
      'vue/html-end-tags': 'off',
      'vue/html-indent': 'off',
      'vue/multiline-html-element-content-newline': 'off',
      'vue/singleline-html-element-content-newline': 'off',
      // 以下兩條針對 HTML 語法：在 Pug 上 --fix 會把內層引號改成 &quot; 而破壞表達式，
      // 且與 Prettier（singleQuote、printWidth）的 Pug 排版互相衝突，排版交給 Prettier
      'vue/html-quotes': 'off',
      'vue/max-attributes-per-line': 'off',
      'vue-pug/no-parsing-error': 'error',
      'vue-pug/no-pug-control-flow': 'warn',
    },
  },
  {
    plugins: {
      '@stylistic': stylistic,
    },
    rules: {
      'prefer-const': 'error',
      'no-var': 'error',
      '@typescript-eslint/no-unused-vars': 'warn',
      '@stylistic/semi': ['error', 'never'],
      '@stylistic/no-multi-spaces': 'error',
      '@stylistic/no-multiple-empty-lines': [
        'error',
        { max: 1, maxEOF: 0, maxBOF: 0 },
      ],
      '@stylistic/padded-blocks': ['error', 'never'],
      'vue/padding-line-between-blocks': ['error', 'always'],
      'vue/block-tag-newline': [
        'error',
        {
          singleline: 'always',
          multiline: 'always',
          maxEmptyLines: 0,
        },
      ],
    },
  }
)
