# Deploying Hanashishou 話匠

Hanashishou is a static Progressive Web App. It is hosted on **Cloudflare Workers with static assets**
on the free plan: there is no Worker script, so every request is a free static-asset request
(checked against Cloudflare's docs, 30 October 2026). Running cost: zero.

Deploys happen through **Workers Builds**: Cloudflare watches the GitHub repository and rebuilds on every push.

## One-time setup (about 5 minutes, in the Cloudflare dashboard)

1. Sign in to the Cloudflare dashboard and open **Workers & Pages**.
2. Choose **Create application**, then **GitHub** (authorise Cloudflare for GitHub if asked).
3. Pick the repository `nagatake-vonhatsune/hanashishou`.
4. Configure the project:
   - **Project / Worker name:** `hanashishou` (must match `name` in `wrangler.jsonc`, or the build fails)
   - **Git branch:** `main`. Work reaches `main` by a push or a merged pull request (see AGENTS.md), so this is the only
     branch to deploy. To check or change it: Worker → Settings → Builds → Branch control.
   - **Build command:** `npm run build`
   - **Deploy command:** `npx wrangler deploy` (the default)
   - Leave the root directory empty and the API token on the default (Cloudflare creates one for you).
5. Choose **Save and Deploy**. When the build finishes, the app is live at
   `https://hanashishou.<your-subdomain>.workers.dev`.

Node.js 22 is pinned in `.node-version`; Workers Builds reads it.

## Testing on your phone

1. Open the workers.dev URL on your phone **while online** and wait a few seconds.
   A small "Ready to play offline" message appears once everything is cached.
2. Install it:
   - **iPhone/iPad (Safari):** Share → Add to Home Screen.
   - **Android (Chrome):** menu → Install app (or Add to Home screen).
   - **Desktop Chrome/Edge:** the install icon in the address bar.
3. Turn on **airplane mode**, open Hanashishou from the home screen, and play an episode through to the
   Evaluator. Try Vocabulary, Random scene and the Framework Library too.
4. On iPhone, speech starts only from a tap: lines are read aloud when you tap Continue, and
   🔊 / 🐢 replay at any time. Use Settings → Test your voice offline to check your voice.

## Updating

Push to the configured branch. Cloudflare rebuilds and deploys. Installed copies notice the new
version and show **Reload** (they never reload mid-scene on their own).

## Fallback

If Cloudflare is ever unavailable, `dist/` (from `npm run build`) can be served by any static host,
for example GitHub Pages.

## Troubleshooting

- **`npm error code ENOENT` … `syscall open` on the first build:** Cloudflare built a branch that has no
  `package.json` (for example `main` before the app is merged). Set the branch under
  **Settings → Build → Branch control**, then push a new commit. **Retry** rebuilds the *same* commit it tried
  before, so it will fail the same way.
- **Build fails with "Worker name does not match":** the Worker must be called `hanashishou`, as in `wrangler.jsonc`.
