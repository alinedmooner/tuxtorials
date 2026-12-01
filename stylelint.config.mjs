/**
 * Stylelint configuration: lints and formats every CSS file in the monorepo.
 *
 * - `stylelint-config-standard` for correctness and modern CSS conventions.
 * - `@stylistic/stylelint-plugin` for formatting (stylelint is the CSS formatter).
 * - `stylelint-order` to keep custom properties first and declarations sorted.
 *
 * Class names follow the design system's BEM-like convention
 * (`al-block__element--modifier`) and CSS Modules camelCase.
 *
 * @type {import('stylelint').Config}
 */
export default {
  extends: ['stylelint-config-standard'],
  plugins: ['@stylistic/stylelint-plugin', 'stylelint-order'],
  ignoreFiles: ['**/node_modules/**', '**/.next/**', '**/dist/**', '**/coverage/**'],
  rules: {
    'selector-class-pattern': [
      '^([a-z][a-z0-9]*)(-[a-z0-9]+)*(__[a-z0-9]+(-[a-z0-9]+)*)?(--[a-z0-9]+(-[a-z0-9]+)*)?$|^[a-z][a-zA-Z0-9]*$',
      { message: 'Use kebab-case BEM (al-card__title--active) or camelCase for CSS Modules.' },
    ],
    'custom-property-pattern': null,
    'keyframes-name-pattern': null,
    'value-keyword-case': [
      'lower',
      { camelCaseSvgKeywords: true, ignoreKeywords: ['currentColor'] },
    ],
    'order/order': ['custom-properties', 'declarations'],
    '@stylistic/indentation': 2,
    '@stylistic/string-quotes': 'double',
    '@stylistic/color-hex-case': 'lower',
    '@stylistic/number-leading-zero': 'always',
    '@stylistic/declaration-colon-space-after': 'always',
    '@stylistic/declaration-colon-space-before': 'never',
    '@stylistic/block-opening-brace-space-before': 'always',
    '@stylistic/declaration-block-trailing-semicolon': 'always',
    '@stylistic/max-empty-lines': 1,
    '@stylistic/no-eol-whitespace': true,
    '@stylistic/no-missing-end-of-source-newline': true,
  },
};
