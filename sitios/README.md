# Sitios

Sitios is the SOMI XL website template builder. A buyer picks a template, edits it
block by block, and publishes it.

Built with Next.js 16, Puck 0.24 (the block editor), shadcn/ui and Tailwind CSS 4.

## Routes

| Route | What it shows |
| --- | --- |
| `/` | The gallery of templates |
| `/editor` | The Puck editor |
| `/sitio` | The last published site |
| `/plantilla/duna` | The Duna Café sample template |

There is one template so far, Duna Café: a made-up coffee shop with 11 blocks,
4 palettes and 3 font pairings.

## Run it

Needs Node 22.

```sh
cd sitios
npm ci
npm run dev      # development server on http://localhost:3000
npm run build    # production build
```

## Folder layout

| Path | What it holds |
| --- | --- |
| `src/app/` | The routes above |
| `src/config/blocks/` | The block library |
| `src/templates/` | One file per template |
| `src/lib/themes.ts` | Palettes, font pairings and corners |
| `src/lib/storage.ts` | Where edits and publishes are saved |
| `src/components/` | App, site and UI components |
| `public/` | Static files, such as the favicon |

Imports use `@/` for `src/`.

## Where edits are saved

For now, edits and publishes are saved only in the visitor's own browser
(`localStorage`). There are no accounts, no server and no domains yet, so a published
site is visible only in the browser that published it.

## Licenses

Every package and font is listed with its license in [`LICENSES.md`](./LICENSES.md).
