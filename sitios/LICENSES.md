# Licenses: Sitios

Sitios is the SOMI XL website template builder. Every package and font it ships is
listed here with its license. The versions are the ones pinned in `package.json`; the
full tree of transitive packages is in `package-lock.json`, and each package carries
its own license file inside `node_modules/`.

Nothing here is copyleft for the sites a buyer publishes: the code is MIT, ISC or
Apache 2.0, and the fonts are under the SIL Open Font License 1.1, which allows
embedding them in any website, paid or free, as long as the fonts themselves are not
sold on their own.

## Runtime packages

| Package | Version | License | Source |
| --- | --- | --- | --- |
| Next.js (`next`) | 16.4.6 | MIT | https://github.com/vercel/next.js |
| React (`react`) | 19.3.1 | MIT | https://github.com/facebook/react |
| React DOM (`react-dom`) | 19.3.1 | MIT | https://github.com/facebook/react |
| Puck (`@puckeditor/core`) | 0.24.2 | MIT | https://github.com/puckeditor/puck |
| Radix UI (`radix-ui`) | 1.8.1 | MIT | https://github.com/radix-ui/primitives |
| shadcn/ui (components copied into `src/components/ui/`) | n/a | MIT | https://github.com/shadcn-ui/ui |
| lucide (`lucide-react`) | 1.83.0 | ISC | https://github.com/lucide-icons/lucide |
| class-variance-authority | 0.7.1 | Apache-2.0 | https://github.com/joe-bell/cva |
| clsx | 2.1.1 | MIT | https://github.com/lukeed/clsx |
| tailwind-merge | 3.7.1 | MIT | https://github.com/dcastil/tailwind-merge |

## Build tools

| Package | Version | License | Source |
| --- | --- | --- | --- |
| Tailwind CSS (`tailwindcss`) | 4.3.5 | MIT | https://github.com/tailwindlabs/tailwindcss |
| `@tailwindcss/postcss` | 4.3.5 | MIT | https://github.com/tailwindlabs/tailwindcss |
| TypeScript (`typescript`) | 5.9.3 | Apache-2.0 | https://github.com/microsoft/TypeScript |
| `@types/node`, `@types/react`, `@types/react-dom` | 26.6.11, 19.3.3, 19.3.0 | MIT | https://github.com/DefinitelyTyped/DefinitelyTyped |

## Fonts

All six are self-hosted from Fontsource packages (no request to Google Fonts or any
other font server), and all six are under the SIL Open Font License 1.1
(https://openfontlicense.org). Each package's `LICENSE` file in `node_modules/` holds
the full license text.

| Font | Package | Version | License | Copyright |
| --- | --- | --- | --- | --- |
| Fraunces | `@fontsource-variable/fraunces` | 5.3.0 | OFL-1.1 | 2020 The Fraunces Project Authors (github.com/undercasetype/Fraunces) |
| DM Sans | `@fontsource-variable/dm-sans` | 5.3.0 | OFL-1.1 | 2014 The DM Sans Project Authors (github.com/googlefonts/dm-fonts) |
| Bricolage Grotesque | `@fontsource-variable/bricolage-grotesque` | 5.3.0 | OFL-1.1 | 2022 The Bricolage Grotesque Project Authors (github.com/ateliertriay/bricolage) |
| Manrope | `@fontsource-variable/manrope` | 5.3.0 | OFL-1.1 | 2019 The Manrope Project Authors (github.com/sharanda/manrope) |
| Cormorant Garamond | `@fontsource-variable/cormorant-garamond` | 5.3.0 | OFL-1.1 | 2015 The Cormorant Project Authors (github.com/CatharsisFonts/Cormorant) |
| Work Sans | `@fontsource-variable/work-sans` | 5.3.0 | OFL-1.1 | 2019 The Work Sans Project Authors (github.com/weiweihuanghuang/Work-Sans) |

The editor's own interface (not the sites it builds) uses Segoe UI from the SOMI XL
Adobe Fonts kit, loaded from use.typekit.net and never self-hosted; it is covered by
the Adobe Fonts terms of the SOMI account, not by this repository.
