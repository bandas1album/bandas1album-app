// .lintstagedrc.js
// See https://nextjs.org/docs/app/api-reference/config/eslint for details

module.exports = {
  'src/**/*.{js,jsx,ts,tsx}': [
    'eslint --fix --max-warnings=0',
    'yarn test --findRelatedTests --passWithNoTests --bail'
  ]
}
