# Accounts at xl.somi.city

The hosted studio no longer has one passcode for everyone. Each client signs in
with their own account, by Google or by a link sent to their email, and gets
their own history and their own daily runs. Somi's account is the admin. Written
28 Nov 2026.

The code is in [`server/somi-auth.ts`](../../server/somi-auth.ts) (the door),
[`server/somi-accounts.ts`](../../server/somi-accounts.ts) (limits and payments)
and [`server/somi-door.ts`](../../server/somi-door.ts) (the page). The tests are
in [`test/somi-auth.test.ts`](../../test/somi-auth.test.ts).

## How it works

- **Supabase Auth, no supabase-js.** The server runs the PKCE flow itself with
  plain HTTP calls to Supabase. The studio still has no build step and no new
  dependency.
- **The session lives in two HttpOnly cookies.** `xl_at` holds the access token and
  `xl_rt` the refresh token. No script on the page can read either. The server
  checks the access token's signature on every request against the project's
  JWKS (ES256 or RS256), or against `SUPABASE_JWT_SECRET` on a legacy HS256
  project. When the token expires, the server spends the refresh token once and
  sets the new pair.
- **The admin flag is set by Supabase, not by the browser.** It is
  `app_metadata.xl_admin`, inside the signed token. Only the service role can
  write `app_metadata`, so no user can make themselves an admin.
- **History is per account.** Each run belongs to the Supabase user id that
  started it. A client sees, downloads, cancels and deletes only their own runs.
  The admin sees all of them.
- **Limits are per account per UTC day.** The free plan's limit is
  `XL_RUNS_PER_DAY` (5 if unset). Counts are kept in `usage.json` next to the
  history, in the `freefield-web` volume. The studio-wide caps still apply to
  everyone except the admin: `FREEFIELD_MAX_RUNS_PER_DAY` across all accounts,
  and `FREEFIELD_MAX_ACTIVE` runs at once. The admin is held only by
  `FREEFIELD_MAX_ACTIVE`, because one GPU can only run so much at a time.
- **Payments are a stub.** `Billing` has two methods: `plan()` decides an
  account's allowance, and `checkout()` will start a purchase. `NoBilling`, the
  only implementation, puts everyone on the free plan, and
  `POST /api/account/checkout` answers 501 *"Los pagos todavía no están
  disponibles"*. The top bar shows no buy button until a provider exists. Adding
  one means a new class behind those two methods and nothing else.
- **Without `SUPABASE_URL` nothing changes.** Locally there is no door. A pod of
  your own keeps upstream's passcode. When accounts are on, the passcode is
  ignored.

What the client sees: the same small light card as before, now with *Continuar
con Google* as the outlined button and an email field with the filled button,
*Mandarme el enlace*. After sending, the card reads *Revisa tu correo*. Inside
the studio, a person icon in the top bar shows the email, the plan, the runs
left today, and *Salir*. For the admin, that menu also lists the day's usage
of every account.

## Setting it up

Marked **Owner** where only Somi can do it.

### 1. The Supabase project

1. **Owner:** create a project at supabase.com, or reuse one of Somi's. Settings,
   API: copy the **Project URL** and the **publishable (anon) key**.
2. Signing keys: new projects sign with asymmetric keys and need nothing more.
   A project still on the legacy JWT secret also needs that secret, as
   `SUPABASE_JWT_SECRET`.

### 2. Where links come back

In Authentication, URL Configuration:

- **Site URL:** `https://xl.somi.city`
- **Redirect URLs:** `https://xl.somi.city/auth/callback`, plus
  `http://127.0.0.1:3000/auth/callback` to try it on the workstation.

### 3. Google

1. **Owner:** in Google Cloud, create an OAuth client of type Web application.
   Authorised redirect URI: `https://<project>.supabase.co/auth/v1/callback`.
   Set the consent screen's app name to SOMI XL.
2. In Supabase, go to Authentication, Providers, Google: enable it and paste the
   client ID and secret.

### 4. Email

1. **Owner: set up custom SMTP** (Authentication, Emails, SMTP settings), for
   example from Somi's transactional email provider. Supabase's built-in
   sender is rate-limited and only delivers to the project team's own
   addresses, so clients would never get a link without this.
2. **Change the Magic Link and Confirm signup templates** so the link works on
   any device. Replace the `{{ .ConfirmationURL }}` link with:

   ```
   {{ .SiteURL }}/auth/callback?token_hash={{ .TokenHash }}&type=email
   ```

   With the default template the link still works, but only in the browser
   where it was asked for, because it uses PKCE. Someone who asks on a laptop and
   opens the email on a phone gets *"Abre el enlace en el mismo navegador"*.
   Spanish wording for both templates is a five-minute job for whoever owns
   Somi's copy.

### 5. Who can sign up

Anyone with a Google account or an email address can create an account, and
gets the free plan's runs. To close sign-up, turn off "Allow new users to sign
up" in Authentication, Sign In / Providers, and invite clients from the Users
page instead. The per-account and studio-wide caps hold either way.

`/herramientas` (and `robots.txt`, `sitemap.xml`) is the one exception to the
door: three free tools that need no account, with their own limits, whose
"Crea tu cuenta" button sends people here (server/somi-tools.ts).

### 6. Somi as admin

**Owner**, in the SQL editor, with Somi's own address:

```sql
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"xl_admin": true}'
where email = 'SOMI_EMAIL_HERE';
```

The flag reaches the studio on the next token, within the hour, or at once
after signing out and in again. To give one client their own daily allowance
without a payment provider:

```sql
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"xl_runs_per_day": 50}'
where email = 'client@example.com';
```

`0` blocks an account without deleting it.

### 7. The Modal secret, and deploy

**Owner**, in their own terminal:

```
modal secret create somi-xl-auth SUPABASE_URL=https://<project>.supabase.co SUPABASE_ANON_KEY=<publishable key>
```

Add `SUPABASE_JWT_SECRET=...` only for a legacy project. `infra/web_app.py`
now reads `somi-xl-auth` in place of `freefield-demo`, and sets
`XL_SITE_URL=https://xl.somi.city` and `XL_RUNS_PER_DAY=5`. Override either at
deploy time, the same way as the other limits. Then deploy the web app as
before (`docs/somi/hosting.md`, step 4). This needs approval: it changes what
clients see.

To try it on the workstation first, put the same values in `.env` with
`XL_SITE_URL=http://127.0.0.1:3000` and run `npm run serve`.

## Checked, and not yet checked

Checked on 28 Nov 2026, without a real Supabase project: 18 tests, most of them starting the real
server against a fake Supabase Auth (ES256 keys, PKCE, refresh, verify,
logout). They cover the door, Google's redirect, the magic link, the
`token_hash` link, a link opened in another browser, an expired link, rate
limiting, a refresh shared by parallel requests, a spent refresh token, Supabase out of reach during a refresh, a forged
admin flag, per-account history, the daily limit, the admin's exemptions, the
payment stub, signing out, and a cross-site form. The card was checked in a
browser, signed out and with an admin session.

Not checked until the project exists: a real Google sign-in, a real email
arriving and opening on a phone, the rewrite carrying `/auth/callback` through
xl.somi.city, and the cookie size for a Google account with a long name and
avatar URL. That last should stay well under 4 KB.

## Runs from before accounts

Runs started behind the passcode belong to the old per-browser visitor ids, so
no account owns them. The admin still sees them all. Clients do not.
