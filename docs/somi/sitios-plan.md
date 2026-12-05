# Sitios: the builder today, and what a paid product needs

Sitios is the SOMI XL website template builder: a buyer picks a template, edits it
block by block, and publishes it. This is the only Sitios plan. Written 28 Nov 2026
from the code in `sitios/`, the Vercel team Somi City as read that day, and the public
pages of marvida.somi.city.

Efforts are rough ranges in working days for one developer, and they are guesses.
Anything else that is a guess says so.

## 1. The builder as it is now

### Stack

| Part | Version | Role |
| --- | --- | --- |
| Next.js | 16.4 | App and routes, all prerendered static |
| React | 19.3 | UI |
| Puck (`@puckeditor/core`) | 0.24.2 | The block editor and the renderer |
| shadcn/ui on Radix (`radix-ui`) | 1.8 | Editor and site UI components |
| Tailwind CSS | 4.3 | Styles |
| Fontsource | 5.3 | The six site fonts, self-hosted from `node_modules` |

Licenses for every package and font are in [`sitios/LICENSES.md`](../../sitios/LICENSES.md).
How to run it is in [`sitios/README.md`](../../sitios/README.md). Both links resolve once PR #3 merges.

### Blocks

Eleven blocks in four categories, as the editor sidebar shows them
(`sitios/src/config/meta.ts`):

| Category | Blocks |
| --- | --- |
| Encabezado | Navegación, Portada |
| Contenido | Cifras, Texto e imagen (`Historia`), Servicios (cards or lines, 2 to 4 columns), Galería (mosaic or grid) |
| Venta | Lista de precios, Preguntas frecuentes, Llamado a WhatsApp |
| Cierre | Ubicación y horario, Pie de página |

Image fields take a link today. `sitios/src/components/site/fields.tsx` marks the
image field as the hook point for a "Generar" action that would write a generated
image URL straight into the block.

### Theme

Set once per page, on the Puck root (`sitios/src/lib/themes.ts`):

- **4 palettes**: Arena, Salvia, Coral, Medianoche.
- **3 font pairings**: Editorial (Fraunces and DM Sans), Moderna (Bricolage Grotesque
  and Manrope), Clásica (Cormorant Garamond and Work Sans).
- **3 corner styles**: Rectas (0), Suaves (0.75rem), Redondas (1.5rem).

### Routes

| Route | What it shows |
| --- | --- |
| `/` | The gallery of templates |
| `/editor` | The Puck editor |
| `/sitio` | The last published site, or the Duna template if nothing was published |
| `/plantilla/duna` | The Duna Café sample template |

### The one template

**Duna Café** (`sitios/src/templates/duna.ts`): a made-up coffee shop and bakery that
uses all 11 blocks, on Arena, Editorial and Suaves.

### Where edits go

Only into the visitor's browser. The editor writes the draft to `localStorage` on
every change, and Publicar writes the same data as the published copy
(`sitios/src/lib/storage.ts`, keys `somi-xl:<slug>:draft` and
`somi-xl:<slug>:published`). There are no accounts, no server, no database and no
domains. A published site exists only in the browser that published it.

### Where it is hosted

Vercel project **`somi-xl-builder`**, team Somi City, latest production deployment
`dpl_CExVjtJ91zz588a87qRMuWJPXBzP`, Node 22. It has only its two `.vercel.app`
addresses and sits behind Vercel Authentication (SSO protection on all deployments),
so only team members can open it. It is **not** on xl.somi.city, which serves the
studio.

### In the repository

- **PR #3**, "Sitios: template builder into the repo": the deployed source, byte for
  byte, brought into `sitios/`, with a lockfile, `LICENSES.md`, and later the favicon
  and `sitios/README.md`.
- Open follow-ups, each its own PR from `sitios-base`: the Duna photos with the
  Servicios and Cifras design fixes, and a phone menu for the Navegación block.
- The studio's top bar already has a **Sitios** section (PR #2), a placeholder with no
  content yet.

## 2. What is missing for a paid product

### Free-site domain

Every published site gets a free Somi address.

**What is there.** somi.city's DNS is on Vercel, with a Vercel-managed wildcard
record (`*`), so any subdomain already resolves to Vercel. Somi's own products already
use named subdomains of it: `www`, `xl`, `crm`, `portal`, `hq`, `wa`, `join`, `beta`
and `marvida`.

**Two patterns:**

| Pattern | For | Against |
| --- | --- | --- |
| `<nombre>.somi.city` | No new domain, DNS is ready | Buyer names share a namespace with Somi's products and need a reserved list. A buyer's content sits on Somi's main domain, so abuse or phishing on one site hits the reputation of somi.city and its mail. |
| `<nombre>.<sites domain>`, a separate apex | Buyer sites are isolated from somi.city: reputation, cookies, mail | One domain to buy and name |

**Proposal.** A separate apex for buyer sites, chosen before launch. Until then,
`<nombre>.somi.city` is acceptable for a closed beta, with a reserved-name list. Either
way the mechanism is the same: one Vercel project serves every published site on a
wildcard domain, and middleware maps the host name to a site in the database and
renders its published Puck data.

**Open questions.** The domain name. Whether a project-level wildcard on somi.city
would catch hosts that other projects already hold: Vercel says explicit domains win
over a wildcard, but that is to confirm on this team before adding it. Rules for
`<nombre>` (length, accents, renames, what happens to the old address).

**Effort.** 2 to 4 days, after the publishing pipeline.

### Custom domains

A buyer connects a domain they already own.

| Approach | How | Verdict |
| --- | --- | --- |
| One Vercel project per buyer site | Create a project and a deployment per site, add the domain to it | Heavy: a build per site, a project per buyer, project limits |
| One multi-tenant project | Add the buyer's domain to the sites project through the Vercel Domains API; the same middleware maps it to the site | **Proposed** |

With the multi-tenant project, the flow is: the buyer types the domain, the API adds it
to the project and returns the DNS records to set (a CNAME for a subdomain, an A record
for an apex), the builder shows them in Spanish and checks verification until it
passes, and Vercel issues the SSL certificate itself.

**Open questions.** The domains-per-project limit on Somi's Pro plan (to confirm on
Vercel's limits page). Apex and `www`: which one is primary, and the redirect. What
happens to the domain when a plan lapses. Whether Somi ever sells domains (not proposed
here).

**Effort.** 3 to 6 days, after the free-site domain.

### "Hecho con Somi XL" badge

On free sites, removable on paid plans.

**Proposal.** A small fixed line or pill at the very end of the page, under the
footer, reading "Hecho con Somi XL" and linking to the Sitios landing page (URL to
decide). The renderer adds it from the site's plan in the database, outside the Puck
data, so it is not a block and cannot be deleted or hidden in the editor. A paid plan
turns it off on the next render, with no republish.

**Open questions.** Exact placement and wording, the link target, `rel` on the link.

**Effort.** 0.5 to 1 day, once plans exist in the database.

### ES and EN

Bilingual sites.

**Two ways to store it:**

| Way | For | Against |
| --- | --- | --- |
| One Puck document per locale, the EN copy made from ES on first enable | Fields stay plain text; Puck is used as it is | Adding or moving a block in one language does not move it in the other |
| One document, every text field holding `{ es, en }` | One structure for both | Every text field becomes a custom field; a larger change to all 11 blocks |

**Proposal.** One document per locale for the first version, served at `/` (ES) and
`/en` (EN), with `lang` on `<html>`, `hreflang` alternate links in the head, and a
language switch as a field of the Navegación block. A site with one language shows no
switch.

**Open questions.** Which storage way. Whether the editor offers a translation helper
(nothing is proposed here). Whether the editor interface itself ever needs English: per
house rule, everything an editor user sees is in Spanish.

**Effort.** 4 to 8 days.

### Reservations block

A block that connects Somi's existing reservations system.

**What marvida.somi.city offers**, read from its public page and the text in its public
scripts on 28 Nov 2026, without logging in or submitting anything:

- It is the Vercel project `marvida-reservations`, also on `reservations.marvida.app`
  and `reservaciones.marvida.app`, for one venue: Marvida Taproom & Kitchen.
- The guest picks party size, then a date (today, tomorrow, the day after, or a
  calendar open for the next 60 days), then a time from the available slots, then an
  optional table preference that is not guaranteed.
- Then name, phone with country code, email, notes (birthdays, allergies, a high
  chair) and an optional promo code.
- A deposit of 200 MXN per person confirms the table and is not refundable; some
  options show "Sin anticipo". Payment opens in a redirect. Today it is a simulation:
  the page says it is a test version and that nothing is charged.
- The confirmation offers an add-to-calendar file and a confirmation email. There is a
  reservation policies sheet, a Spanish and English switch, and a pre-launch feedback
  form.
- The server side is a set of `/api/` routes: availability, reservations, payments,
  promo codes, feedback.
- Its responses carry no `X-Frame-Options` or CSP `frame-ancestors` header, so an
  iframe would load today. Not tested.

**Guess.** It is built for one venue. Nothing public shows a venue id or several
venues.

**Proposal.** Two steps.
1. Now: a "Reservaciones" block with a heading, a short text and a button to the
   venue's reservation URL, with an option to show the flow inline in an iframe. No
   coupling to the reservations code.
2. Later, if the reservations system becomes multi-venue: the block takes a venue id
   and the system renders a widget sized for it.

**Open questions.** Is a multi-venue version planned? Is it sold as an add-on to a
site? Who sets up a new venue's slots, deposit and payment account?

**Effort.** Step 1: 1 to 2 days. Step 2: unknown; most of it is work on the
reservations system, not the builder.

### Known prerequisites

| Prerequisite | What it is | Effort |
| --- | --- | --- |
| Database and accounts | Sites, drafts, published versions, plans and domains move from `localStorage` to a database. One login across the studio and the builder, shared with the studio's accounts work (today the studio uses a passcode). | 5 to 10 days, shared |
| Checkout | Mercado Pago or Stripe, to decide. Paying gives the buyer their own copy of the template as a site they own. | 3 to 6 days |
| Publishing pipeline | Publicar writes a version to the database; the sites project renders it by host name. Published sites need their own layout: today the root layout loads the Somi XL Adobe kit on every route, and buyer sites must never carry Segoe UI. | 4 to 8 days |
| "Generar" in the image field | Wire the image field to the studio, per the comment in `sitios/src/components/site/fields.tsx`, so a generated image lands in the block. Needs the login, and a decision on where generated images are stored. | 3 to 5 days |
| Phone menu | The Navegación block on phones. Teammate C's PR. | In progress |
| Favicon | Somi XL icon on every route. In PR #3. | Done |

## 3. Suggested order

**Decide first:**

1. The buyer sites domain: a separate apex, or `somi.city` with a reserved list.
2. The database and the login: one shared with the studio's accounts work, and where it
   lives.
3. Mercado Pago or Stripe.
4. What a free site gets and what a paid plan adds (the badge, a custom domain,
   reservations, ES and EN).

**Then build, in this order:**

1. Database and accounts.
2. Publishing pipeline, with its own layout for buyer sites.
3. Free-site domain.
4. "Hecho con Somi XL" badge.
5. Checkout, with the per-buyer copy of the template.
6. Custom domains.
7. Reservations block, step 1.
8. ES and EN.
9. "Generar" in the image field.

Steps 1 to 4 make a free site real. Step 5 makes it paid. The rest are what paid plans
sell. Rough total for steps 1 to 8, without reservations step 2: about 23 to 45 days.
