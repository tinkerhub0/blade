# Blade

Shared budgets for events and small groups. Set a budget, let people upload receipts, approve them, and pay people back.

Built with SvelteKit and Supabase (Auth, Postgres, Storage), and runs on Cloudflare Workers.

Blade keeps the record. It never moves money: owners pay from their own UPI or bank app and mark it paid, and donations count once the owner confirms they arrived.

## Run it on your computer

You need Node 22.19 or newer and Docker Desktop.

```bash
npm install
npx supabase start            # prints the local URL and publishable key
cp .env.example .env.local    # paste those two values in
npm run dev                   # http://localhost:3000
```

To fill it with example people and orgs:

```bash
npx playwright install chromium   # first time only, it draws the sample receipts
npx supabase db reset
npm run seed
```

Then sign in as `anjali@example.com` (owner) or `dev@example.com` (member). The password is `blade-demo`.

Emails sent locally show up at http://127.0.0.1:55324. Email confirmation is off locally; turn it on with `auth.email.enable_confirmations` in `supabase/config.jsonc`.

## Put it online

1. Create a project at [supabase.com](https://supabase.com).
2. Create the tables, access rules and receipt storage:

   ```bash
   npx supabase login
   npx supabase link --project-ref <your-project-ref>
   npx supabase db push
   ```

3. In the Supabase dashboard, under **Authentication > URL Configuration**, set **Site URL** to `https://blade.curiousengine.org` (no slash at the end), and add `https://blade.curiousengine.org/**` to **Redirect URLs**.
4. Connect your own email service (SMTP) under **Authentication > Emails**. Supabase's built-in one only delivers to members of your Supabase team, so nobody else could confirm an account or reset a password.
5. Under **Authentication > Email Templates**, paste `supabase/templates/confirmation.html` into **Confirm signup** and `supabase/templates/recovery.html` into **Reset password**. Without this, those links only work in the browser that asked for them. Free projects can only change these once SMTP is connected.
6. Under **Authentication > Rate Limits**, raise sign-ups and sign-ins to 300 and token refreshes to 600. Blade's server signs everyone in from one address, so the default of 30 every 5 minutes is shared by all your visitors.
7. Copy `.env.example` to `.env.production.local` and fill in the hosted project's URL and publishable key. `npm run deploy` builds with this file. `npm run build` and `npm run preview` still use `.env.local` when there is one.
8. Publish to Cloudflare. The address is set in `wrangler.jsonc`.

   ```bash
   npx wrangler login
   npm run deploy
   ```

`npm run preview` runs the same build on Cloudflare's runtime on your computer first.

Don't run the seed script against a live project. It refuses anything that isn't local.

## Who can see what

| | Owner | Member | Anyone, public org | Anyone, invite-only org |
|---|---|---|---|---|
| Budget and transactions | Yes | Yes | Yes | No |
| Receipt files | Yes | Yes | No | No |
| Receipts that were sent back | Yes | Yes | No | No |
| Members' payment details | Yes | Only their own | No | No |
| Owner's UPI ID | Yes | No | Only when donating | No |
| Donations waiting to be confirmed | Yes | No | No | No |

These rules live in the database (`supabase/migrations`), so they hold even if someone skips the website and calls the API directly.

## Where things are

- `supabase/migrations`: tables, access rules, and every function that changes money or membership
- `src/routes/o/[slug]`: an org's pages (overview, review, payouts, members, upload)
- `src/routes/d/[slug]`: the public page, with donations and transactions
- `src/routes/demo`: a demo of the whole app with made-up data. It uses the same screens, but no account or database. Its money rules in `src/lib/demo/data.ts` copy the ones in `supabase/migrations`, so change both
- `src/lib/components`: the screens' parts, shared by the app and the demo
- `src/lib/server/data.ts`: everything the pages read, and `src/lib/server/org-actions.ts`: everything an org's forms do
- `src/lib/money.ts`: amounts are stored in paise, and this is where they become rupees

```bash
npm run typecheck
npm run lint
npm run build
```
