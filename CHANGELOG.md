# Changelog

All notable changes to this project will be documented in this file. See [standard-version](https://github.com/conventional-changelog/standard-version) for commit guidelines.

### [8.0.1](https://github.com/NIAID-Data-Ecosystem/nde-portal/compare/v8.0.0...v8.0.1) (2026-12-10)


### 🐛 Bugfixes

* **search:** restore zero-count filter terms ([#628](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/628)) ([7e06e1c](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/7e06e1c7ac70c6a1f2df6ee6e61fb2bf69c6ee7e))

## [8.0.0](https://github.com/NIAID-Data-Ecosystem/nde-portal/compare/v7.5.0...v8.0.0) (2026-12-10)


### 🐛 Bugfixes

* **search:** allow zero count tabs to be clickable ([2ff2846](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/2ff2846d4ee313538d68e945b4aa31dea0344d14))


### 🚀 Features

* change carousel card titles ([#617](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/617)) ([fa4416d](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/fa4416d8c60541e1d7e538d7beaac222784f5393))
* consolidate portal tables ([#619](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/619)) ([97c12ba](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/97c12baad3e3b98e68336bce77736616a6aed210))

## [7.5.0](https://github.com/NIAID-Data-Ecosystem/nde-portal/compare/v7.4.0...v7.5.0) (2026-11-17)

### 🐛 Bugfixes

- **search:** type menu selection and align default tab with filters
  [#587](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/587)
  ([#588](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/588))
  ([e3ffed6](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/e3ffed6b2ac0c8e559a4834183a34184e68e53b3))
- **settings:** show the ORCID email alert to NIH Login ORCID users
  ([fcae64c](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/fcae64c6dd1c517807dff13422d65df12605b1cf))

### 🚀 Features

- add okta authentication
  ([7736720](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/7736720aa85185801bc77abcc36c131328be3dab))
- add okta authentication
  ([ffbb38b](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/ffbb38bbd694d7a13ac8263f316667c0672e4f28))
- add Okta integration + refactor authentication config
  ([#578](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/578))
  ([d506de5](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/d506de59965208b3aa779838340f39bc1217cb54))
- **settings:** add account details section to settings page
  ([77549da](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/77549da4fa335c843c11614c181339533a27ed75))
- shorten welcome page titles
  ([#586](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/586))
  ([0ecb89f](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/0ecb89f045ae6491c1bc9069aefefe2fca73afbb))
- show Welcome page based on onboarding boolean
  ([#585](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/585))
  ([7e73dfb](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/7e73dfba81f8ee940a87397ff0e20a17196f8fc7))

### 7.4.1 (2026-11-04)

### 🐛 Bugfixes

- **search:** type menu selection and align default tab with filters
  [#587](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/587)
  ([#588](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/588))
  ([e3ffed6](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/e3ffed6b2ac0c8e559a4834183a34184e68e53b3))

## [7.4.0](https://github.com/NIAID-Data-Ecosystem/nde-portal/compare/v7.3.1...v7.4.0) (2026-10-20)

### 🚀 Features

- update filters for source reconciliation
  ([#570](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/570))
  ([5d391f3](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/5d391f3d9a73c39f625bb1b1b5805badfb45178d))

### 🐛 Bugfixes

- **deps:** bump packages to address vulnerabilities
  ([#568](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/568))
  ([b9fe330](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/b9fe3309e992b201fa6b5d8dd211f717523a5ba7))
- prevent inference records from being counted
  ([713c4cd](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/713c4cdd2882a400373ed34b136711d6087bfc6a))
- **repository-matcher:** omit DefinedTerm objects missing name property
  ([d1aff44](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/d1aff449f408ed4e962afc78babefcbb0bee1809))
- **repository-matcher:** standardize type across sources
  ([304a412](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/304a412e849e335223b4042e3b6c0b153cea1023))
- **resource:** handle genre array
  ([47e108c](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/47e108c9e37975ae793658bd6f507af8716eaebb))

### [7.3.1](https://github.com/NIAID-Data-Ecosystem/nde-portal/compare/v7.3.0...v7.3.1) (2026-10-12)

### 🚀 Features

- make program info searches stricter
  ([e4440e4](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/e4440e495b729c31cdeeb4107cea886b6be77b85))

## [7.3.0](https://github.com/NIAID-Data-Ecosystem/nde-portal/compare/v7.2.0...v7.3.0) (2026-10-06)

### 🐛 Bugfixes

- show Learn about button
  ([#558](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/558))
  ([1b3a232](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/1b3a232ee552a55334bfc952b0132f464254d663))

## [7.2.0](https://github.com/NIAID-Data-Ecosystem/nde-portal/compare/v7.1.0...v7.2.0) (2026-10-01)

### 🚀 Features

- change searches related to content type buttons
  ([5303072](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/53030728e1d9a944fa42126790fb269a7460fb4a))
- enable content type searches on ResourceCatalog and DataCollection pages
  ([d262b91](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/d262b913ecf0e954115e89d1b9090f0ba5b3f77c))

### 🐛 Bugfixes

- render program info and resource cards
  ([#554](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/554))
  ([856410a](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/856410ad6dad0234715fbffed725f82ae34b28c3))

## [7.1.0](https://github.com/NIAID-Data-Ecosystem/nde-portal/compare/v7.0.1...v7.1.0) (2026-09-16)

### [7.0.1](https://github.com/NIAID-Data-Ecosystem/nde-portal/compare/v7.0.0...v7.0.1) (2026-09-10)

### 🐛 Bugfixes

- ensure tables have at least one column
  ([#541](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/541))
  ([8b728ee](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/8b728ee5bba641005ae40f43d3a7bb0b81f8bdd8))

## [7.0.0](https://github.com/NIAID-Data-Ecosystem/nde-portal/compare/v6.5.0...v7.0.0) (2026-09-08)

### 🚀 Features

- **data collection:** add data collection type

### 🐛 Bugfixes

- **deps:** bump @humanfs/node resolution to ^0.16.8
  ([a1584d4](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/a1584d438f6724ce6430813e8f95ef2978f716a1))
- **deps:** bump @xmldom/xmldom resolution to ^0.8.15
  ([3c88d0f](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/3c88d0f403a0676c1b996dd462ffb9e1aee8d541))
- **deps:** bump browserslist resolution to ^4.28.7
  ([eb4f82a](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/eb4f82a8d73def1aacd6e0ef78f2938571f6f719))
- **deps:** bump fast-uri resolution to ^3.1.6
  ([0dff900](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/0dff9006e2aac8663dc265334c96a2571745a32f))

## [6.5.0](https://github.com/NIAID-Data-Ecosystem/nde-portal/compare/v6.4.0...v6.5.0) (2026-08-31)

### 🚀 Features

- **sources:** sources page reorganization
  ([#533](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/533))
  ([0a07310](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/0a0731090f21a1063db54732df5e22eb1880dd50))

## [6.4.0](https://github.com/NIAID-Data-Ecosystem/nde-portal/compare/v6.3.0...v6.4.0) (2026-08-21)

### 🚀 Features

- add Google OAuth providers
  ([#524](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/524))
  ([b88ccbd](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/b88ccbd0a11edb36e409f11728cea78f4d7d0456)),
  closes [#515](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/515)
  [#516](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/516)
  [#517](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/517)
  [#518](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/518)
  [#519](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/519)
  [#520](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/520)
  [#523](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/523)
- create DataCollection Resource view page
  [#444](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/444)
  ([#529](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/529))
  ([9f9385c](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/9f9385c724ce933f1e9423545fd17241db16b998))

## [6.3.0](https://github.com/NIAID-Data-Ecosystem/nde-portal/compare/v6.2.2...v6.3.0) (2026-08-12)

### 🐛 Bugfixes

- remove unnecessary facet aggragations
  ([#516](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/516))
  ([ee4454b](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/ee4454b5bfe3aef3bd6e3371ed3faa4a7bddcbb1))

### 🚀 Features

- add Google OAuth provider
  ([#515](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/515))
  ([278e542](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/278e542bc7892d598cd171c62e3f927d14f871c5))
- allow users to move or hide all dataset and comptool columns
  ([#520](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/520))
  ([5aed999](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/5aed999bdd19f831b6eee2a1ea8b7b8a9f718824))
- update niaid funded list + sitemap generation
  ([#523](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/523))
  ([5e3fd21](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/5e3fd21b5a7af1375a4c60a3339a99769214f49e))

### [6.2.2](https://github.com/NIAID-Data-Ecosystem/nde-portal/compare/v6.2.1...v6.2.2) (2026-07-24)

### [6.2.1](https://github.com/NIAID-Data-Ecosystem/nde-portal/compare/v6.2.0...v6.2.1) (2026-07-23)

### 🐛 Bugfixes

- **repository-matcher:** remove sample filter + add feature flag for data
  collection filtering
  ([1e6acef](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/1e6acefb121c1c96f25845ea277b7ddb72f62893))

## [6.2.0](https://github.com/NIAID-Data-Ecosystem/nde-portal/compare/v6.1.1...v6.2.0) (2026-07-22)

### 🚀 Features

- change hasDownload tooltip text
  ([3555962](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/355596272b13dca5885fbeb671becbb8b994ac4a))
- change UI pill tooltip copy
  ([68430ce](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/68430ced7f5ca9418d5decda0a8ebd3839afba8f))
- create progrem resource type banner
  ([8b3f8cd](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/8b3f8cd3ef1b793491f4991dab0a2a82612c32ba))
- **resource-page:** add link to program collections page
  ([f0d370a](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/f0d370a381250ec76f3d1bc31d422420222a4204))
- **search:** add expandable rows
  ([810828c](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/810828ceb4a1aca57cdf032cfd960ec646e66dd3))

### [6.1.1](https://github.com/NIAID-Data-Ecosystem/nde-portal/compare/v6.1.0...v6.1.1) (2026-07-15)

### 🚀 Features

- **search:** add funding-related columns
  ([7db36e9](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/7db36e901fd224275c233eb5fead949dfbef4deb))
- **search:** allow name column to be hidden or moved around
  ([748c7fa](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/748c7fa3581908ebdd76824e38d1a613eb1a106f))
- **search:** improve retired resource catalog card accessibility
  ([0bbd1ae](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/0bbd1ae99befac8314fd61045ca7d8ed6dffdb93))

## [6.1.0](https://github.com/NIAID-Data-Ecosystem/nde-portal/compare/v6.0.0...v6.1.0) (2026-07-13)

### 🐛 Bugfixes

- **search-results-page:** prevent compact card from resizing when changing tabs
  ([#482](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/482))
  ([234aeeb](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/234aeeb55e9b9f66e86dc0eed71c7d4096c5983f))

### 🚀 Features

- replace any/no with specified/unspecified
  ([#491](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/491))
  ([5641fd1](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/5641fd1da3859765e62184891e7dd7415ae996dd))
- use sticky header
  ([#487](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/487))
  ([445a90d](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/445a90d314bc061696a1abb62ef703f520393535))

## [6.0.0](https://github.com/NIAID-Data-Ecosystem/nde-portal/compare/v5.3.0...v6.0.0) (2026-07-06)

### 🚀 Features

- add fallback sample collection support in SampleCollectionItemsTable
  ([#466](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/466))
  ([f6c01c1](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/f6c01c11186481a28a948df7f014e1c23a22162a))
- add repository matcher page
  NIAID-Data-Ecosystem/niaid-feedback[#276](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/276)
  ([#457](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/457))
  ([e8dd03d](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/e8dd03d423a10d56e07a9ad0340369b764e01081))
- add sample-related terms to advanced search
  ([#460](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/460))
  ([e8166ea](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/e8166ea41299bf9fef27aba9fa0d3fb40744361a))
- add saved option to resources and searches
  ([#454](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/454))
  ([8ec84f7](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/8ec84f7b8dbb39233f018fb4283d1f9ab13c71ad))
- add saved resources table
  ([3b67daa](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/3b67daac298e38163a88c99c8c264b234f8f3b1e))
- bookmarks redirect user if not logged in
  ([5bab0e0](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/5bab0e0a2c9e8cfd60c4555cebba67b8a4044181))
- consolidate default date control and fix table alignment
  [#480](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/480)
  ([#483](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/483))
  ([7fc0f62](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/7fc0f62b956b08b20025f73573b0f2635118cb15))
- **home:** handle empty type
  ([467dcbc](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/467dcbc5a562fd39d0256dd26fcd7eae3cf206f4))
- implement sample ui pills
  ([#469](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/469))
  ([76b814b](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/76b814b67a56da14168143778da1a7cf9a364237))
- **repository-matcher:** address UI feedback
  NIAID-Data-Ecosystem/niaid-feedback[#276](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/276)
  ([#465](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/465))
  ([42d94c1](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/42d94c12f7be468b1f7edc294d0325236b9f6d5d))
- **sample-results-table:** handle records with multiple sources
  ([#459](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/459))
  ([bb36430](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/bb3643081515a1c7005d086b48954952303ab678))
- **sample-table:** add status column
  ([#452](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/452))
  ([71ec78b](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/71ec78be6c91696ed99a75c172fe0d9cf2fd1709))
- **saved:** add total count to saved queries table
  ([7d8fb8b](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/7d8fb8be28e495746f787a3e203801913dc42703))

### 🐛 Bugfixes

- add pagination to docs index api call
  ([c30f80c](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/c30f80c59db78c17fcd837fc685b9abb2d8903af))
- **advanced-search:** query parsing with parens in source name
  [#440](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/440)
  ([#442](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/442))
  ([dc842eb](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/dc842eb11bb97216479d67b6f1658dfbc46856f4))
- filter handling and improve error display in saved queries
  ([#479](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/479))
  ([df064d2](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/df064d2660f2864ecddaf259d340a290efa89f9b))
- handle a selected filter value that is a string
  ([bc179a3](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/bc179a32f6e2b28272ed13f675c460285e68357d))
- handle exists style filters in saved queries
  ([cefb2f8](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/cefb2f87555e8842f1345031955346c80bcb8d8a))
- mdx video rendering
  ([c76d0a0](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/c76d0a097491d2c66fe2549aa9413b6cc1732df8))
- **repository-matcher:** add creativeWorkStatus to useRepositoryMatcherData
  fields args
  ([24eb204](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/24eb20406fcfa4c0d1c5c881fb9e64d3ffd9cb2c))
- safe optional chaining on placeholderData in sources page
  ([#462](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/462))
  ([399de4a](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/399de4a362af7997adb519b287a1ce77263e6b95))
- **saved:** resolve rules-of-hooks error in saved resources table
  ([2dac8cd](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/2dac8cd153f3a98810c7b036d6bbe91414c296f8))
- **saved:** return new array references in useUserData to fix re-render
  ([c868492](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/c86849239eb8c2b3160003925e7a8a7c3ee9b790))
- **search:** make filters tab-agnostic
  ([dc1b0bc](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/dc1b0bc545bf7408973fcfd88081c5a3798aa3ff))
- **search:** sources filter research domain
  ([50cfedc](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/50cfedc8ff8baaaf884a6f8af45e22a33a972fde))
- server mismatch error
  ([f71fc7c](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/f71fc7c79c596910fb08ab0aead006b4d7ebda6c))
- **settings:** add hyperlink to ai-search docs
  ([89c13fb](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/89c13fbfd4ab09ca05b51c2f9a2c421d82d32e4b))
- **sources:** improve error handling
  ([fc46e2c](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/fc46e2cef21874e4e4ae1bfb2fa84d633abbfd4e))

## [5.3.0](https://github.com/NIAID-Data-Ecosystem/nde-portal/compare/v5.2.0...v5.3.0) (2026-04-16)

### 🐛 Bugfixes

- allow column sorting via arrow interaction
  ([#429](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/429))
  ([93cc0a3](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/93cc0a365a2ae7af2f15020aa66e97d67fe428d3))
- **diseases:** typo
  ([3a670b6](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/3a670b6ca4bd57ca2782fb1d76ecea7f260c6ec7))
- handle QuantitativeValue DefinedTerm fields
  ([#409](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/409))
  ([81e948f](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/81e948fa591e90332b127ea6178aecc9e4fcb2ca))
- **home:** remove sources with missing identifiers from landing page table
  ([c3381f8](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/c3381f8f9becde5437d23878afcf11e7371dd2d5))
- schema label retrieval in metadata badge
  ([deccaf7](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/deccaf7d51a30a3af96a50fcbd4798c2a6b4b1e7))
- scope carousel wheel listener to its container
  ([73d2413](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/73d2413210aa451a6323ace71e34fd0addccaf73))
- **search:** add -_exists_ as default query
  ([#415](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/415))
  ([18f6b41](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/18f6b411b9ec02a0a9e102708f7bdfc93022cc23))
- **search:** add ai generated filter to resource catalog cards
  ([1d3fbca](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/1d3fbca2064e326ffdf374083be9418fc8972765))
- **search:** add ai generated flag to filters
  ([2541f50](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/2541f504db8ebb60affade3e55c6a4f80b7ba24f))
- **search:** filter tag type display
  ([02f1845](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/02f1845885d0818e1d339e9e0862bd39dd1bf829))
- **search:** prevent counts from updating on page change
  ([cd1d13c](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/cd1d13caec5255589324b43b67a74345336a621e))
- **sources:** ssr/client mismatch in formatDate helper
  ([829a56c](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/829a56c3bf8d3acd1b89d4ee26b82373effb5b94))

### 🚀 Features

- add customizable filters to visual summary page
  ([#399](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/399))
  ([864a083](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/864a08360a961f3140837b0eaf72ab1f5eca94dd))
- add labels for sort and size dropdowns
  ([#427](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/427))
  ([55425bd](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/55425bda2bd2b68265ff0d568c7e21cada42a143))
- improve dropdown label accessibility
  ([#430](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/430))
  ([5ec0fb4](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/5ec0fb446fd19ba9b234ef29c2c6cddc08640b04))
- **settings:** add feedback preference option
  ([4476963](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/44769632e9113f65d49118187e95f00dbd2457b9))
- **settings:** set default saved preferences
  ([24fad7f](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/24fad7fd2f6aa694f081134eade4eec5989dbbef))
- visual summary bar chart improvements
  ([#423](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/423))
  ([4944dd1](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/4944dd1ceddc6ab6f90625a267c3174fa9d2be02))
- visual summary improvements
  ([#417](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/417))
  ([86d816f](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/86d816f1776edebd8287f9d0bca1eee8a43601da))
- visual summary minor improvements
  ([#432](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/432))
  ([1ad519c](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/1ad519c2cefd103b3ffb24654a55992c0299681e))

## [5.2.0](https://github.com/NIAID-Data-Ecosystem/nde-portal/compare/v5.1.2...v5.2.0) (2026-02-17)

### 🚀 Features

- add ai-assisted search
  [#342](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/342)
  ([#374](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/374))
  ([dd27585](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/dd27585452b74f047cf0b1f4de9638c6aac6ed1e))
- add API link to navbar
  ([#377](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/377))
  ([d941088](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/d9410882ad5baa4d9adf5aa5e9a5f238d0a3d92d))
- add date chart to visual summary
  ([#394](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/394))
  ([1e3871f](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/1e3871feae3ad5256131c5d12494aa77c7efc687))
- ensure menu items are visually consistent
  ([#380](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/380))
  ([660af1c](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/660af1c64151f67e0767c584185c12f2aa99a0ed))
- **home:** add ai-assisted search param to sample queries
  ([c93f347](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/c93f3471cd93d3aacb0b810d6040dd22cbcd3b6a))
- **resources:** add credit text
  [#367](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/367)
  ([b3986f1](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/b3986f17310cf2bf9a7780303192559bac3576b9))
- **search:** add topic category to search
  ([00eb8b5](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/00eb8b5cb56f6e74bef5d6d9efd95923a12375a3))

### 🐛 Bugfixes

- **search:** filter out empty terms from filter list
  ([30240d3](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/30240d3d1d140d39ce8512d46f20800327902de8))
- **search:** handle undefined terms list
  ([fba7699](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/fba7699c6cfbcd33f9c95e641e937dbf4a0fe314))
- **search:** use url params to update ai toggle where needed
  ([d08f7a6](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/d08f7a61e853de7db98f5401d94375c102d9a9b8))
- type error
  ([8fd99bd](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/8fd99bd0b5fa2017f442c10701f4533e93965f77))
- **visual-summary:** click propagation on filter buttons
  ([c6128b1](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/c6128b1d5298ad17f9cb8a8ee927b353dbaeca3e))
- **visual-summary:** program collections filter selection
  ([281aff6](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/281aff65841488599bcfb2755dd748012ce361ee))

## [5.2.0](https://github.com/NIAID-Data-Ecosystem/nde-portal/compare/v5.1.2...v5.2.0) (2026-02-17)

### 🚀 Features

- add ai-assisted search
  [#342](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/342)
  ([#374](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/374))
  ([dd27585](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/dd27585452b74f047cf0b1f4de9638c6aac6ed1e))
- add API link to navbar
  ([#377](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/377))
  ([d941088](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/d9410882ad5baa4d9adf5aa5e9a5f238d0a3d92d))
- add date chart to visual summary
  ([#394](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/394))
  ([1e3871f](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/1e3871feae3ad5256131c5d12494aa77c7efc687))
- ensure menu items are visually consistent
  ([#380](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/380))
  ([660af1c](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/660af1c64151f67e0767c584185c12f2aa99a0ed))
- **home:** add ai-assisted search param to sample queries
  ([c93f347](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/c93f3471cd93d3aacb0b810d6040dd22cbcd3b6a))
- **resources:** add credit text
  [#367](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/367)
  ([b3986f1](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/b3986f17310cf2bf9a7780303192559bac3576b9))
- **resources:** add sample properties table
  [#367](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/367)
  ([c7ab5e5](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/c7ab5e57b8d4ebc703a99126d3b52acc116851e9))
- **search:** add topic category to search
  ([00eb8b5](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/00eb8b5cb56f6e74bef5d6d9efd95923a12375a3))

### 🐛 Bugfixes

- **resources:** handle non-array sampleQuantity data
  ([c4c9f87](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/c4c9f879715565b292b70a9ed7e94aaf9c3626ac))
- **resources:** table pagination page size select
  ([fdb9add](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/fdb9add8d2d3895d8b77effac926d1d09e116bcc))
- **search:** filter out empty terms from filter list
  ([30240d3](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/30240d3d1d140d39ce8512d46f20800327902de8))
- **search:** handle undefined terms list
  ([fba7699](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/fba7699c6cfbcd33f9c95e641e937dbf4a0fe314))
- **search:** use url params to update ai toggle where needed
  ([d08f7a6](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/d08f7a61e853de7db98f5401d94375c102d9a9b8))
- type error
  ([8fd99bd](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/8fd99bd0b5fa2017f442c10701f4533e93965f77))
- **visual-summary:** click propagation on filter buttons
  ([c6128b1](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/c6128b1d5298ad17f9cb8a8ee927b353dbaeca3e))
- **visual-summary:** program collections filter selection
  ([281aff6](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/281aff65841488599bcfb2755dd748012ce361ee))

### [5.1.2](https://github.com/NIAID-Data-Ecosystem/nde-portal/compare/v5.1.1...v5.1.2) (2025-11-14)

### 🐛 Bugfixes

- **search:** preserve pagination on page refresh
  ([7ced0b4](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/7ced0b48b02310f8fddf390f537189a229c205a6))

### [5.1.1](https://github.com/NIAID-Data-Ecosystem/nde-portal/compare/v5.1.0...v5.1.1) (2025-11-13)

### 🚀 Features

- **features:** add features content
  ([4d7322b](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/4d7322b7bf2550ea3ca5d7b14553b6d4bfbe1ffb))

### 🐛 Bugfixes

- correct feature list keyed searches
  ([#358](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/358))
  ([f72b915](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/f72b915d786fd839b44d41fd522ae7b1f709c224))
- **ontology-browser:** taxon term capitalization
  ([d3e2088](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/d3e2088029eca819b675dbf9eadd6496721a0d1e))

## [5.1.0](https://github.com/NIAID-Data-Ecosystem/nde-portal/compare/v5.0.0...v5.1.0) (2025-10-16)

### 🚀 Features

- add handling for rate limit
  ([64072b8](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/64072b8bf93c45b91b51d7b8c333f3e7a4f47b9f))
- add ontology browser page
  ([3799480](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/3799480aeebac45518e754b4a1d23e8831c8be39))
- add ontology browser page
  ([8ba6467](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/8ba6467ea15f63e2c4a139a544ca0f328c1a813c))
- **diseases:** Add GA tracking
  ([#345](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/345))
  ([24d7307](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/24d730765df7ec86b24eda47fb46683cf93b98fb))
- improve loading in ontological browser
  ([#351](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/351))
  ([4e22293](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/4e2229351379227047c60b4c56af0c9927e438ba))
- **ontology-browser:** add nde flag to biothings search
  ([973a05b](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/973a05bce55a5b1ee56f85e32befabc19b7a5cef))
- **search:** add ontology browser linkout
  ([24cd3bb](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/24cd3bb9c08e6a3c0dfe5d36410e4347a9b4a331))

### 🐛 Bugfixes

- **ontology-browser:** add rate limit on portal counts
  ([c208ec0](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/c208ec05993464e80f9a90df6c42043e7829ef8b))
- **ontology-browser:** fix typo
  ([a892483](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/a8924830477fce9d09d446447b6091581174518f))
- remove temporalInterval property from temporalCoverage
  ([#353](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/353))
  ([317cb1d](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/317cb1d7cfddc47f7458636a439c5831314bc45f))
- **search:** ensure tab selection works with type filters
  ([935ca48](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/935ca488e8550494eabd14898b5b4a25364b19c7))

## [5.0.0](https://github.com/NIAID-Data-Ecosystem/nde-portal/compare/v4.2.0...v5.0.0) (2025-08-01)

### 🚀 Features

- add features index
  ([#338](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/338))
  ([1140a5d](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/1140a5d699f85e1cd2c5c81f65a54f790d2d2bb6))
- add search page re-design
  ([#335](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/335))
  ([482046e](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/482046ec18f6393146af47cc11073f6fdc05145d))
- add search results redesign pagination
  ([#315](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/315))
  ([6a3f8b7](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/6a3f8b7f9c4aa96e6582b7b64853b4d055febf4c))
- add video support to strapi content
  ([#317](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/317))
  ([e8dc58c](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/e8dc58cfc699c8d0c1e8ba4e4a7be0ceee93178c))
- **analytics:** add metadata download event trigger
  ([d52e77b](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/d52e77b6ef34d5596df860d67e85fddf7808e648))
- disease content type
  ([#330](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/330))
  ([506f166](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/506f166af2f9926cd7bf188137d6d61f9e38d915))
- enable disease pages in nav bar for production
  ([63010fe](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/63010fe85d6dc2ce01166450b08dcfd0c681f344))
- make tabs visually distinguishable
  ([#334](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/334))
  ([a72da07](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/a72da07c1248353191fcd59e87d2c3266db6c98a))
- **mdx:** add video controls support
  ([1df65b9](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/1df65b95173388116a6c9ff50e6287fd91d998f3))
- ontology browser fixes
  ([#331](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/331))
  ([12f133b](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/12f133b9c0d2990c8cd56a41a67da3918c5f602b))
- **ontology-browser:** add ontology browser tree
  ([#327](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/327))
  ([18728e3](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/18728e3af6aacae463219386472776fe867d2111))
- **search:** add tab improvements
  ([758aac4](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/758aac4c2d6b35809ff5fd46de394277030d2851))
- **search:** add type tabs
  [#291](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/291)
  ([#314](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/314))
  ([c83b39f](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/c83b39f905ad7b3412b4ad03b7daaa598bbec30f))
- update mdx components styles
  ([#324](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/324))
  ([ffad462](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/ffad462955471adcdc08c3937c48b5ad8ab758e7))

### 🐛 Bugfixes

- **features:** abstract length typo
  ([ac48b02](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/ac48b021ce6078a683119a3566bb99ad87ac04f8))
- nav keyboard accessibility
  ([1638d1d](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/1638d1d0ff15a65c99743fa158408a89b813a58d))
- **ontology-browser:** add wildcard to search input
  ([f76f7e6](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/f76f7e65e127c0a440d45d0831a5efd5fb6370d8))
- search bar type filters
  ([a07e2c9](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/a07e2c9e8c3c3eb2332a2e2a87a28ab86640bafa))
- search results page issues
  ([#337](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/337))
  ([3e6e139](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/3e6e139a095b3e4bfa3ee8314855fc548ae2b0aa))
- **search:** handle includedInDataCatalog.archivedAt array + remove
  includedInDataCatalog.dataset
  ([07c73d5](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/07c73d5ec0b63c0f8354e7da26b7e515d213e547))
- **search:** hydration error
  ([692a314](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/692a3146db324420038e6fc6a9d7a7b66066a6a0))
- **search:** types
  ([e89074e](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/e89074ef769c84c3ac8517f74d6b0f9e8ca6a58d))
- standardize tag label
  ([4f142b3](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/4f142b3423a46b45bda1c8019b0a793efb437626))
- video playback on mobile
  ([f4b153d](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/f4b153d4e58fc3f4e59b3701e516db5af703ef65))

## [4.2.0](https://github.com/NIAID-Data-Ecosystem/nde-portal/compare/v4.1.0...v4.2.0) (2025-05-15)

### 🐛 Bugfixes

- **diseases:** copy + link fixes
  ([b85d509](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/b85d50936e4d9ea34519737145d0d3842d141123))

### 🚀 Features

- **programs:** add program collections index page
  [#284](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/284)
  ([#307](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/307))
  ([866479f](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/866479fff8905342e7b2373a40058cea163c7030))
- **main:** add landing page updates
  [#287](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/287)
  ([6231376](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/6231376dfa990f658eb88c3107263b45764e6695))
- **diseases:** add donut chart
  ([288d397](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/288d39712648d91c56dce3ce72fba8148a59f111))
- **diseases:** add legend and links to donut chart
  ([f8d4286](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/f8d4286fedc2fad26bf7bf336a56150b086e3493))
- **diseases:** add disease page
  ([cf3051f](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/cf3051faf9c94d5fe031280ed0b34785ac5ca3ad))
- **diseases:** add chart accessility + tests
  ([e9743e0](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/e9743e0af05b50ead36fa72cdb5e10c77b68c526))
- **diseases:** add contact section
  ([c5e9dbd](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/c5e9dbdff373fb3107ddf7357f7f5b554a57849d))
- **diseases:** add index page
  ([1c0c239](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/1c0c23919f698d0cfa14c682fe99cbd8a7efe03b))
- **diseases:** add keyboard accessbility
  ([cb21fe4](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/cb21fe4db8fb0af1d802be571ef88ce1cec9be95))
- **diseases:** add links to programs+disease pages
  ([0a6681a](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/0a6681a540591da4018c41cb46cadfe4b39de4b9))
- **diseases:** add programs + diseases links to nav bar
  ([378835a](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/378835aff1a3fae20bf5e7ff07052be93d32d507))
- **diseases:** sources bar chart
  ([12c559c](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/12c559cc4a52053689523c44e99159d92cff7f3d))
- **diseases:** update diseases index anchor tags
  ([5f820ed](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/5f820ed37bf90f79ab5acde457938bc05ed590d4))

## [4.1.0](https://github.com/NIAID-Data-Ecosystem/nde-portal/compare/v4.0.0...v4.1.0) (2025-04-17)

### 🐛 Bugfixes

- add missing base mdx elements
  ([0502fd6](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/0502fd6341d533b9b9fb255b6c8a7522f874e7c8))
- add missing onClick to search knowledge center button
  ([76e913d](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/76e913d464d387a12468215cc3307e83f168fbc8))
- add redirect from completeness to compatibility page
  NIAID-Data-Ecosystem/niaid-feedback[#176](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/176)
  ([bea9f01](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/bea9f01898eff5378f004437d22eb944ec362132))
- add variable measured name to advanced search
  ([f22b78b](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/f22b78b869e92424caa70e6567a3c5a8be8d69fb))
- advanced search issue
  [#254](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/254)
  ([509e108](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/509e1083a3d85a027cc66cef8e02755eb0c0f298))
- change placeholder in search bar for all types
  [#270](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/270)
  ([0edd952](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/0edd9521646f6503f7acf5865d7386f507c1e215))
- change wording from completeness to compatibility badge
  NIAID-Data-Ecosystem/niaid-feedback[#176](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/176)
  ([77211ae](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/77211ae42c8750ceaf83d92a565e3aa3a6376a75))
- description formatting for Markdown rendering
  ([c8eda56](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/c8eda56e6823f16cf7f858cea335f0448713273b))
- display full type menu and suggest a source link
  ([bd5b795](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/bd5b79513f78b7197e86c6033447d693da1ec915))
- **docs:** markdown spacing
  ([faa8063](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/faa80638329ad6b180aeb6cdd2cf07e71d3fa7ca))
- empty results layout
  ([31fa7bf](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/31fa7bf81cacdae255abc24a7d035b284914b433))
- handle case with no source info
  ([6711a73](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/6711a7374161426a1b38470d8a0a634a42dc5c7b))
- handle empty topic name
  ([7d37a7c](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/7d37a7cd6263eb1a4db0b8000d21a0f1a092602d))
- handle funding items with empty or null objects
  ([1fb42a0](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/1fb42a04223dc53086e7a0337d9a98dfc8d293e0))
- handling of multiple encoding formats
  ([86cfbee](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/86cfbee180d6458bd6d4f1f046c9425af8f88ee1))
- **home:** repository links in table
  ([f4f43df](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/f4f43df21ea372c075ca71dd544fe627d3007194))
- **home:** resource table broken search bar
  ([213209c](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/213209c871cf015fc63c68433daa53a4bd27b434))
- **home:** update resource table tests
  ([2714294](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/27142947a52dde75735cf4936fcec0cf3ea4bc48))
- landing page banner z-index
  ([b8f1f79](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/b8f1f794907f8cd6b4033ca22fe929e3bd72fd4a))
- landing page banner z-index
  ([49ffce0](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/49ffce0b418e3283a28dc06433bf70ac4fdba593))
- landing page with collections data
  ([2c7e8f5](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/2c7e8f52782dd458c732fd076ee32308f9f82dad))
- missing date created for veupath collections
  ([f18fc32](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/f18fc32d9185dc487b51e9a41989f342dd82367f))
- missing isAccessibleForFree and usage info
  ([5c1e025](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/5c1e025245ad1b0b414cff83c583a7b2bd41b69c))
- noOfLines for tags
  ([1eed465](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/1eed4656df53f9ceee1c57896b8d865758d9b475))
- remove multi-term querying for program collections
  ([5f59cb4](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/5f59cb421e7dce7e16aa5209cb65585721740a62))
- search bar dropdown typo
  ([5c25257](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/5c25257fe67f452078abf4d577a54996591ed8e3))
- **search:** search bar history list
  ([a793a86](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/a793a863f229a0bf410c4919aa3b68474b5d2766))
- **search:** show filters for added sources
  ([3ca39eb](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/3ca39ebd7dfaf86273bd8c75974712ba926bacb5))
- typo
  ([89ea0f3](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/89ea0f3e31dbd0783c3731367e0493c5ea970cbe))
- typo
  ([6b2bc6b](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/6b2bc6b8724869c797a0bbc242abf57b2c96451d))
- unnecessary metadata badge pie prop
  ([bdc2107](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/bdc2107456da10dcfa8fab5133eb79b7bb208b64))
- variable measured mapping change
  ([f120c33](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/f120c33a3ece3aedaf640e6d5487f0488189c188))
- variable measured search button
  ([986b295](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/986b2954c66fe6a2d84fb799f1aa7b0f4866cf34))

### 🚀 Features

- add additional advanced search fields
  [#259](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/259)
  ([c8c738c](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/c8c738c4ad329f71a4e81879cf3f818d383680be))
- add computational tool metadata compatibility fields
  ([6ad5597](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/6ad5597b50d0a5b3921fe23367ab00ff13f58d6c))
- add disambiguatingDescription to advanced search
  ([ac62e54](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/ac62e54c52a302888437871fd89e26c9e998aa3c))
- add disclaimer and about pages
  NIAID-Data-Ecosystem/niaid-feedback[#155](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/155)
  ([38ca92b](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/38ca92b846cdd88756955ed19b7b2a1dca1a52e2))
- add funding ror id support
  ([8205dc3](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/8205dc3564886acaf0f519e406f8d0ebd3b9de56))
- add funneling user queries based on type to search
  [#242](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/242)
  ([8ba0cc5](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/8ba0cc54dd45a5fe98d8b05a40be26fa58c37b58))
- add improved querying
  ([9c6e9aa](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/9c6e9aaa99bd451353d782b33952755b81c0f606))
- add resourceCatalog logo and link to right panel
  ([#283](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/283))
  ([48e99d9](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/48e99d974ab0e06c2cd4eed205cb1fb8d9397496))
- add search bar to 404 page
  ([5ac5d3b](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/5ac5d3b361b75f410bbf9cf02bd8ba92a23a3158))
- add search bar to all pages
  ([c9892e3](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/c9892e305c7a5ede53b823523111faa44b587d53))
- add sourceOrganization to filters + resource page
  NIAID-Data-Ecosystem/niaid-feedback[#136](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/136)
  ([3a92704](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/3a927041627fbba8b12dfb3cb47b562bb1816c82))
- add topic category name to advanced search
  ([aa22939](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/aa22939b398b9e1905bd8a0c1ebcf97ca3a5cccb))
- change view dataset button
  [#234](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/234)
  ([fa70cbe](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/fa70cbedce9ed257499f226f737a0cdbca33fc9d))
- color scheme update
  ([#297](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/297))
  ([a221035](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/a221035ec7bbe63cdbacaebfc0b60f33d2e80122))
- display resource catalogs on landing page
  [#229](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/229)
  ([aea27d0](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/aea27d0c15638e17810b838419500ad00f87cca2))
- **home:** add computational tool type
  ([e48e3b2](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/e48e3b22277a452fd09ac46b202f39ffdf782fff))
- **home:** handle sources with multiple types
  ([4e98a31](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/4e98a31f6e9bcc7e95d8e27d361694470126d3ec))
- re-design ResourceCatalog resource page view
  ([#299](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/299))
  ([b3a4b65](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/b3a4b652600320441b8ea6d3fbc8b75687f7b2f9)),
  closes [#290](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/290)
  [#290](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/290)
  [#290](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/290)
  [#290](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/290)
- remove knowledge center link from resources menu
  ([#289](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/289))
  ([686656f](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/686656f670cbbf049c26521f78684f93c2cd45e2))
- reorder csv colums
  ([#273](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/273))
  ([4dabf6c](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/4dabf6c718eca24a63d2aa9d9b11b8fc3392ea6f))
- **resources:** add measurementTechnique properties
  ([a4ddb28](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/a4ddb281338bf93d9543f4063c06c2cb6ee1ebf8))
- scrollable list of topic categories
  ([#276](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/276))
  ([957f162](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/957f162154090380330bd9891457e53d29e2b8a8))
- **search:** add computational tool search result card
  ([6204ae6](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/6204ae66346fc3e0408e97c72dc3d57c67d46bc2))
- **sources:** add compatibility badge to cards
  issue[#227](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/227)
  ([93f39a6](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/93f39a6fd13e25c8e03df6e30c64e7c835f74cd1))
- standardize resource ids
  [#235](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/235)
  ([2126101](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/2126101bfaf562d5356990dda1dbf71f8e5a4058))
- update metadata compatibility badge
  ([#304](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/304))
  ([0471e07](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/0471e07276e6446dc3411dbb658783b1a9b46f7f))
- updating resource ID in the URL
  [#235](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/235)
  ([9f26484](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/9f26484fe22ebb3ee7fc8504c6fc39edcb41da9c))
- use raw facet fields to normalize casing on filter checkboxes
  ([0b75fdf](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/0b75fdf6b6da21251aeb3e2db6a6329bff5f69e7))

## [4.0.0](https://github.com/NIAID-Data-Ecosystem/nde-portal/compare/v2.0.0...v4.0.0) (2024-12-12)

### 🐛 Bugfixes

- add missing base mdx elements
  ([a2d9dae](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/a2d9daea935ef5325c1686fa503836efbd969cc3))
- add subtotals to metadata completeness badge tooltip issue
  [#219](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/219)
  ([3b0978c](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/3b0978c33567e2db2a1d7829299ae55e6668b93b))
- advanced search issue
  [#254](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/254)
  ([49e1ad4](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/49e1ad4001107e20573032c023af95f8b71474c4))
- basedOn table type + update metadata descriptions
  ([756b85b](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/756b85b52cc5378a1c488020877b3b5141b8295b))
- dde logos
  ([685644f](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/685644f8b170826af099311db333a277019f98e7))
- **docs:** fetch draft data in dev+staging
  ([25c28b4](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/25c28b4c4399c21bd42a4af83922d5c4c8ccc225))
- **docs:** markdown spacing
  ([fb83daa](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/fb83daaac0c66bdd4271bc92c0fd1112b7249fb3))
- handle case with no source info
  ([0c1a674](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/0c1a674ebad115dabd0d6ebc200cd13a4cc3a6f2))
- handle empty topic name
  ([343451f](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/343451f70487bb6024443ee629815e1274dfa2cc))
- handle funding items with empty or null objects
  ([5494034](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/549403407f7fb135b5a84d940c68473cf71de354))
- handle temporal coverage undefined properties
  ([537a96f](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/537a96f6baed052f8a307359ead2b8e6eade28be))
- **home:** repository links in table
  ([52e72fc](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/52e72fccda5da90da8a8c73c8bef9de0f60b2d04))
- **home:** resource table broken search bar
  ([86d809a](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/86d809a4d24838da0da278f649322c53297a92df))
- **home:** update resource table tests
  ([fb2b6fa](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/fb2b6fa0a1b94b14602ce69776743a47c54db884))
- jest tests
  ([dbb6a5c](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/dbb6a5c17342c2c9f3caeb0f47b448538424d155))
- landing page with collections data
  ([42a51c6](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/42a51c6ba78145c1be600c3fa4fdd76e032a1139))
- missing date created for veupath collections
  ([4134ecd](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/4134ecd0dcd0ea0d657d7f692bf2caf75efa3533))
- missing import
  ([25f2b0e](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/25f2b0edf6e831e8e997c301c7b51f8d48e76efd))
- missing prop
  ([a16a625](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/a16a625ad853879c733f9904b8cfecd43fb2e3d1))
- noOfLines for tags
  ([a7893f2](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/a7893f2f6c8377ede8b01d0e5cea181136ee712c))
- query string handling
  ([a549204](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/a5492044230d25dbf660c7be5ede6d00d871cd6f))
- remove Other option for sources
  ([5bda3d2](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/5bda3d25e778bd6f2dc22f63b00d8da2bbfa2141))
- **resources:** show spatiotemporal disabled when empty
  ([6b4c24e](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/6b4c24e7e680b9c1f2c0b16643aaecb890ac9968))
- **resources:** use \_id for download metadata
  ([ad66f93](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/ad66f932efe5c81532d9b9c60af999c435f75f1b))
- **search:** adate
  ([f6e9a3f](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/f6e9a3f293d2eed5079838555771f5d7fa19cba9))
- **search:** search bad limit banner + empty state
  ([adec579](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/adec57987a746d8cc80a0bbe3eeee60457dfdd07))
- **search:** filters updr history list
  ([610f97b](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/610f97bfbb477360c6c3872007eafbb4b87e960e))
- **search:** show filters for added sources
  ([0d64141](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/0d64141e1ec9c50f1bc338391cd1f06cbf50d851))
- small a11y fixes
  ([7addca7](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/7addca7fcc9e4d38fd08eb559b49aef9514184af))
- small ui fixes
  ([21a68cd](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/21a68cd313263b270b9d601f18ed6b1ae4ceac1a))
- typo
  ([2e3d874](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/2e3d874f0595e743e3b9dd07af249e34350eb812))
- unnecessary metadata badge pie prop
  ([7c8b116](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/7c8b1163f9e6c86f54eb24f4361c21e9b5a6dbc1))
- variable measured mapping change
  ([2498310](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/249831086747ee9ee9dee42bea0d33289d8f212e))
- variable measured search button
  ([3577a7f](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/3577a7f93598d295146f68fc3dca139804a31774))

### 🚀 Features

- add additional advanced search fields
  [#259](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/259)
  ([8f81767](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/8f81767cec4e7154da1869b20095646ba1dde159))
- add card customized theme
  ([c46996b](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/c46996b41bd4eae4fa4a1e48a38684d53cad3ad9))
- add disclaimer and about pages
  NIAID-Data-Ecosystem/niaid-feedback[#155](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/155)
  ([8d93775](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/8d93775c77c358d03b7163ade464983a818c5784))
- add featured pages
  ([808006f](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/808006ff00e3fd00221ee98e5fd67958bb2c9b22))
- add featured pages components
  ([f140f47](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/f140f47e711390fcd869137e9888bb70e4faad8e))
- add funding ror id support
  ([70300e1](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/70300e1c183756b8141fb6f1a7d335df7bf78f24))
- add funneling user queries based on type to search
  [#242](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/242)
  ([9e0f827](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/9e0f827ff5e7f5f859601b4dd055e3945fe2c6bf))
- add improved querying
  ([5edb606](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/5edb6068e0fea7f4dc39aac139923c3182b1785d))
- add notice banners
  [#233](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/233)
  ([5d76f2e](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/5d76f2ed88ad63ea6866eb57cd8bfa1b13863fb5))
- add repo-level compatibility badges
  [#227](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/227)
  ([4676c21](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/4676c21cbd04b23f65d1d130fc3e0081be5a135c))
- add resource catalogs table to home page
  ([f759a9f](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/f759a9fc50d8049d5b67284cbf107220f1e7c2f7))
- add search bar to 404 page
  ([b29ab81](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/b29ab817db9953e6057816f78b0cee81934ef4d2))
- add sourceOrganization to filters + resource page
  NIAID-Data-Ecosystem/niaid-feedback[#136](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/136)
  ([44990e8](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/44990e87b235afb84f4801826a4f37fb3cb7feef))
- **advanced-search:** add advanced search fields
  ([796892f](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/796892f42553988e9c788bf22fff64604780bb00))
- apply metadata score to search results
  ([d65c76a](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/d65c76a9973752af719ece4f130fa118d265cb52))
- apply OCGR
  NIAID-Data-Ecosystem/niaid-feedback[#129](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/129)
  NIAID-Data-Ecosystem/niaid-feedback[#130](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/130)
  ([2ffed7e](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/2ffed7ecdcd6007aeb43901959e9f0f6cf1bbf3a))
- change view dataset button
  [#234](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/234)
  ([0ec0e86](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/0ec0e8671502445f2a426814eb4fc48c620f74d2))
- computational tool resource page
  ([#269](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/269))
  ([dc6e3e5](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/dc6e3e57f840b74c975a6d265db10aa8c7015978))
- display resource catalogs on landing page
  [#229](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/229)
  ([d3e2b18](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/d3e2b189ca5d76f4da44c06dc769a64846648ac0))
- handle resource catalog properties
  ([9817303](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/9817303ef89fbc31bd13d574cf9798f85c85ef93))
- **home:** add computational tool type
  ([d19f0ff](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/d19f0ff7ec43f95060cd2926e1ea9c113b2f3ef2))
- **home:** add events to news carousel
  ([c9f2817](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/c9f28171948d3048efd7232db8a9c24ee26ff66f))
- **home:** handle sources with multiple types
  ([2eac1c3](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/2eac1c3012f40c9df83e6f62fd6c577dc59f379b))
- remove collectionType from display
  [#239](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/239)
  ([267afbe](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/267afbe881a8424e2ea5c0a6e5f10e1c931270df))
- reorder csv colums
  ([#273](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/273))
  ([cb70cb4](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/cb70cb4edb73c5c5c753582606026bb3a7cc0762))
- replace nde-ui package with chakra-ui
  ([006a005](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/006a005fcc6c8283bb92645d9b861652e87fb652))
- **resources:** add measurementTechnique properties
  ([6bf71c1](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/6bf71c1e2c29e76dfc4328ad83452615955d4d52))
- **search:** add computational tool search result card
  ([7a856ae](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/7a856aeec34c02563d0e35f325774ffd1537cc7d))
- standardize resource ids
  [#235](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/235)
  ([22110b4](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/22110b471dfc91b409ba951b7a1903098ba8747d))
- use raw facet fields to normalize casing on filter checkboxes
  ([9c77dc1](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/9c77dc1c60cdb8151c81f68c664c60af9791a39e))
- use react-icons/fa6
  ([a25a64d](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/a25a64d4f63c77921257abf49c6240b1344ceb90))

## [3.0.0](https://github.com/NIAID-Data-Ecosystem/nde-portal/compare/v2.0.0...v3.0.0) (2024-10-04)

### 🐛 Bugfixes

- add missing base mdx elements
  ([a2d9dae](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/a2d9daea935ef5325c1686fa503836efbd969cc3))
- add subtotals to metadata completeness badge tooltip issue
  [#219](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/219)
  ([7e6a608](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/7e6a608b1e9b23eb109e81c3aba16a975e7a5be8))
- advanced search issue
  [#254](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/254)
  ([49e1ad4](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/49e1ad4001107e20573032c023af95f8b71474c4))
- basedOn table type + update metadata descriptions
  ([756b85b](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/756b85b52cc5378a1c488020877b3b5141b8295b))
- dde logos
  ([8f306ad](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/8f306ad29e4306130072edd99c059a70740f8427))
- **docs:** fetch draft data in dev+staging
  ([8553be2](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/8553be2d79c895c7f7ea40ad8e5adb8d65f24fe7))
- **docs:** markdown spacing
  ([fb83daa](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/fb83daaac0c66bdd4271bc92c0fd1112b7249fb3))
- handle case with no source info
  ([0c1a674](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/0c1a674ebad115dabd0d6ebc200cd13a4cc3a6f2))
- handle temporal coverage undefined properties
  ([537a96f](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/537a96f6baed052f8a307359ead2b8e6eade28be))
- **home:** repository links in table
  ([52e72fc](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/52e72fccda5da90da8a8c73c8bef9de0f60b2d04))
- jest tests
  ([dbb6a5c](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/dbb6a5c17342c2c9f3caeb0f47b448538424d155))
- landing page with collections data
  ([42a51c6](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/42a51c6ba78145c1be600c3fa4fdd76e032a1139))
- missing date created for veupath collections
  ([4134ecd](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/4134ecd0dcd0ea0d657d7f692bf2caf75efa3533))
- missing import
  ([25f2b0e](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/25f2b0edf6e831e8e997c301c7b51f8d48e76efd))
- missing prop
  ([a16a625](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/a16a625ad853879c733f9904b8cfecd43fb2e3d1))
- noOfLines for tags
  ([a7893f2](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/a7893f2f6c8377ede8b01d0e5cea181136ee712c))
- query string handling
  ([477666d](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/477666df431169bd54ba8b538032c63f00416827))
- remove Other option for sources
  ([5bda3d2](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/5bda3d25e778bd6f2dc22f63b00d8da2bbfa2141))
- **resources:** show spatiotemporal disabled when empty
  ([6b4c24e](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/6b4c24e7e680b9c1f2c0b16643aaecb890ac9968))
- **resources:** use \_id for download metadata
  ([ad66f93](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/ad66f932efe5c81532d9b9c60af999c435f75f1b))
- **search:** add limit banner + empty state
  ([adec579](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/adec57987a746d8cc80a0bbe3eeee60457dfdd07))
- **search:** filters update
  ([f6e9a3f](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/f6e9a3f293d2eed5079838555771f5d7fa19cba9))
- **search:** show filters for added sources
  ([0d64141](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/0d64141e1ec9c50f1bc338391cd1f06cbf50d851))
- small a11y fixes
  ([7addca7](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/7addca7fcc9e4d38fd08eb559b49aef9514184af))
- small ui fixes
  ([21a68cd](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/21a68cd313263b270b9d601f18ed6b1ae4ceac1a))
- typo
  ([2e3d874](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/2e3d874f0595e743e3b9dd07af249e34350eb812))
- unnecessary metadata badge pie prop
  ([7c8b116](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/7c8b1163f9e6c86f54eb24f4361c21e9b5a6dbc1))
- variable measured mapping change
  ([2498310](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/249831086747ee9ee9dee42bea0d33289d8f212e))
- variable measured search button
  ([3577a7f](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/3577a7f93598d295146f68fc3dca139804a31774))

### 🚀 Features

- add additional advanced search fields
  [#259](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/259)
  ([8f81767](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/8f81767cec4e7154da1869b20095646ba1dde159))
- add card customized theme
  ([c46996b](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/c46996b41bd4eae4fa4a1e48a38684d53cad3ad9))
- add disclaimer and about pages
  NIAID-Data-Ecosystem/niaid-feedback[#155](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/155)
  ([8d93775](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/8d93775c77c358d03b7163ade464983a818c5784))
- add featured pages
  ([808006f](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/808006ff00e3fd00221ee98e5fd67958bb2c9b22))
- add featured pages components
  ([f140f47](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/f140f47e711390fcd869137e9888bb70e4faad8e))
- add funding ror id support
  ([70300e1](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/70300e1c183756b8141fb6f1a7d335df7bf78f24))
- add improved querying
  ([5edb606](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/5edb6068e0fea7f4dc39aac139923c3182b1785d))
- add notice banners
  [#233](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/233)
  ([5d76f2e](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/5d76f2ed88ad63ea6866eb57cd8bfa1b13863fb5))
- add repo-level compatibility badges
  [#227](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/227)
  ([4676c21](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/4676c21cbd04b23f65d1d130fc3e0081be5a135c))
- add resource catalogs table to home page
  ([f759a9f](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/f759a9fc50d8049d5b67284cbf107220f1e7c2f7))
- add sourceOrganization to filters + resource page
  NIAID-Data-Ecosystem/niaid-feedback[#136](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/136)
  ([44990e8](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/44990e87b235afb84f4801826a4f37fb3cb7feef))
- **advanced-search:** add advanced search fields
  ([796892f](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/796892f42553988e9c788bf22fff64604780bb00))
- apply OCGR
  NIAID-Data-Ecosystem/niaid-feedback[#129](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/129)
  NIAID-Data-Ecosystem/niaid-feedback[#130](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/130)
  ([2ffed7e](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/2ffed7ecdcd6007aeb43901959e9f0f6cf1bbf3a))
- change view dataset button
  [#234](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/234)
  ([0ec0e86](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/0ec0e8671502445f2a426814eb4fc48c620f74d2))
- display resource catalogs on landing page
  [#229](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/229)
  ([d3e2b18](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/d3e2b189ca5d76f4da44c06dc769a64846648ac0))
- handle resource catalog properties
  ([6444a74](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/6444a746766c61245663c800fd35810195aa2435))
- **home:** add events to news carousel
  ([c9f2817](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/c9f28171948d3048efd7232db8a9c24ee26ff66f))
- remove collectionType from display
  [#239](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/239)
  ([267afbe](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/267afbe881a8424e2ea5c0a6e5f10e1c931270df))
- replace nde-ui package with chakra-ui
  ([006a005](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/006a005fcc6c8283bb92645d9b861652e87fb652))
- standardize resource ids
  [#235](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/235)
  ([22110b4](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/22110b471dfc91b409ba951b7a1903098ba8747d))
- use react-icons/fa6
  ([a25a64d](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/a25a64d4f63c77921257abf49c6240b1344ceb90))

### [5.1.1](https://github.com/NIAID-Data-Ecosystem/nde-portal/compare/v5.1.0...v5.1.1) (2025-11-13)

### 🚀 Features

- **features:** add features content
  ([4d7322b](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/4d7322b7bf2550ea3ca5d7b14553b6d4bfbe1ffb))

### 🐛 Bugfixes

- correct feature list keyed searches
  ([#358](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/358))
  ([f72b915](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/f72b915d786fd839b44d41fd522ae7b1f709c224))
- **ontology-browser:** taxon term capitalization
  ([d3e2088](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/d3e2088029eca819b675dbf9eadd6496721a0d1e))

## [5.1.0](https://github.com/NIAID-Data-Ecosystem/nde-portal/compare/v5.0.0...v5.1.0) (2025-10-16)

### 🚀 Features

- add handling for rate limit
  ([64072b8](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/64072b8bf93c45b91b51d7b8c333f3e7a4f47b9f))
- add ontology browser page
  ([3799480](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/3799480aeebac45518e754b4a1d23e8831c8be39))
- add ontology browser page
  ([8ba6467](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/8ba6467ea15f63e2c4a139a544ca0f328c1a813c))
- **diseases:** Add GA tracking
  ([#345](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/345))
  ([24d7307](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/24d730765df7ec86b24eda47fb46683cf93b98fb))
- improve loading in ontological browser
  ([#351](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/351))
  ([4e22293](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/4e2229351379227047c60b4c56af0c9927e438ba))
- **ontology-browser:** add nde flag to biothings search
  ([973a05b](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/973a05bce55a5b1ee56f85e32befabc19b7a5cef))
- **search:** add ontology browser linkout
  ([24cd3bb](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/24cd3bb9c08e6a3c0dfe5d36410e4347a9b4a331))

### 🐛 Bugfixes

- **ontology-browser:** add rate limit on portal counts
  ([c208ec0](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/c208ec05993464e80f9a90df6c42043e7829ef8b))
- **ontology-browser:** fix typo
  ([a892483](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/a8924830477fce9d09d446447b6091581174518f))
- remove temporalInterval property from temporalCoverage
  ([#353](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/353))
  ([317cb1d](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/317cb1d7cfddc47f7458636a439c5831314bc45f))
- **search:** ensure tab selection works with type filters
  ([935ca48](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/935ca488e8550494eabd14898b5b4a25364b19c7))

## [5.0.0](https://github.com/NIAID-Data-Ecosystem/nde-portal/compare/v4.2.0...v5.0.0) (2025-08-01)

### 🚀 Features

- add features index
  ([#338](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/338))
  ([1140a5d](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/1140a5d699f85e1cd2c5c81f65a54f790d2d2bb6))
- add search page re-design
  ([#335](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/335))
  ([482046e](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/482046ec18f6393146af47cc11073f6fdc05145d))
- add search results redesign pagination
  ([#315](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/315))
  ([6a3f8b7](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/6a3f8b7f9c4aa96e6582b7b64853b4d055febf4c))
- add video support to strapi content
  ([#317](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/317))
  ([e8dc58c](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/e8dc58cfc699c8d0c1e8ba4e4a7be0ceee93178c))
- **analytics:** add metadata download event trigger
  ([d52e77b](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/d52e77b6ef34d5596df860d67e85fddf7808e648))
- disease content type
  ([#330](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/330))
  ([506f166](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/506f166af2f9926cd7bf188137d6d61f9e38d915))
- enable disease pages in nav bar for production
  ([63010fe](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/63010fe85d6dc2ce01166450b08dcfd0c681f344))
- make tabs visually distinguishable
  ([#334](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/334))
  ([a72da07](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/a72da07c1248353191fcd59e87d2c3266db6c98a))
- **mdx:** add video controls support
  ([1df65b9](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/1df65b95173388116a6c9ff50e6287fd91d998f3))
- ontology browser fixes
  ([#331](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/331))
  ([12f133b](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/12f133b9c0d2990c8cd56a41a67da3918c5f602b))
- **ontology-browser:** add ontology browser tree
  ([#327](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/327))
  ([18728e3](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/18728e3af6aacae463219386472776fe867d2111))
- **search:** add tab improvements
  ([758aac4](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/758aac4c2d6b35809ff5fd46de394277030d2851))
- **search:** add type tabs
  [#291](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/291)
  ([#314](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/314))
  ([c83b39f](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/c83b39f905ad7b3412b4ad03b7daaa598bbec30f))
- update mdx components styles
  ([#324](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/324))
  ([ffad462](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/ffad462955471adcdc08c3937c48b5ad8ab758e7))

### 🐛 Bugfixes

- **features:** abstract length typo
  ([ac48b02](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/ac48b021ce6078a683119a3566bb99ad87ac04f8))
- nav keyboard accessibility
  ([1638d1d](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/1638d1d0ff15a65c99743fa158408a89b813a58d))
- **ontology-browser:** add wildcard to search input
  ([f76f7e6](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/f76f7e65e127c0a440d45d0831a5efd5fb6370d8))
- search bar type filters
  ([a07e2c9](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/a07e2c9e8c3c3eb2332a2e2a87a28ab86640bafa))
- search results page issues
  ([#337](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/337))
  ([3e6e139](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/3e6e139a095b3e4bfa3ee8314855fc548ae2b0aa))
- **search:** handle includedInDataCatalog.archivedAt array + remove
  includedInDataCatalog.dataset
  ([07c73d5](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/07c73d5ec0b63c0f8354e7da26b7e515d213e547))
- **search:** hydration error
  ([692a314](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/692a3146db324420038e6fc6a9d7a7b66066a6a0))
- **search:** types
  ([e89074e](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/e89074ef769c84c3ac8517f74d6b0f9e8ca6a58d))
- standardize tag label
  ([4f142b3](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/4f142b3423a46b45bda1c8019b0a793efb437626))
- video playback on mobile
  ([f4b153d](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/f4b153d4e58fc3f4e59b3701e516db5af703ef65))

## [4.2.0](https://github.com/NIAID-Data-Ecosystem/nde-portal/compare/v4.1.0...v4.2.0) (2025-05-15)

### 🐛 Bugfixes

- **diseases:** copy + link fixes
  ([b85d509](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/b85d50936e4d9ea34519737145d0d3842d141123))

### 🚀 Features

- **programs:** add program collections index page
  [#284](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/284)
  ([#307](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/307))
  ([866479f](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/866479fff8905342e7b2373a40058cea163c7030))
- **main:** add landing page updates
  [#287](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/287)
  ([6231376](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/6231376dfa990f658eb88c3107263b45764e6695))
- **diseases:** add donut chart
  ([288d397](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/288d39712648d91c56dce3ce72fba8148a59f111))
- **diseases:** add legend and links to donut chart
  ([f8d4286](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/f8d4286fedc2fad26bf7bf336a56150b086e3493))
- **diseases:** add disease page
  ([cf3051f](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/cf3051faf9c94d5fe031280ed0b34785ac5ca3ad))
- **diseases:** add chart accessility + tests
  ([e9743e0](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/e9743e0af05b50ead36fa72cdb5e10c77b68c526))
- **diseases:** add contact section
  ([c5e9dbd](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/c5e9dbdff373fb3107ddf7357f7f5b554a57849d))
- **diseases:** add index page
  ([1c0c239](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/1c0c23919f698d0cfa14c682fe99cbd8a7efe03b))
- **diseases:** add keyboard accessbility
  ([cb21fe4](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/cb21fe4db8fb0af1d802be571ef88ce1cec9be95))
- **diseases:** add links to programs+disease pages
  ([0a6681a](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/0a6681a540591da4018c41cb46cadfe4b39de4b9))
- **diseases:** add programs + diseases links to nav bar
  ([378835a](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/378835aff1a3fae20bf5e7ff07052be93d32d507))
- **diseases:** sources bar chart
  ([12c559c](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/12c559cc4a52053689523c44e99159d92cff7f3d))
- **diseases:** update diseases index anchor tags
  ([5f820ed](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/5f820ed37bf90f79ab5acde457938bc05ed590d4))

## [4.1.0](https://github.com/NIAID-Data-Ecosystem/nde-portal/compare/v4.0.0...v4.1.0) (2025-04-17)

### 🐛 Bugfixes

- add missing base mdx elements
  ([0502fd6](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/0502fd6341d533b9b9fb255b6c8a7522f874e7c8))
- add missing onClick to search knowledge center button
  ([76e913d](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/76e913d464d387a12468215cc3307e83f168fbc8))
- add redirect from completeness to compatibility page
  NIAID-Data-Ecosystem/niaid-feedback[#176](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/176)
  ([bea9f01](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/bea9f01898eff5378f004437d22eb944ec362132))
- add variable measured name to advanced search
  ([f22b78b](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/f22b78b869e92424caa70e6567a3c5a8be8d69fb))
- advanced search issue
  [#254](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/254)
  ([509e108](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/509e1083a3d85a027cc66cef8e02755eb0c0f298))
- change placeholder in search bar for all types
  [#270](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/270)
  ([0edd952](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/0edd9521646f6503f7acf5865d7386f507c1e215))
- change wording from completeness to compatibility badge
  NIAID-Data-Ecosystem/niaid-feedback[#176](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/176)
  ([77211ae](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/77211ae42c8750ceaf83d92a565e3aa3a6376a75))
- description formatting for Markdown rendering
  ([c8eda56](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/c8eda56e6823f16cf7f858cea335f0448713273b))
- display full type menu and suggest a source link
  ([bd5b795](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/bd5b79513f78b7197e86c6033447d693da1ec915))
- **docs:** markdown spacing
  ([faa8063](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/faa80638329ad6b180aeb6cdd2cf07e71d3fa7ca))
- empty results layout
  ([31fa7bf](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/31fa7bf81cacdae255abc24a7d035b284914b433))
- handle case with no source info
  ([6711a73](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/6711a7374161426a1b38470d8a0a634a42dc5c7b))
- handle empty topic name
  ([7d37a7c](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/7d37a7cd6263eb1a4db0b8000d21a0f1a092602d))
- handle funding items with empty or null objects
  ([1fb42a0](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/1fb42a04223dc53086e7a0337d9a98dfc8d293e0))
- handling of multiple encoding formats
  ([86cfbee](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/86cfbee180d6458bd6d4f1f046c9425af8f88ee1))
- **home:** repository links in table
  ([f4f43df](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/f4f43df21ea372c075ca71dd544fe627d3007194))
- **home:** resource table broken search bar
  ([213209c](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/213209c871cf015fc63c68433daa53a4bd27b434))
- **home:** update resource table tests
  ([2714294](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/27142947a52dde75735cf4936fcec0cf3ea4bc48))
- landing page banner z-index
  ([b8f1f79](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/b8f1f794907f8cd6b4033ca22fe929e3bd72fd4a))
- landing page banner z-index
  ([49ffce0](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/49ffce0b418e3283a28dc06433bf70ac4fdba593))
- landing page with collections data
  ([2c7e8f5](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/2c7e8f52782dd458c732fd076ee32308f9f82dad))
- missing date created for veupath collections
  ([f18fc32](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/f18fc32d9185dc487b51e9a41989f342dd82367f))
- missing isAccessibleForFree and usage info
  ([5c1e025](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/5c1e025245ad1b0b414cff83c583a7b2bd41b69c))
- noOfLines for tags
  ([1eed465](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/1eed4656df53f9ceee1c57896b8d865758d9b475))
- remove multi-term querying for program collections
  ([5f59cb4](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/5f59cb421e7dce7e16aa5209cb65585721740a62))
- search bar dropdown typo
  ([5c25257](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/5c25257fe67f452078abf4d577a54996591ed8e3))
- **search:** search bar history list
  ([a793a86](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/a793a863f229a0bf410c4919aa3b68474b5d2766))
- **search:** show filters for added sources
  ([3ca39eb](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/3ca39ebd7dfaf86273bd8c75974712ba926bacb5))
- typo
  ([89ea0f3](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/89ea0f3e31dbd0783c3731367e0493c5ea970cbe))
- typo
  ([6b2bc6b](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/6b2bc6b8724869c797a0bbc242abf57b2c96451d))
- unnecessary metadata badge pie prop
  ([bdc2107](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/bdc2107456da10dcfa8fab5133eb79b7bb208b64))
- variable measured mapping change
  ([f120c33](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/f120c33a3ece3aedaf640e6d5487f0488189c188))
- variable measured search button
  ([986b295](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/986b2954c66fe6a2d84fb799f1aa7b0f4866cf34))

### 🚀 Features

- add additional advanced search fields
  [#259](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/259)
  ([c8c738c](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/c8c738c4ad329f71a4e81879cf3f818d383680be))
- add computational tool metadata compatibility fields
  ([6ad5597](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/6ad5597b50d0a5b3921fe23367ab00ff13f58d6c))
- add disambiguatingDescription to advanced search
  ([ac62e54](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/ac62e54c52a302888437871fd89e26c9e998aa3c))
- add disclaimer and about pages
  NIAID-Data-Ecosystem/niaid-feedback[#155](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/155)
  ([38ca92b](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/38ca92b846cdd88756955ed19b7b2a1dca1a52e2))
- add funding ror id support
  ([8205dc3](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/8205dc3564886acaf0f519e406f8d0ebd3b9de56))
- add funneling user queries based on type to search
  [#242](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/242)
  ([8ba0cc5](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/8ba0cc54dd45a5fe98d8b05a40be26fa58c37b58))
- add improved querying
  ([9c6e9aa](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/9c6e9aaa99bd451353d782b33952755b81c0f606))
- add resourceCatalog logo and link to right panel
  ([#283](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/283))
  ([48e99d9](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/48e99d974ab0e06c2cd4eed205cb1fb8d9397496))
- add search bar to 404 page
  ([5ac5d3b](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/5ac5d3b361b75f410bbf9cf02bd8ba92a23a3158))
- add search bar to all pages
  ([c9892e3](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/c9892e305c7a5ede53b823523111faa44b587d53))
- add sourceOrganization to filters + resource page
  NIAID-Data-Ecosystem/niaid-feedback[#136](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/136)
  ([3a92704](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/3a927041627fbba8b12dfb3cb47b562bb1816c82))
- add topic category name to advanced search
  ([aa22939](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/aa22939b398b9e1905bd8a0c1ebcf97ca3a5cccb))
- change view dataset button
  [#234](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/234)
  ([fa70cbe](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/fa70cbedce9ed257499f226f737a0cdbca33fc9d))
- color scheme update
  ([#297](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/297))
  ([a221035](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/a221035ec7bbe63cdbacaebfc0b60f33d2e80122))
- display resource catalogs on landing page
  [#229](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/229)
  ([aea27d0](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/aea27d0c15638e17810b838419500ad00f87cca2))
- **home:** add computational tool type
  ([e48e3b2](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/e48e3b22277a452fd09ac46b202f39ffdf782fff))
- **home:** handle sources with multiple types
  ([4e98a31](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/4e98a31f6e9bcc7e95d8e27d361694470126d3ec))
- re-design ResourceCatalog resource page view
  ([#299](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/299))
  ([b3a4b65](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/b3a4b652600320441b8ea6d3fbc8b75687f7b2f9)),
  closes [#290](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/290)
  [#290](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/290)
  [#290](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/290)
  [#290](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/290)
- remove knowledge center link from resources menu
  ([#289](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/289))
  ([686656f](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/686656f670cbbf049c26521f78684f93c2cd45e2))
- reorder csv colums
  ([#273](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/273))
  ([4dabf6c](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/4dabf6c718eca24a63d2aa9d9b11b8fc3392ea6f))
- **resources:** add measurementTechnique properties
  ([a4ddb28](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/a4ddb281338bf93d9543f4063c06c2cb6ee1ebf8))
- scrollable list of topic categories
  ([#276](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/276))
  ([957f162](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/957f162154090380330bd9891457e53d29e2b8a8))
- **search:** add computational tool search result card
  ([6204ae6](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/6204ae66346fc3e0408e97c72dc3d57c67d46bc2))
- **sources:** add compatibility badge to cards
  issue[#227](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/227)
  ([93f39a6](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/93f39a6fd13e25c8e03df6e30c64e7c835f74cd1))
- standardize resource ids
  [#235](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/235)
  ([2126101](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/2126101bfaf562d5356990dda1dbf71f8e5a4058))
- update metadata compatibility badge
  ([#304](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/304))
  ([0471e07](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/0471e07276e6446dc3411dbb658783b1a9b46f7f))
- updating resource ID in the URL
  [#235](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/235)
  ([9f26484](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/9f26484fe22ebb3ee7fc8504c6fc39edcb41da9c))
- use raw facet fields to normalize casing on filter checkboxes
  ([0b75fdf](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/0b75fdf6b6da21251aeb3e2db6a6329bff5f69e7))

## [4.0.0](https://github.com/NIAID-Data-Ecosystem/nde-portal/compare/v2.0.0...v4.0.0) (2024-12-12)

### 🐛 Bugfixes

- add missing base mdx elements
  ([a2d9dae](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/a2d9daea935ef5325c1686fa503836efbd969cc3))
- add subtotals to metadata completeness badge tooltip issue
  [#219](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/219)
  ([3b0978c](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/3b0978c33567e2db2a1d7829299ae55e6668b93b))
- advanced search issue
  [#254](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/254)
  ([49e1ad4](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/49e1ad4001107e20573032c023af95f8b71474c4))
- basedOn table type + update metadata descriptions
  ([756b85b](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/756b85b52cc5378a1c488020877b3b5141b8295b))
- dde logos
  ([685644f](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/685644f8b170826af099311db333a277019f98e7))
- **docs:** fetch draft data in dev+staging
  ([25c28b4](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/25c28b4c4399c21bd42a4af83922d5c4c8ccc225))
- **docs:** markdown spacing
  ([fb83daa](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/fb83daaac0c66bdd4271bc92c0fd1112b7249fb3))
- handle case with no source info
  ([0c1a674](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/0c1a674ebad115dabd0d6ebc200cd13a4cc3a6f2))
- handle empty topic name
  ([343451f](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/343451f70487bb6024443ee629815e1274dfa2cc))
- handle funding items with empty or null objects
  ([5494034](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/549403407f7fb135b5a84d940c68473cf71de354))
- handle temporal coverage undefined properties
  ([537a96f](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/537a96f6baed052f8a307359ead2b8e6eade28be))
- **home:** repository links in table
  ([52e72fc](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/52e72fccda5da90da8a8c73c8bef9de0f60b2d04))
- **home:** resource table broken search bar
  ([86d809a](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/86d809a4d24838da0da278f649322c53297a92df))
- **home:** update resource table tests
  ([fb2b6fa](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/fb2b6fa0a1b94b14602ce69776743a47c54db884))
- jest tests
  ([dbb6a5c](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/dbb6a5c17342c2c9f3caeb0f47b448538424d155))
- landing page with collections data
  ([42a51c6](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/42a51c6ba78145c1be600c3fa4fdd76e032a1139))
- missing date created for veupath collections
  ([4134ecd](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/4134ecd0dcd0ea0d657d7f692bf2caf75efa3533))
- missing import
  ([25f2b0e](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/25f2b0edf6e831e8e997c301c7b51f8d48e76efd))
- missing prop
  ([a16a625](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/a16a625ad853879c733f9904b8cfecd43fb2e3d1))
- noOfLines for tags
  ([a7893f2](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/a7893f2f6c8377ede8b01d0e5cea181136ee712c))
- query string handling
  ([a549204](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/a5492044230d25dbf660c7be5ede6d00d871cd6f))
- remove Other option for sources
  ([5bda3d2](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/5bda3d25e778bd6f2dc22f63b00d8da2bbfa2141))
- **resources:** show spatiotemporal disabled when empty
  ([6b4c24e](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/6b4c24e7e680b9c1f2c0b16643aaecb890ac9968))
- **resources:** use \_id for download metadata
  ([ad66f93](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/ad66f932efe5c81532d9b9c60af999c435f75f1b))
- **search:** adate
  ([f6e9a3f](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/f6e9a3f293d2eed5079838555771f5d7fa19cba9))
- **search:** search bad limit banner + empty state
  ([adec579](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/adec57987a746d8cc80a0bbe3eeee60457dfdd07))
- **search:** filters updr history list
  ([610f97b](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/610f97bfbb477360c6c3872007eafbb4b87e960e))
- **search:** show filters for added sources
  ([0d64141](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/0d64141e1ec9c50f1bc338391cd1f06cbf50d851))
- small a11y fixes
  ([7addca7](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/7addca7fcc9e4d38fd08eb559b49aef9514184af))
- small ui fixes
  ([21a68cd](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/21a68cd313263b270b9d601f18ed6b1ae4ceac1a))
- typo
  ([2e3d874](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/2e3d874f0595e743e3b9dd07af249e34350eb812))
- unnecessary metadata badge pie prop
  ([7c8b116](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/7c8b1163f9e6c86f54eb24f4361c21e9b5a6dbc1))
- variable measured mapping change
  ([2498310](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/249831086747ee9ee9dee42bea0d33289d8f212e))
- variable measured search button
  ([3577a7f](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/3577a7f93598d295146f68fc3dca139804a31774))

### 🚀 Features

- add additional advanced search fields
  [#259](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/259)
  ([8f81767](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/8f81767cec4e7154da1869b20095646ba1dde159))
- add card customized theme
  ([c46996b](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/c46996b41bd4eae4fa4a1e48a38684d53cad3ad9))
- add disclaimer and about pages
  NIAID-Data-Ecosystem/niaid-feedback[#155](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/155)
  ([8d93775](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/8d93775c77c358d03b7163ade464983a818c5784))
- add featured pages
  ([808006f](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/808006ff00e3fd00221ee98e5fd67958bb2c9b22))
- add featured pages components
  ([f140f47](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/f140f47e711390fcd869137e9888bb70e4faad8e))
- add funding ror id support
  ([70300e1](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/70300e1c183756b8141fb6f1a7d335df7bf78f24))
- add funneling user queries based on type to search
  [#242](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/242)
  ([9e0f827](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/9e0f827ff5e7f5f859601b4dd055e3945fe2c6bf))
- add improved querying
  ([5edb606](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/5edb6068e0fea7f4dc39aac139923c3182b1785d))
- add notice banners
  [#233](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/233)
  ([5d76f2e](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/5d76f2ed88ad63ea6866eb57cd8bfa1b13863fb5))
- add repo-level compatibility badges
  [#227](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/227)
  ([4676c21](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/4676c21cbd04b23f65d1d130fc3e0081be5a135c))
- add resource catalogs table to home page
  ([f759a9f](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/f759a9fc50d8049d5b67284cbf107220f1e7c2f7))
- add search bar to 404 page
  ([b29ab81](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/b29ab817db9953e6057816f78b0cee81934ef4d2))
- add sourceOrganization to filters + resource page
  NIAID-Data-Ecosystem/niaid-feedback[#136](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/136)
  ([44990e8](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/44990e87b235afb84f4801826a4f37fb3cb7feef))
- **advanced-search:** add advanced search fields
  ([796892f](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/796892f42553988e9c788bf22fff64604780bb00))
- apply metadata score to search results
  ([d65c76a](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/d65c76a9973752af719ece4f130fa118d265cb52))
- apply OCGR
  NIAID-Data-Ecosystem/niaid-feedback[#129](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/129)
  NIAID-Data-Ecosystem/niaid-feedback[#130](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/130)
  ([2ffed7e](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/2ffed7ecdcd6007aeb43901959e9f0f6cf1bbf3a))
- change view dataset button
  [#234](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/234)
  ([0ec0e86](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/0ec0e8671502445f2a426814eb4fc48c620f74d2))
- computational tool resource page
  ([#269](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/269))
  ([dc6e3e5](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/dc6e3e57f840b74c975a6d265db10aa8c7015978))
- display resource catalogs on landing page
  [#229](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/229)
  ([d3e2b18](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/d3e2b189ca5d76f4da44c06dc769a64846648ac0))
- handle resource catalog properties
  ([9817303](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/9817303ef89fbc31bd13d574cf9798f85c85ef93))
- **home:** add computational tool type
  ([d19f0ff](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/d19f0ff7ec43f95060cd2926e1ea9c113b2f3ef2))
- **home:** add events to news carousel
  ([c9f2817](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/c9f28171948d3048efd7232db8a9c24ee26ff66f))
- **home:** handle sources with multiple types
  ([2eac1c3](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/2eac1c3012f40c9df83e6f62fd6c577dc59f379b))
- remove collectionType from display
  [#239](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/239)
  ([267afbe](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/267afbe881a8424e2ea5c0a6e5f10e1c931270df))
- reorder csv colums
  ([#273](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/273))
  ([cb70cb4](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/cb70cb4edb73c5c5c753582606026bb3a7cc0762))
- replace nde-ui package with chakra-ui
  ([006a005](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/006a005fcc6c8283bb92645d9b861652e87fb652))
- **resources:** add measurementTechnique properties
  ([6bf71c1](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/6bf71c1e2c29e76dfc4328ad83452615955d4d52))
- **search:** add computational tool search result card
  ([7a856ae](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/7a856aeec34c02563d0e35f325774ffd1537cc7d))
- standardize resource ids
  [#235](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/235)
  ([22110b4](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/22110b471dfc91b409ba951b7a1903098ba8747d))
- use raw facet fields to normalize casing on filter checkboxes
  ([9c77dc1](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/9c77dc1c60cdb8151c81f68c664c60af9791a39e))
- use react-icons/fa6
  ([a25a64d](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/a25a64d4f63c77921257abf49c6240b1344ceb90))

## [3.0.0](https://github.com/NIAID-Data-Ecosystem/nde-portal/compare/v2.0.0...v3.0.0) (2024-10-04)

### 🐛 Bugfixes

- add missing base mdx elements
  ([a2d9dae](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/a2d9daea935ef5325c1686fa503836efbd969cc3))
- add subtotals to metadata completeness badge tooltip issue
  [#219](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/219)
  ([7e6a608](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/7e6a608b1e9b23eb109e81c3aba16a975e7a5be8))
- advanced search issue
  [#254](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/254)
  ([49e1ad4](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/49e1ad4001107e20573032c023af95f8b71474c4))
- basedOn table type + update metadata descriptions
  ([756b85b](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/756b85b52cc5378a1c488020877b3b5141b8295b))
- dde logos
  ([8f306ad](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/8f306ad29e4306130072edd99c059a70740f8427))
- **docs:** fetch draft data in dev+staging
  ([8553be2](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/8553be2d79c895c7f7ea40ad8e5adb8d65f24fe7))
- **docs:** markdown spacing
  ([fb83daa](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/fb83daaac0c66bdd4271bc92c0fd1112b7249fb3))
- handle case with no source info
  ([0c1a674](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/0c1a674ebad115dabd0d6ebc200cd13a4cc3a6f2))
- handle temporal coverage undefined properties
  ([537a96f](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/537a96f6baed052f8a307359ead2b8e6eade28be))
- **home:** repository links in table
  ([52e72fc](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/52e72fccda5da90da8a8c73c8bef9de0f60b2d04))
- jest tests
  ([dbb6a5c](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/dbb6a5c17342c2c9f3caeb0f47b448538424d155))
- landing page with collections data
  ([42a51c6](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/42a51c6ba78145c1be600c3fa4fdd76e032a1139))
- missing date created for veupath collections
  ([4134ecd](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/4134ecd0dcd0ea0d657d7f692bf2caf75efa3533))
- missing import
  ([25f2b0e](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/25f2b0edf6e831e8e997c301c7b51f8d48e76efd))
- missing prop
  ([a16a625](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/a16a625ad853879c733f9904b8cfecd43fb2e3d1))
- noOfLines for tags
  ([a7893f2](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/a7893f2f6c8377ede8b01d0e5cea181136ee712c))
- query string handling
  ([477666d](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/477666df431169bd54ba8b538032c63f00416827))
- remove Other option for sources
  ([5bda3d2](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/5bda3d25e778bd6f2dc22f63b00d8da2bbfa2141))
- **resources:** show spatiotemporal disabled when empty
  ([6b4c24e](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/6b4c24e7e680b9c1f2c0b16643aaecb890ac9968))
- **resources:** use \_id for download metadata
  ([ad66f93](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/ad66f932efe5c81532d9b9c60af999c435f75f1b))
- **search:** add limit banner + empty state
  ([adec579](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/adec57987a746d8cc80a0bbe3eeee60457dfdd07))
- **search:** filters update
  ([f6e9a3f](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/f6e9a3f293d2eed5079838555771f5d7fa19cba9))
- **search:** show filters for added sources
  ([0d64141](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/0d64141e1ec9c50f1bc338391cd1f06cbf50d851))
- small a11y fixes
  ([7addca7](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/7addca7fcc9e4d38fd08eb559b49aef9514184af))
- small ui fixes
  ([21a68cd](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/21a68cd313263b270b9d601f18ed6b1ae4ceac1a))
- typo
  ([2e3d874](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/2e3d874f0595e743e3b9dd07af249e34350eb812))
- unnecessary metadata badge pie prop
  ([7c8b116](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/7c8b1163f9e6c86f54eb24f4361c21e9b5a6dbc1))
- variable measured mapping change
  ([2498310](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/249831086747ee9ee9dee42bea0d33289d8f212e))
- variable measured search button
  ([3577a7f](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/3577a7f93598d295146f68fc3dca139804a31774))

### 🚀 Features

- add additional advanced search fields
  [#259](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/259)
  ([8f81767](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/8f81767cec4e7154da1869b20095646ba1dde159))
- add card customized theme
  ([c46996b](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/c46996b41bd4eae4fa4a1e48a38684d53cad3ad9))
- add disclaimer and about pages
  NIAID-Data-Ecosystem/niaid-feedback[#155](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/155)
  ([8d93775](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/8d93775c77c358d03b7163ade464983a818c5784))
- add featured pages
  ([808006f](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/808006ff00e3fd00221ee98e5fd67958bb2c9b22))
- add featured pages components
  ([f140f47](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/f140f47e711390fcd869137e9888bb70e4faad8e))
- add funding ror id support
  ([70300e1](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/70300e1c183756b8141fb6f1a7d335df7bf78f24))
- add improved querying
  ([5edb606](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/5edb6068e0fea7f4dc39aac139923c3182b1785d))
- add notice banners
  [#233](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/233)
  ([5d76f2e](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/5d76f2ed88ad63ea6866eb57cd8bfa1b13863fb5))
- add repo-level compatibility badges
  [#227](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/227)
  ([4676c21](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/4676c21cbd04b23f65d1d130fc3e0081be5a135c))
- add resource catalogs table to home page
  ([f759a9f](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/f759a9fc50d8049d5b67284cbf107220f1e7c2f7))
- add sourceOrganization to filters + resource page
  NIAID-Data-Ecosystem/niaid-feedback[#136](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/136)
  ([44990e8](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/44990e87b235afb84f4801826a4f37fb3cb7feef))
- **advanced-search:** add advanced search fields
  ([796892f](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/796892f42553988e9c788bf22fff64604780bb00))
- apply OCGR
  NIAID-Data-Ecosystem/niaid-feedback[#129](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/129)
  NIAID-Data-Ecosystem/niaid-feedback[#130](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/130)
  ([2ffed7e](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/2ffed7ecdcd6007aeb43901959e9f0f6cf1bbf3a))
- change view dataset button
  [#234](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/234)
  ([0ec0e86](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/0ec0e8671502445f2a426814eb4fc48c620f74d2))
- display resource catalogs on landing page
  [#229](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/229)
  ([d3e2b18](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/d3e2b189ca5d76f4da44c06dc769a64846648ac0))
- handle resource catalog properties
  ([6444a74](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/6444a746766c61245663c800fd35810195aa2435))
- **home:** add events to news carousel
  ([c9f2817](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/c9f28171948d3048efd7232db8a9c24ee26ff66f))
- remove collectionType from display
  [#239](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/239)
  ([267afbe](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/267afbe881a8424e2ea5c0a6e5f10e1c931270df))
- replace nde-ui package with chakra-ui
  ([006a005](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/006a005fcc6c8283bb92645d9b861652e87fb652))
- standardize resource ids
  [#235](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/235)
  ([22110b4](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/22110b471dfc91b409ba951b7a1903098ba8747d))
- use react-icons/fa6
  ([a25a64d](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/a25a64d4f63c77921257abf49c6240b1344ceb90))

## [2.0.0](https://github.com/NIAID-Data-Ecosystem/nde-portal/compare/v0.0.3...v2.0.0) (2024-01-18)

### 🚀 Features

- a11y audit
  ([44dca22](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/44dca22f7a1bacf54c5edb282f0a7d7c4107ad62))
- add api instance information to banner. Fixes
  [#203](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/203)
  ([bca159a](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/bca159ac0b17a1e7b588199d3744cfe6f4660a70))
- add augmented metadata
  ([d0ceb43](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/d0ceb43d823596dc5907685e4a15214d394d1049))
- add circular + mobile completeness badges
  ([23cae9b](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/23cae9bb443a0f22b4d50e99089c24ec41a4a4eb))
- add copy button to metadata section
  ([#213](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/213))
  ([847d60e](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/847d60e900142ea564d168f448e8251ec657f968))
- add download progress bar
  ([32bf07c](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/32bf07cf56effba77352558ec4da48589ecfff3b))
- add integration page
  ([f27cb52](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/f27cb5211a96e1149114753d9444188fb561c066))
- add news and docs pages
  ([9f2e0af](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/9f2e0af9aa2b4b8b00bd96d8491c546ee221b964))
- add responsive metadata badge
  ([ccce950](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/ccce9502cbc747d6da769f5412fcc3ba9fd3d827))
- allow for multiple sources per dataset
  ([7b63b27](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/7b63b277a64c207f50a653d26ff9f0e3891b455e))
- **docs:** add integration page
  NIAID-Data-Ecosystem/niaid-feedback[#86](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/86)
  ([8e219b4](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/8e219b49b93944fb0b60ab2009569d8a27357274))
- **docs:** add search bar for documentation
  ([ad58208](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/ad58208aa5d7897710e20137e080a15eaae0482c))
- **docs:** add use case section
  ([89e1056](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/89e105673cc189a8bdd8ded480be0369a82751ab))
- **resource:** add funding information to table
  ([c9d9e79](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/c9d9e79fc733e8f18425d0a5efd8c99fabe43d9f))
- **resource:** get related datasets using isPartOf identifier
  ([8d5303b](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/8d5303b7828d51d367d5acd870b6a98bf9d6956a))
- **resource:** get related datasets using isPartOf identifier
  ([63c4d70](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/63c4d706b23e3859ade14b47c9af39a37b1a19f6))
- revise data repository abstracts for homepage -
  NIAID-Data-Ecosystem/niaid-feedback[#24](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/24)
  ([8e6a795](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/8e6a795c9f7099e83c0c8916fdd6bd385666c7bf))
- **search:** add any specified filter
  ([61f87f1](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/61f87f174a59a5ad2fc760932c9d3bd4f14afe7a))
- **search:** add augmented metadata + update sort order + style card
  ([648de71](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/648de71fdfed893e2e329fe825e4664a27134fe0))
- **search:** add exists toggle
  [#199](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/199)
  ([7ca6dc4](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/7ca6dc4aee91f7601808c48cb3c17a06b6ff3aa8))
- **search:** add metadata score toggle
  ([4ea94f0](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/4ea94f06b8fc107f83651004a64bd7ab02088f6d))
- **search:** add species + pathogen scientific and common names to filters and
  datasets [#112](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/112)
  ([b668993](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/b66899309d9f6a14dd523d7b0fa7b8148584d80f))
- **search:** update metadata tags + accordion in cards
  ([779e363](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/779e3634619bc3ace63efd85199498dcbea0e0e3)),
  closes [#214](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/214)
- **sources:** update repository descriptions
  ([7d09e3d](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/7d09e3d46414bde9542b29903d812bd35c5db667))
- update source types
  ([cf6ac19](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/cf6ac1936eec4ff700ef62cfdc35bf8e223a5d7d))
- update types
  ([3d9f8b7](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/3d9f8b7891fbf5b318b70fc57b8ff24123fd18d2))

### 🐛 Bugfixes

- **about:** content
  NIAID-Data-Ecosystem/niaid-feedback[#64](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/64)
  NIAID-Data-Ecosystem/niaid-feedback[#62](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/62)
  ([2c87355](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/2c8735500ab1f98f4fca6a851a68fc71a80ca68d))
- **advanced-search:** update import path - skip test
  ([10aa835](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/10aa835cf48aeb5fee84e620f84003984178205b))
- analytics
  ([379b044](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/379b044aef104c168cc49ba23164cd28d08b8b37))
- analytics
  ([0f3e262](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/0f3e262ecb874a82b26f9a3d7be25601d5d07d5d))
- analytics
  ([8bbc794](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/8bbc794a60457ee9e5c68953d06cd1af1d422c92))
- broken sources link
  ([80e31dd](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/80e31ddb3f8cdcc82b5e239eb8a3d58b39222620))
- dap analytics
  ([4037491](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/403749179f3de1c346b8e39ecc20aac5b146e53c))
- dap analytics
  ([07c7970](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/07c79707a22b3d79a68c22734560722f1977e457))
- dap analytics for all paths
  ([8519dde](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/8519ddee36f6f7f4fbf1b85bcb4b4cfb002925dc))
- **docs:** change query refresh
  ([7fd040f](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/7fd040fc34025ff2a897ff2704874a23d40a7f06))
- **docs:** show strapi content draft versions in dev mode
  ([fff6ac0](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/fff6ac09400e95ef955299b797099493ac782762))
- faq content loading
  ([81c71ab](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/81c71ab32e15d5aecbf1374b594c86ebc4b64738))
- favicon asset path
  ([6dc1417](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/6dc1417b3cdeb7f56f513bb0b23939245487727e))
- force prod deploy
  ([95ecfe8](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/95ecfe892863f35388b7b3d3a812c471980315c2))
- handle html in reference documents (hasPart)
  ([9a3fa6d](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/9a3fa6d51fa015f41e50d499917e856f6816569b))
- hide accordion panel contents + remove unnecessary nesting in svgs
  ([887aa65](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/887aa651b95e2777726ac2fa6c7c234c51c1437b))
- **home:** revise data repository description for homepage
  NIAID-Data-Ecosystem/niaid-feedback[#24](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/24)
  ([7837e73](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/7837e736694c5e26e8dc9445114e989576e8bf45))
- **home:** revise data repository description for homepage
  NIAID-Data-Ecosystem/niaid-feedback[#24](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/24)
  ([76f16b5](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/76f16b525e8648b47db09da0513b090060e1151b))
- **home:** use abstract property for descriptions
  ([61cd4dd](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/61cd4dd5679e9fb5d041dd793f3ee9e7fdfa71ad))
- **index:** news carousel loading - skip test
  ([06461eb](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/06461eb91fbe5b7db66a7011887fec0899ebf898))
- **integration:** remove redirect
  ([35bb56a](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/35bb56a077a2fefe7b1d96828132181d9a499fc0))
- **integration:** rendering table of contents
  ([97baff5](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/97baff5ac08bc20fa5e2984804c9d9ddaac6d510))
- missing cells in table
  ([c9cdd8a](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/c9cdd8a6527e1a5b553c6c6d6d1798e6204647ee))
- missing dates + add basedOn url name
  ([61cd0d2](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/61cd0d22dc786f11ef5bbca639b9cc5f482e8cf9))
- mobile filters
  ([d3c6cf4](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/d3c6cf42cc186eadc9d5332bfb52485eee26591b))
- mobile pagination
  ([f2885c9](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/f2885c9fcffb8295f70e8fc0b3f59af4c4c10288))
- move google tag manager tag
  ([fddef91](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/fddef91d614ea984b8b36c9e0c851e746aea4cde))
- **navigation:** change text from repositories to sources
  [#202](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/202)
  ([5feef57](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/5feef5793e8605799917cfa372bd2148d1d256de))
- **notice:** update banner to include dev api
  ([73b4ccb](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/73b4ccb42fe8883f6e69c70b007167f07996c5ee))
- **resource:** altmetric badge display
  ([d657f99](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/d657f99a7c01130c61dcd4327f57118ad203de94))
- **resources:** add scroll for long related datasets + recent searches
  ([6c34cff](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/6c34cffc56464db9a45c9a1e0ce3619f8f5441aa))
- **resources:** altmetric badge using pmid
  ([24d5e75](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/24d5e75e5ea8db84593d993f1baadd1dca8754a8))
- **resources:** corrupted CSV download of metadata
  [#201](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/201)
  ([c2bd7dc](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/c2bd7dc8c51dc31421ffb7f2e5b15a1bba806b7a))
- **resources:** corrupted CSV download of metadata
  [#201](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/201)
  ([fbee9ef](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/fbee9ef4c8f24606bcd5a94343d9a5130e480587))
- **resources:** corrupted CSV for batch download
  [#201](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/201)
  ([43a2fe4](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/43a2fe4a2d170ec2ebd98c47b1271bec17413857))
- **resources:** corrupted CSV for batch download
  [#201](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/201)
  ([a261bd7](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/a261bd72252df4de2a8e69caafa4736cc2370a60))
- search count update
  ([ce66924](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/ce66924fcdb592e2f36820b038182ac8027a476c))
- **search:** display usage info
  ([b7e4320](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/b7e43200a290669a116ecc139f50c6a6923311f8))
- **search:** filters update
  ([23da2d5](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/23da2d564de6229764fd34d723827cd3cca9dad8))
- **search:** missing ts prop in glyphs component
  ([7a6cfe1](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/7a6cfe1b5c459a09e3114a032c3146b15f58f3f4))
- **search:** missing ts prop in glyphs component
  ([db1852f](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/db1852f361f1f2d03213728e697fc9cf3cc39660))
- **search:** mobile pagination
  ([c3ab706](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/c3ab7067b851adc202e7ce08b917226182ecf757))
- show footer button in modal
  ([a23ed25](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/a23ed258280fe17a0a83997ad953d78f129966b5))
- show footer button in modal + display multiple funders
  ([ce9a016](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/ce9a0160167fd1adc155014538cbd701c6c188f4))
- show funding with multiple funders
  ([35065f1](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/35065f1b3cec04f5388bc9a223f5f6b39894031c))
- small a11y fixes
  ([b285e8b](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/b285e8bc9585e4ce78e50a7ca1eede8f5b098705))
- **sources:** date handling in different format
  ([da86bd7](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/da86bd7f8db66a77f55503ffad4c78ace81da874))
- **sources:** date handling in different format
  ([c6b4b9e](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/c6b4b9e78355705c3aad546f1cdf72e57f77cdf5))
- **sources:** first release date
  ([9d9a86c](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/9d9a86c6adc074ffbd4fb5e05dfa0263e85857a5))
- **sources:** release date handling
  ([3d3365f](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/3d3365fd12dfe67098777d469f8247ea23d11e2d))
- **sources:** replace badges with tags
  ([91604a9](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/91604a9cacfca6f240782ab80d56111022817e7d))
- **styles:** remove extra styling
  [#213](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/213)
  ([6934363](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/69343638921945def315f334ab96fcbaab0bb0d1))
- **styles:** remove extra styling
  [#213](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/213)
  ([5805832](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/58058328b1fbf7104be0dbef1c9f272428e413cc))
- typo
  ([cf226be](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/cf226be95884c711f4f2edd15eb647c89a6f8c04))
- typo
  ([d1d57d0](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/d1d57d012a7733683c74ec2a48adcbf15824c2de))

### 1.1.0 (2023-10-04)

### 🚀 Features

- add integration page
  ([f27cb52](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/f27cb5211a96e1149114753d9444188fb561c066))
- add news and docs pages
  ([9f2e0af](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/9f2e0af9aa2b4b8b00bd96d8491c546ee221b964))
- **docs:** add use case section
  ([89e1056](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/89e105673cc189a8bdd8ded480be0369a82751ab))
- revise data repository abstracts for homepage -
  NIAID-Data-Ecosystem/niaid-feedback[#24](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/24)
  ([8e6a795](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/8e6a795c9f7099e83c0c8916fdd6bd385666c7bf))

### 🐛 Bugfixes

- **about:** content
  NIAID-Data-Ecosystem/niaid-feedback[#64](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/64)
  NIAID-Data-Ecosystem/niaid-feedback[#62](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/62)
  ([2c87355](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/2c8735500ab1f98f4fca6a851a68fc71a80ca68d))
- **advanced-search:** update import path - skip test
  ([10aa835](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/10aa835cf48aeb5fee84e620f84003984178205b))
- **sources:** broken sources link
  ([80e31dd](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/80e31ddb3f8cdcc82b5e239eb8a3d58b39222620))
- **docs:** change query refresh
  ([7fd040f](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/7fd040fc34025ff2a897ff2704874a23d40a7f06))
- **docs:** show strapi content draft versions in dev mode
  ([fff6ac0](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/fff6ac09400e95ef955299b797099493ac782762))
- **docs:** faq content loading
  ([81c71ab](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/81c71ab32e15d5aecbf1374b594c86ebc4b64738))
- favicon asset path
  ([6dc1417](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/6dc1417b3cdeb7f56f513bb0b23939245487727e))
- **resource:** handle html in reference documents (hasPart)
  ([9a3fa6d](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/9a3fa6d51fa015f41e50d499917e856f6816569b))
- **index:** news carousel loading - skip test
  ([06461eb](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/06461eb91fbe5b7db66a7011887fec0899ebf898))
- **integration:** remove redirect
  ([35bb56a](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/35bb56a077a2fefe7b1d96828132181d9a499fc0))
- **integration:** rendering table of contents
  ([97baff5](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/97baff5ac08bc20fa5e2984804c9d9ddaac6d510))
- **resource:** missing cells in table
  ([c9cdd8a](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/c9cdd8a6527e1a5b553c6c6d6d1798e6204647ee))
- **resource:** missing dates + add basedOn url name
  ([61cd0d2](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/61cd0d22dc786f11ef5bbca639b9cc5f482e8cf9))
- **search:** mobile filters
  ([d3c6cf4](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/d3c6cf42cc186eadc9d5332bfb52485eee26591b))
- **search:** show footer button in modal
  ([a23ed25](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/a23ed258280fe17a0a83997ad953d78f129966b5))
- **search:** show footer button in modal + display multiple funders
  ([ce9a016](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/ce9a0160167fd1adc155014538cbd701c6c188f4))
- **resource:** show funding with multiple funders
  ([35065f1](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/35065f1b3cec04f5388bc9a223f5f6b39894031c))
- **sources:** date handling in different format
  ([da86bd7](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/da86bd7f8db66a77f55503ffad4c78ace81da874))
- **sources:** first release date
  ([9d9a86c](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/9d9a86c6adc074ffbd4fb5e05dfa0263e85857a5))
- **sources:** release date handling
  ([3d3365f](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/3d3365fd12dfe67098777d469f8247ea23d11e2d))

## [1.0.0](https://github.com/NIAID-Data-Ecosystem/nde-portal/compare/v0.0.3...v1.0.0) (2023-07-12)

### 🐛 Bugfixes

- **search:** hide accordion panel contents + remove unnecessary nesting in svgs
  ([887aa65](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/887aa651b95e2777726ac2fa6c7c234c51c1437b))
- **search:** mobile pagination
  ([f2885c9](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/f2885c9fcffb8295f70e8fc0b3f59af4c4c10288))
- **search:** search count update
  ([ce66924](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/ce66924fcdb592e2f36820b038182ac8027a476c))
- **search:** mobile pagination
  ([c3ab706](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/c3ab7067b851adc202e7ce08b917226182ecf757))

### [0.0.3](https://github.com/NIAID-Data-Ecosystem/nde-portal/releases/tag/v0.0.3) (2023-07-04)

### 📝 Documentation

- update about page
  ([3e4e8f3](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/3e4e8f30b4d580aaff28622a16b8e2d64c17c16f))

### 🚀 Features

- **filters:** add conditions of access filter + update filter search casing
  ([0106bee](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/0106bee260561793e974473439a22361753e4e0a))
- **homepage:** new design implementation
  ([261a4a0](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/261a4a0bb9e40389ceb65944acb126448b895a84))
- niaid logo changed to external link
  NIAID-Data-Ecosystem/niaid-feedback[#63](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/63)
  ([8811593](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/8811593302c98070834904d7ed91b6f82dbe1815))
- **pages:** add advanced search page
  ([fe3b7a1](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/fe3b7a108ee7e99dd40e276fa73dc6cfeac373ca))
- **pages:** added faq + changelog pages
  ([b9efb4e](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/b9efb4e58caf56d659c0e003b2754c465752f379))
- **pages:** added faq page
  ([518b8a5](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/518b8a57ae674fc5748071ffe93bfd8401eea91d))
- **query-builder:** add search history
  ([2c0615a](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/2c0615a4366b382282f7d9924a90b3f96322f7f0))
- **query-builder:** error handling
  ([b2ea480](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/b2ea4804a6897f6c209eaea126441f5f88c75f9f))
- **query-builder:** update field config
  ([dac539a](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/dac539a5f5a1ccb49cec0d40eff16575d95bb694))
- **search:** added search history
  ([8c08ba1](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/8c08ba1e8c94fcce5d857b939b4228d70b017ec8))
  ([0b2eedb](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/0b2eedb9965c079503d01a473a320f84cd7f640c))
- **search:** added search history toggle + added to dataset page
  ([cfd545c](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/cfd545c7fec7338cbbeaa553f3f50afba00fee2d))
- separate links for nde logo
  NIAID-Data-Ecosystem/niaid-feedback[#63](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/63)
  ([b577d3c](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/b577d3c6c5590e734b432da2871341166932c9d8))

### 🐛 Bugfixes

- [BREAKING CHANGE] results sorting with name.raw keyword
  ([f0d8df8](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/f0d8df80eb9b6d88b743ffa8bee5ea3d5e477208))
- **about:** change about text
  (NIAID-Data-Ecosystem/niaid-feedback[#64](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/64))
  ([378ac57](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/378ac57e20c896ced771072fd013282cfd190175))
- added break to documention subLabel in nav.json
  ([baadaf4](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/baadaf44614b23f901b13999dda2238e0faed5f3))
- added schema to about page
  ([9b08fe2](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/9b08fe24ddf4f2b707008519948c8ca4fc3700eb))
- advanced search disclaimer local storage
  ([773b7cb](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/773b7cb53258b085ce5228e7e2673abd009fd4e8))
- broken table links
  ([5b74642](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/5b74642c85ae6f5a2691d9ae3d2b63a9f7d0cd87))
- error handling
  ([7d7a214](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/7d7a2144b70c57f56dfac4ddd247c978a0e80ccc))
- external links added in about page
  ([1d32e5b](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/1d32e5b5a40f78c64910db32943974e9d4a68783))
- **faq:** links
  ([4eb3bdf](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/4eb3bdfdaca634e330cba53ac9c22ffeecd79480))
- **filters:** issue
  NIAID-Data-Ecosystem/niaid-feedback[#52](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/52)
  ([e063e5a](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/e063e5aa517e768a2c3f6482daebcabb1173b3f6))
- **filters:** issue
  NIAID-Data-Ecosystem/niaid-feedback[#54](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/54)
  ([83d3597](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/83d3597ae8dd29d6f75dfadb9fbf07743a08a853))
- **filters:** limit date range + add date tags
  ([66cd095](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/66cd095a5e622ba11aaada7c40b74a31dc84081a))
- **filters:** limit date range + add date tags
  ([ed369a0](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/ed369a0dc2a4c5eb53d0339643711f051f76c130))
- homepage body fits on one line
  ([d729890](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/d7298900297dfd730d2fa8d76e9688bb6b140f1a))
- homepage changes, 2 categories
  ([6aa26a9](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/6aa26a9c27d2b72e782a00ed974b5701b74758dd))
- **index:** missing mapping keys
  ([cb1f1a5](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/cb1f1a56cb8ed9d20c1cc7acf66c35980c8f9ceb))
- link base url + footer last updated
  ([eae5134](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/eae51340a2355465a90e74c9cf4b3e448452b8b5))
- link urls
  ([b9a3eb3](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/b9a3eb3996989711aa20083bb561c409504fb618))
- middleware redirect implemented
  ([8689180](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/86891801338945c23b34d0d2b49106d428df282c))
- missing repo logo
  ([9e0b047](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/9e0b047d2c40ca32c5d321a3926b7db74d72c2e2))
- navigation item unknown character (issue
  [#179](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/179))
  ([f02d694](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/f02d6949d81f678d4fa332f023836ca59533a5d2))
- niaid-feedback[#15](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/15)
  ([e29ec71](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/e29ec71d393852bf510d3f4bd60336e1a1e74947))
- preview image updated
  ([f3b1d25](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/f3b1d2556036f4d42d1babb511110086ff72960d))
- **query-builder:** union bug
  ([57cac9e](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/57cac9ebb147af675c79aba7d4c94852e70a6a04))
- querystring character escape
  ([a7ab65a](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/a7ab65a0cdd0052aa8017894e1f91823d87c8cc3))
- remove search card urls from broken links test
  ([a9492b3](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/a9492b35f3b4f8678f25772bfe13492accf8dbd9))
- removed external from lastUpdate in footer
  ([08fa454](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/08fa4540953a9157a56b5cc0d4f5f44944dd3ec1))
- skip test last commit change
  ([f606154](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/f606154dad8c223b75325b9e8dfe0161ebd10282))
- skip test last commit change
  ([0e7f860](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/0e7f8606c54a203a3c745eccf5aedc847b5e9701))
- sources date information
  ([bd10d06](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/bd10d06d70088945b85eacbd8195b0a3cfeb14f0)
  [85acabb](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/85acabb392526af661c49ab10a54a027a20e3709)
  [230d2b1](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/230d2b15b5b5c7e784ea9800925fa67415ecdb71))
- **summary:** vis interactions
  ([68bce87](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/68bce87a99892b62301f2019fec598aa25e57f17))
- text inconsistencies
  ([5690246](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/5690246becf7315d87f235427253fc0ba01d2aa4))
- twitter and og image change
  ([018d712](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/018d71294f6f569acec889f8217515107df79dc7))
- twitter and og metadata updates
  ([2d3d7bb](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/2d3d7bb0a4dd00bfd800e004797539c26ddad0ca))
- twitter and og title change
  ([8ee4959](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/8ee49596131dd4ebd985e72911af7672f4062abf))
- update field counts
  ([bd8050d](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/bd8050d3bde7d669e62404b42acbf80ab0029491))
- updated meta description and keywords
  ([e4b177e](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/e4b177e988a5ab7579047da70e3aa169822a9088))

### [0.0.2](https://github.com/NIAID-Data-Ecosystem/nde-portal/releases/tag/v0.0.2) (2023-02-27)

### 📝 Documentation

- update about page
  ([3e4e8f3](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/3e4e8f30b4d580aaff28622a16b8e2d64c17c16f))

### 🐛 Bugfixes

- [BREAKING CHANGE] results sorting with name.raw keyword
  ([f0d8df8](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/f0d8df80eb9b6d88b743ffa8bee5ea3d5e477208))
- [BREAKING CHANGE] results sorting with name.raw keyword
  ([37a67d1](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/37a67d17f3ae9fddcbd421cd2c8c2fb9415271e1))
- **filters:** limit date range + add date tags
  ([66cd095](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/66cd095a5e622ba11aaada7c40b74a31dc84081a))
- **query-builder:** union bug
  ([57cac9e](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/57cac9ebb147af675c79aba7d4c94852e70a6a04))
- sources date information
  ([bd10d06](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/bd10d06d70088945b85eacbd8195b0a3cfeb14f0))
- sources date information
  ([230d2b1](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/230d2b15b5b5c7e784ea9800925fa67415ecdb71))

### 🚀 Features

- **pages:** add advanced search page
  ([fe3b7a1](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/fe3b7a108ee7e99dd40e276fa73dc6cfeac373ca))
- **pages:** added faq + changelog pages
  ([b9efb4e](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/b9efb4e58caf56d659c0e003b2754c465752f379))
- **pages:** added faq page
  ([518b8a5](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/518b8a57ae674fc5748071ffe93bfd8401eea91d))
- **query-builder:** add search history
  ([2c0615a](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/2c0615a4366b382282f7d9924a90b3f96322f7f0))
- **query-builder:** error handling
  ([b2ea480](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/b2ea4804a6897f6c209eaea126441f5f88c75f9f))
- **query-builder:** update field config
  ([dac539a](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/dac539a5f5a1ccb49cec0d40eff16575d95bb694))
- **search:** added search history
  ([8c08ba1](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/8c08ba1e8c94fcce5d857b939b4228d70b017ec8))
- **search:** added search history toggle + added to dataset page
  ([cfd545c](https://github.com/NIAID-Data-Ecosystem/nde-portal/commit/cfd545c7fec7338cbbeaa553f3f50afba00fee2d))
