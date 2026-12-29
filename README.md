# nde-portal

Discovery platform to find NIAID-related datasets and tools.

## Development

To run locally, clone the repo and run:

```sh
yarn install
yarn run dev
```

## Linting & formatting

ESLint (flat config, `eslint.config.mjs`) and Prettier (`.prettierrc`) are both
checked in, so every clone lints identically — no per-machine setup beyond
`yarn install`:

```sh
yarn lint       # report problems
yarn lint:fix   # apply auto-fixes (e.g. simple-import-sort)
```

`yarn install` also runs `prepare` → `husky install`, which wires up the Git
hooks in `.husky/`: `pre-commit` runs `lint-staged` (see `.lintstagedrc.js`) and
`commit-msg` runs commitlint.

In VS Code, install the recommended extensions when prompted (see
`.vscode/extensions.json`) — `dbaeumer.vscode-eslint` and
`esbenp.prettier-vscode`. The committed `.vscode/settings.json` formats with
Prettier on save and applies ESLint fixes, matching the CLI. Without those
extensions those settings do nothing.

## Testing

Unit tests run with Jest:

```sh
yarn test
```

They also run on every PR into `dev`, `main` or `production`
([unit_tests.yml](.github/workflows/unit_tests.yml)), and again before each
deploy.

Accessibility end-to-end tests run with Playwright and axe:

```sh
yarn test:a11y
```

See [e2e/README.md](e2e/README.md) for how to run the accessibility tests, add
new route coverage, and use a sample Claude/Codex prompt for creating tests.

## Deployments

Pushing to a branch (usually by merging a PR) deploys it:

| Branch       | Environment | Workflow                             |
| ------------ | ----------- | ------------------------------------ |
| `dev`        | dev         | [deploy_dev.yml][deploy-dev]         |
| `main`       | staging     | [deploy_staging.yml][deploy-staging] |
| `production` | production  | [deploy_prod.yml][deploy-prod]       |

```text
accessibility (build a11y export → test each browser) ─┐
                                                       ├─> deploy (S3 → CloudFront)
build (environment export → unit tests → upload) ──────┘
```

- **Gate.** `deploy` runs only if both jobs succeed. If a browser, a build or a
  unit test fails, or a job is cancelled, nothing is deployed and the live site
  stays as it was. For a flaky failure, use **Re-run failed jobs**; otherwise
  push a fix. `skip test` in the commit message skips the unit tests, never the
  accessibility tests. [e2e/README.md](e2e/README.md#in-ci) lists the browsers
  each environment runs.
- **Two builds.** The accessibility export uses mock CMS content, so its tests
  are repeatable. It must never be deployed. The deployment export uses the
  environment's own settings and live content.
- **Artifacts.** Each export is built once and shared within its run:
  `a11y-static-export` with the browser jobs, `deploy-export-<environment>` with
  `deploy`, which doesn't rebuild it. The deployment export is kept for 7 days.
  After that, use **Re-run all jobs**.
- **Order.** Each environment deploys one run at a time and never cancels a
  deploy in progress. A run whose commit is no longer the tip of its branch
  finishes with a "Not deployed" warning. To roll back, revert on the branch;
  re-running an old deploy won't work.
- **Interrupted deploys.** Cancelling a `deploy` job by hand can leave the site
  partly updated. Re-run it to finish.

**Branch protection (not set up yet).** `dev`, `main` and `production` have no
required checks, so code that fails the accessibility or unit tests can still be
merged or pushed, though it won't deploy. If we add protection, require only the
`accessibility` and `unit-tests` checks, since the `a11y (<browser>)` checks
vary by branch. A required check also blocks direct pushes, such as merging
`main` into `dev` or pushing release commits to `production`, except for people
allowed to bypass it.

The weekly `generate_seo_artifacts` workflow also syncs the whole production
site. It builds the last deployed revision, not the tip of `production`, and
takes the production deploy lock only to sync. If a release goes live while it's
building, it fails without deploying: use **Re-run all jobs**.

[deploy-dev]: .github/workflows/deploy_dev.yml
[deploy-staging]: .github/workflows/deploy_staging.yml
[deploy-prod]: .github/workflows/deploy_prod.yml
