---
'@atom63/design': patch
'@atom63/ui-foundation': patch
'@atom63/ui-react': patch
'@atom63/mdx': patch
'@atom63/create': patch
'@atom63/cli': patch
---

`Sidebar` is a region landmark, so its group labels and footer no longer sit outside every landmark. It is named
"Sidebar" (the new `sidebar` UI label), or after its `mobileTitle` or `aria-label`, which now titles the phone sheet too. Pass
`role="navigation"` when the column is only links, or `role="none"` when it already sits in a landmark or everything in
it does; name each sidebar when a page has two. The `PageTableOfContents` rail is a `nav` alone, no longer inside an
`aside` that nested a second landmark in the page's `main`. The docs starter's page list is a navigation landmark.
