---
'@atom63/ui-react': patch
'@atom63/design': patch
'@atom63/ui-foundation': patch
'@atom63/styles': patch
---

SectionHeader draws its six variants, its alignment and the index-page hero hooks from the new `section-header` recipe. `pageIndexHeroTitleClassName` and `pageIndexHeroDescriptionClassName` are now class hooks (`a63-PageIndexHero-title`, `a63-PageIndexHero-description`) that win over the variant they sit in; pass them as `titleClassName` and `descriptionClassName`. Titles set in `--a63-font-display` (the headline font role, the app font unless a page sets it): an app that drew the hero in its own serif through `font-secondary` sets `--a63-font-display` to that serif instead. The title and description carry `data-slot="section-header-title"` and `"section-header-description"`.
