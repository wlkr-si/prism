# Static UI gallery releases

**November 11 gallery update:** source `2dedd50f8f4b9d4cd48fd7507ea9340cd1f54982`, Worker version `d14f504d-7baa-4510-869e-53bc9d4e0846`. The canonical family badge and current studio/source links passed phone and manual-theme checks. All 15 registry endpoints on `ui.wlkr.si` matched its build receipt. These are dated receipts; `/build-info.json` is authoritative for the exact live source commit after later releases.


**October 23 component release:** `5d31d9d4c70c20700ff08c3ac140b6496eae0d6d` (eleven original components, typography, and theme; 13 items), published on 2026-10-23. Cloudflare deployment `7e09fe49-e884-4c5c-a39f-82da926bb840` serves Worker version `08d0a08d-520d-4bb5-81ab-cf2b1e3c5208` at 100%, created `2026-10-23T22:38:17.188635Z`. The approved Soft combobox, source-panel, and disclosure changes are live. All 45 checked public files, including the 15 registry JSON URLs, match the export and build receipt. See [verification](verification.md) for public installation and browser acceptance.

Previous recovery release: source `2935308d0e1a68df26bbba95a6cadcf38bf8719f`, Worker `48754c13-30e6-42d4-8421-03c97810b48a`, deployment `69a3b1e9-256a-4b3b-8cd0-5bb3f8531aa4`. Earlier source `6c34da775eb20b62b4352a360586d100b62399df` and its receipts remain in the historical verification record. The commands below describe repeat releases; later publishing requires its own authorization.

The site is a Next.js static export. Server components read original source at build time; all browser interactions run in the exported client assets. No Next.js server, adapter, secret or component service is required. One small Worker script answers under `/prism` and nowhere else.

## Two hosts, one Worker

`ui.wlkr.si` is the Worker's own domain. `wlkr.si` belongs to the studio website's Worker, and a zone route for `wlkr.si/prism*` sends only those requests here. `www.wlkr.si/prism*` needs a route of its own for the forward to work. Routes are made once, by hand, outside this repository, and before the first release that has the pages: see [First Prism release](#first-prism-release).

- **Everything a `/prism` page loads sits under `/prism/`,** because the rest of `wlkr.si` is another Worker. `assetPrefix` is `/prism`, and `scripts/prism-export.mjs` moves `out/_next` to `out/prism/_next` after the build. The `ui.wlkr.si` pages load the same files from there. Links between the pages are plain links, so no client navigation files are fetched. `pnpm release:check` fails when a `/prism` page points at any other path on its own host.
- **The script** is `worker/index.ts`. It runs for `/prism`, `/prism.md` and `/prism/*`, except `/prism/_next/*` (`run_worker_first` in `wrangler.jsonc`). It answers `Accept: text/markdown` with the page's Markdown when that is asked for by name and not ranked below HTML, adds `Vary: Accept` and a `Link` to the Markdown, sets `no-transform` so the bytes match the receipt, and sends `www.wlkr.si` to `wlkr.si`. Unknown addresses under `/prism` get `out/prism/404.html`. Every other address is served as a plain file, without the script.
- **One Markdown file for each page,** in `content/prism/`. The web page and its `.md` twin are both made from it at build time. `lib/prism/links.ts` holds the addresses that change, and `values/tokens.ts` fills the values page.
- **The receipt** has a SHA-256 for every page and twin in `prismSha256`, and the hosts they are checked on in `prismHosts`. Both lists come from `lib/prism/pages.ts`. A new page needs a line there, its Markdown file and a route in `app/prism/`. Every release, baseline and rollback is checked on every host in `prismHosts`, which is `ui.wlkr.si` and `wlkr.si`. A list without `wlkr.si` is allowed, and the release then says that `wlkr.si` was not checked.

## First Prism release

The routes come first. Until the release, `wlkr.si/prism` is a 404 either way, so nothing a visitor sees changes.

| Step | How to undo it |
| --- | --- |
| 1. Make the routes `wlkr.si/prism*` and `www.wlkr.si/prism*` to `wlkr-ui`, while the old version is live. | Delete both routes. |
| 2. Merge the pull request. This publishes nothing. | Revert the merge. |
| 3. Run `pnpm run deploy` in `web/`. It checks both hosts, and puts the previous version back by itself when a check fails. | Roll `wlkr-ui` back to the previous version it printed, with `pnpm exec wrangler versions deploy <previous version>@100 --name wlkr-ui`. `/prism` is a 404 again. The routes can stay for the next try, or go. |
| 4. Check that `https://www.wlkr.si/prism` forwards to `https://wlkr.si/prism`. The release does not check this. | If only this is wrong, fix or delete the `www` route. The rest keeps working. |

**To take the `wlkr.si` route away later, change `prismHosts` first.** Remove `https://wlkr.si` from it in `lib/prism/pages.ts`, release while the route is still there, then delete the routes. Each release starts by checking the live version on the hosts in its own receipt, so without the route it refuses to start. If the route is already gone, put it back, then do it in this order.

## Deployment boundary

- Cloudflare account: `78085b86e0696bb88ab5c8d376402ea2`.
- New standalone Worker: `wlkr-ui`.
- Gallery and installation namespace: `https://ui.wlkr.si`.
- Prism pages: `https://wlkr.si/prism`, through the zone route `wlkr.si/prism*`.
- Domain mappings and routes are managed separately from code deployment. `routes` is intentionally omitted from Wrangler configuration, so publishing code preserves those mappings. The studio project registry owns the canonical domain mapping.
- Asset directory: `out/`, produced by `pnpm build`.
- Unknown paths return the nearest exported 404 page; HTML paths drop trailing slashes.
- `workers.dev` and version preview URLs are disabled.
- Compatibility date `2026-10-07` matches the runtime bundled with the pinned Wrangler version; neither the assets nor the script require later runtime behavior.

Source is published to `wlkr-si/prism`; the web project is its `web/` folder and the official starter is preserved as the `upstream` remote. Run every command on this page from `web/`.

## Prepare

Use the authenticated Wrangler CLI in this checkout. The pinned dev dependency is Wrangler 4.145.0. Keep authentication in the existing process environment or normal CLI storage; never write credentials into source. The studio uses its existing API token at runtime.

```sh
pnpm install --frozen-lockfile
pnpm deploy:check
```

This rebuilds the current catalog and static website, then runs `wrangler deploy --dry-run`. It does not publish. Preview the exported output locally with `pnpm start --port 3100`.

Before publishing, confirm that Cloudflare maps `ui.wlkr.si` to `wlkr-ui`. Review and commit source, configuration, lockfile, and generated registry JSON. Local `.wrangler/`, `out/`, `.next/`, and screenshots remain ignored.

## Publish

```sh
pnpm run deploy
```

The guarded release command inherits the caller's existing Wrangler environment and normal CLI authentication. It does not read, save, or print tokens, install tools, or change domain configuration. The pinned Wrangler is invoked through `pnpm exec`. The Worker name is fixed to `wlkr-ui`; the release script verifies `ui.wlkr.si`.

`pnpm run deploy` now performs this sequence:

1. Acquire an exclusive local Git lock, then run `release:check` (build, lint, TypeScript, clean generated registry, and exported-file checks).
2. Validate the local receipt against the source commit (the last commit that touched `web/` or `values/`), the complete catalog, all local registry bytes, the required page and social preview digests, and every Prism page and its Markdown twin. Capture the current deployment ID and its single version serving 100% of traffic. Refuse split/unknown traffic.
3. Before any upload, verify the existing exact public receipt and every recorded registry, page, and image SHA-256 hash on `ui.wlkr.si`, and every recorded Prism page and twin on each host in the receipt's `prismHosts`. A receipt from before 0.46.0 has no Prism pages, and is checked against what it does record. Recheck that the captured deployment has not changed. This snapshot is the rollback baseline.
4. Upload the candidate without activating it. Read its version ID from pinned Wrangler's output, then recheck the original deployment ID immediately before activation. Activate only that candidate at 100%, using a unique `ui-release:<run ID>` deployment message.
5. Require the active deployment's version and unique message to match this run. Verify the entire exact candidate receipt (including source commit and build time), every registry, page, and image hash on `ui.wlkr.si`, every Prism page and twin on its hosts, that each of those pages answers `Accept: text/markdown` with its twin on each host, and receipt stability after the hash checks. Recheck the deployment ID before accepting success.
6. On upload/activation/verification failure, reconcile provider state first. If the original deployment remains, verify that baseline and leave traffic alone. If activation is delayed or its outcome uncertain, fail with IDs/marker for inspection; do not blindly retry.
7. If the current deployment is provably this run's candidate, recheck its exact deployment ID immediately before restoring the captured previous version to 100%. Use a unique `ui-restore:<run ID>` marker. Reconcile even a failed restore CLI response, then verify the restored exact receipt and all baseline asset hashes on `ui.wlkr.si` and the final deployment ID. A release that needed restoration still exits unsuccessfully, with the verified restore IDs.

No rollback is attempted when ownership is uncertain, provider state cannot be read, or another deployment is observed. An unchanged version with a **different deployment ID** counts as a conflict too. Failed or unverified rollback is explicitly reported with candidate/prior IDs and a request to inspect current state. The command never blindly retries a traffic mutation.

Each public GET times out after five seconds. Verification uses at most four concurrent requests, twenty full sweeps, and three seconds between sweeps. It bypasses browser caches and adds a per-run query string. Each provider CLI operation is bounded to two minutes, except the asset upload, which has ten (a release that adds many pages uploads hundreds of files); the local release check has a ten-minute process timeout. Network checks compare bytes rather than browser screenshots. They do not replace interaction or consumer-installation acceptance after component changes.

The local lock is resolved using `git rev-parse --git-path wlkr-ui-release.lock` and records its PID/start time without credentials. It is removed on ordinary success or failure. After a killed process or machine failure, inspect the recorded process and provider deployment before removing a confirmed stale lock. Do not remove a lock held by a running release. Locks serialize cooperating releases in this checkout; separate clones and dashboard/CLI publishers are not locked.

**Concurrency limitation:** Wrangler 4.145.0 provides no conditional/compare-and-swap deployment or rollback operation. The script checks immediately before and after writes, stops on observed conflicts, and refuses uncertain recovery. An external publisher can still race between the final read and Cloudflare's unconditional write. This is not atomic protection across publishers: coordinate external writers during a release. A hard process termination can also prevent automatic recovery; use the printed prior/candidate version and unique marker to reconcile before acting.

On success the command prints the source commit, candidate version/deployment, previous version/deployment, and verified hosts. `out/build-info.json` records the source, build time, and hashes. New candidates require page hashes for `/`, `/pixels`, and `/contrast`, plus three social preview hashes, computed from the export uploaded by Wrangler. The canonical `/pixels` response and its `/pixels/` and `/pixels.html` aliases receive a scoped `Cache-Control: no-transform` directive to preserve exact HTML bytes; other asset cache rules are unchanged. Older baseline receipts have no page digest and are intentionally checked against their exact receipt and registry only. Baseline and restoration verify the focused page whenever its receipt declares that digest. An upload that never activates can leave an unused version at Cloudflare; the script does not delete versions. This script manages code versions only; routes, DNS, aliases, billing, permissions, secrets and bound data are outside its scope.

Run the release gate without publishing or authenticating:

```sh
pnpm release:check
```

It requires `web/` and `values/` to be committed (changes elsewhere in the repository do not block it), removes `out/` and the build cache first so a stale stylesheet cannot ship, then builds the registry and static site, lints, type-checks, and confirms that generated registry files match what is committed and that every expected export exists. It makes no Cloudflare or public-host requests.

## Verify the public release

1. Open `https://ui.wlkr.si` over HTTPS and confirm the gallery and interactive previews render.
2. Confirm `/registry.json`, `/r/registry.json`, and every `/r/{name}.json` endpoint listed in that catalog return valid JSON. Compare their bytes with the generated files in this committed checkout and the SHA-256 values at `/build-info.json`. Registry and build-info responses use revalidation headers.
3. In a fresh React/Tailwind/shadcn consumer, configure `"@wlkr": "https://ui.wlkr.si/r/{name}.json"`. Install every original and both style items using `pnpm dlx shadcn@latest add @wlkr/copy-command @wlkr/async-action @wlkr/filter-list @wlkr/pixel-object @wlkr/wlkr-loader @wlkr/page-intro @wlkr/index-row @wlkr/text-link @wlkr/theme-toggle @wlkr/footer-controls @wlkr/github-star @wlkr/typography @wlkr/theme`.
4. Mount the installed components, build the consumer, and inspect browser rendering. Check both the registry and the existing apex website; no website migration is part of this release.
5. Only after successful public verification, update README release status and append exact release evidence to `docs/verification.md`.

## Recovery

For a later release, use Cloudflare's previous deployment/version to roll back **only** `wlkr-ui`, then verify the public registry artifacts again. The first release has no earlier Worker version to restore. Never use the starter Git remote as a deployment destination.

References: [Next.js static exports](https://nextjs.org/docs/app/guides/static-exports), [Cloudflare static assets](https://developers.cloudflare.com/workers/static-assets/), and [Wrangler configuration](https://developers.cloudflare.com/workers/wrangler/configuration/).

## Source repository

The public source repository is [wlkr-si/prism](https://github.com/wlkr-si/prism). `upstream` preserves the official registry starter. Pushing reviewed source is separate from deployment and does not authorize a Worker or website release.

## Managed studio domain

The `ui.wlkr.si` domain was attached with the studio website's `wlkr app add ui --target worker:wlkr-ui --project ui --public` command. Its ownership receipt is maintained in the studio app registry.

Manage domain changes through the studio registry. Worker-version rollbacks restore code independently of DNS and domain mappings.

Cloudflare [documents](https://developers.cloudflare.com/workers/wrangler/configuration/#routes-and-domains) that omitting both `route` and `routes` leaves route management outside Wrangler. The source config deliberately follows that model so separately managed aliases survive code releases.

## Release receipts

The receipt's `sourceCommit` is the last commit that touched `web/` or `values/`, so work elsewhere in the repository neither blocks a release nor makes a build stale. Naming it needs full history, and `pnpm run deploy` refuses a shallow clone.

New candidates require hashes for `/`, `/pixels` and `/contrast`, plus the existing registry and three social previews. Receipts from before 0.39.0 also list `/animation`. Historical one-, two- and three-page receipts remain valid for baseline and rollback verification; a new candidate missing a page is rejected. Verification still compares exact source, build time and bytes on `ui.wlkr.si`, with up to twenty sweeps separated by three seconds to allow propagation. Receipt mismatch errors identify the expected and observed revisions and build times. No write or rollback ownership guard is relaxed.
