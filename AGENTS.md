## This is SvelteKit 3, with Svelte 5 runes

It differs from SvelteKit 2 in ways that are easy to get wrong. Check `node_modules/@sveltejs/kit/types/index.d.ts` before relying on memory.

- Config is in `vite.config.ts` (`sveltekit({ ... })`). There is no `svelte.config.js`.
- `$lib` is gone. Import from `#lib/...` (set in `package.json` `imports`), with the file extension: `#lib/money.ts`, `#lib/components/Bar.svelte`.
- `$app/environment` is `$app/env`, and `$app/stores` is gone: use `$app/state`.
- Environment variables are declared in `src/env.ts` and read from `$app/env/public`.
- `invalidateAll` is `refreshAll`. `Handle` comes from `@sveltejs/kit/hooks`.
- Anything under a `server` folder, such as `src/lib/server`, can only be imported by server code.

## How forms work here

Every form uses the `Form` class in `src/lib/forms.svelte.ts`: it works without JavaScript, keeps what people typed when the connection drops, and refreshes the page's data after it succeeds. Each form sends a hidden `form` field with its key, and actions answer through `refuse` / `answer` / `finish` in `src/lib/server/forms.ts`, so the answer reaches the right form. The demo passes a `local` action instead, which never touches the server.

## Deploying

`npm run deploy` runs `scripts/deploy.mjs`, which builds with `@sveltejs/adapter-cloudflare` and publishes with Wrangler. Wrangler needs Node 22.19 or newer.

A plain `vite build` uses `.env.local` over `.env.production.local`: the adapter copies `.env.local` into the environment, and Vite lets the environment win. So the deploy script passes the hosted values to the build itself, and checks the build for them before publishing. Don't deploy with a bare `vite build && wrangler deploy`.
