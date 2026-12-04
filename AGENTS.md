<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Environments: production and homolog

There are always two live environments. Keep both working; do not remove or merge away `homolog`.

| | Production | Homologation (staging) |
| --- | --- | --- |
| Git branch | `main` | `homolog` |
| Vercel | production deployment | preview deployment of the `homolog` branch |
| Neon branch | `production` (default) | `homolog`, a child of `production` |
| Database host | `ep-blue-firefly-bd4vwk07` | `ep-floral-thunder-bdfbz0ad` |
| Object storage | `br-autumn-math-bdry6p1z` | `br-purple-salad-bdimc380` |

How it fits together:

- The Neon project is `green-waterfall-56335696`. `homolog` is a Neon **branch** of the same database, not a second project. It shares the role password and storage credentials with `production`; only the hostnames differ. `neon.ts` exempts it from the 7-day expiry applied to other new branches.
- Vercel has one set of environment variables, the production ones. `src/lib/deploy-env.ts` swaps the hostnames above when `VERCEL_GIT_COMMIT_REF` is `homolog`, and throws if the result does not point at the homolog database. If the Neon branch is ever recreated, update the ids at the top of that file and in the table above.
- `scripts/ci.mjs` (the Vercel build command) runs `payload migrate` for production and for `homolog`. Preview deployments of any other branch share the production database, so they build without migrating.

Rules for changes:

- Do schema and CMS work on a branch cut from `homolog`, merge it into `homolog` through a PR, check the homolog preview deployment, then open a PR from `homolog` into `main`. Merging into `main` runs the pending migrations against production.
- Never point a migration, seed, test run or `next dev` with schema push at the production database to try something out. Integration and e2e tests create and delete records.
- Check which database the local `.env` targets before running anything that writes: `neon checkout homolog` points it at staging, `neon checkout production` at production. Both commands rewrite `DATABASE_URL` and the `AWS_*` variables.
- Keep `PAYLOAD_DB_PUSH=false` when `.env` targets either Neon branch and change the schema through migrations (`npm run payload -- migrate:create <name>`, then `migrate`). Schema push leaves a `dev` row in `payload_migrations` that makes the next deploy hang on an interactive prompt.
- `migrate:create` asks interactive "create or rename?" questions when tables or enums are both added and removed; it needs a terminal.

## Branching and releases

The full process is in `GITFLOW.md`. Follow it; do not improvise another flow.

- Never commit directly to `main` or `homolog`. Start every task on a branch cut from an up-to-date `homolog`, named `<type>/<kebab-summary>` in Portuguese (`feat/historia-paroquia`, `fix/menu-mobile`). The only direct commit allowed is the version bump `chore(release): vX.Y.Z` on `homolog`.
- Commit messages follow Conventional Commits (`feat(cms): ...`, `fix(forms): ...`), as in the existing history. PR titles to `homolog` follow it too, because they are squash-merged.
- Work branch → `homolog`: PR, squash merge. `homolog` → `main`: PR titled `release: vX.Y.Z`, **merge commit only** (squash or rebase makes the two branches diverge).
- Previews of work branches use the production database and skip migrations, so a branch with schema changes is validated only after it lands on `homolog`.
- Tags and releases are automatic (`.github/workflows/release.yml` + `scripts/release.mjs`): a successful Vercel preview deploy of `homolog` creates `vX.Y.Z-rc.N` and a pre-release; a successful production deploy of `main` creates `vX.Y.Z`, the final release with notes in Portuguese, and fast-forwards `homolog` to `main`. Do not create these tags by hand.
- Versions follow SemVer from the commit types since the last final tag: `feat!`/`BREAKING CHANGE` → major, `feat` → minor, anything else → patch. To force a higher number, bump `package.json` on `homolog` with `npm version <level> --no-git-tag-version`.
- CI (`.github/workflows/`): `Lint`, `Testes` and `Título do PR` must pass; `Segurança` (Trivy, SonarQube Cloud) only reports.
- Hotfixes: `hotfix/*` from `main`, PR to `main`, patch release, then merge `main` back into `homolog`.
- Do not push, open PRs, merge, tag or publish releases unless the user asks for that step.

## Media storage

Media files live in the Neon bucket `uploads`, which must be `public_read` on every branch the site runs on. Payload's `url` for a media document is the bucket's public address (`publicMediaURL` in `src/payload.config.ts`), so pages and the Vercel image optimizer read files straight from storage, not through the Payload function. `/api/media/file/<name>` still works for links shared earlier.

- A bucket's access level cannot be changed after creation, and `neon config apply` does not change it on an existing bucket. To make a private `uploads` public: copy its objects to a temporary bucket, check both listings match, empty and delete `uploads`, recreate it with `neon bucket create uploads --access-level public_read --branch <branch>`, copy the objects back, check again, then delete the temporary bucket.
- Since 2026-12-04, `uploads` is `public_read` on both `production` and `homolog`. A new Neon branch inherits it from its parent.

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
