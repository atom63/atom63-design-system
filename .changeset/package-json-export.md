---
'@atom63/styles': patch
'@atom63/ui-foundation': patch
'@atom63/ui-react': patch
'@atom63/mdx': patch
'@atom63/inform': patch
'@atom63/agent': patch
'@atom63/widgets': patch
'@atom63/cli': patch
'@atom63/eslint-plugin': patch
---

Export `./package.json`, so tools can read the installed version with `import pkg from '@atom63/<name>/package.json'` or `require.resolve`.
