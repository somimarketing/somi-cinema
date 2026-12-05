import type { CSSProperties } from "react";

export type PaletteKey = "arena" | "salvia" | "coral" | "medianoche";
export type FontKey = "editorial" | "moderna" | "clasica";
export type RadiusKey = "recto" | "suave" | "redondo";

type Palette = {
  label: string;
  vars: Record<string, string>;
};

export const palettes: Record<PaletteKey, Palette> = {
  arena: {
    label: "Arena",
    vars: {
      background: "#f6f1ea",
      foreground: "#241f1b",
      card: "#fffdf9",
      "card-foreground": "#241f1b",
      primary: "#a9502e",
      "primary-foreground": "#fffdf9",
      secondary: "#ece3d6",
      "secondary-foreground": "#241f1b",
      muted: "#ece3d6",
      "muted-foreground": "#6f655b",
      accent: "#ece3d6",
      "accent-foreground": "#241f1b",
      border: "#e2d7c8",
      input: "#e2d7c8",
      ring: "#a9502e",
      "art-1": "#ead2b6",
      "art-2": "#cf8a62",
      "art-3": "#8c4a30",
      "art-4": "#f3e6d4",
    },
  },
  salvia: {
    label: "Salvia",
    vars: {
      background: "#eef1ea",
      foreground: "#1c241f",
      card: "#f8faf6",
      "card-foreground": "#1c241f",
      primary: "#2e4a3a",
      "primary-foreground": "#f8faf6",
      secondary: "#dfe6d8",
      "secondary-foreground": "#1c241f",
      muted: "#dfe6d8",
      "muted-foreground": "#5b6860",
      accent: "#dfe6d8",
      "accent-foreground": "#1c241f",
      border: "#d2dbca",
      input: "#d2dbca",
      ring: "#2e4a3a",
      "art-1": "#c3d3b9",
      "art-2": "#83a08a",
      "art-3": "#2e4a3a",
      "art-4": "#e4ebdc",
    },
  },
  coral: {
    label: "Coral",
    vars: {
      background: "#fff6f1",
      foreground: "#2b1712",
      card: "#ffffff",
      "card-foreground": "#2b1712",
      primary: "#2b1712",
      "primary-foreground": "#fff6f1",
      secondary: "#ffe5d8",
      "secondary-foreground": "#2b1712",
      muted: "#ffe5d8",
      "muted-foreground": "#7a5a50",
      accent: "#ffe5d8",
      "accent-foreground": "#2b1712",
      border: "#f6d5c6",
      input: "#f6d5c6",
      ring: "#e8573b",
      "art-1": "#ffc4ab",
      "art-2": "#f48a6b",
      "art-3": "#e8573b",
      "art-4": "#ffe4d6",
    },
  },
  medianoche: {
    label: "Medianoche",
    vars: {
      background: "#141414",
      foreground: "#f3efe9",
      card: "#1d1d1d",
      "card-foreground": "#f3efe9",
      primary: "#f3efe9",
      "primary-foreground": "#141414",
      secondary: "#262626",
      "secondary-foreground": "#f3efe9",
      muted: "#232323",
      "muted-foreground": "#a19b93",
      accent: "#262626",
      "accent-foreground": "#f3efe9",
      border: "#2d2d2d",
      input: "#2d2d2d",
      ring: "#d9b98f",
      "art-1": "#2b2622",
      "art-2": "#6e5846",
      "art-3": "#d9b98f",
      "art-4": "#201d1a",
    },
  },
};

export const fontPairs: Record<FontKey, { label: string; display: string; body: string }> = {
  editorial: {
    label: "Editorial",
    display: '"Fraunces Variable", Georgia, serif',
    body: '"DM Sans Variable", system-ui, sans-serif',
  },
  moderna: {
    label: "Moderna",
    display: '"Bricolage Grotesque Variable", system-ui, sans-serif',
    body: '"Manrope Variable", system-ui, sans-serif',
  },
  clasica: {
    label: "Clásica",
    display: '"Cormorant Garamond Variable", Georgia, serif',
    body: '"Work Sans Variable", system-ui, sans-serif',
  },
};

export const radii: Record<RadiusKey, { label: string; value: string }> = {
  recto: { label: "Rectas", value: "0rem" },
  suave: { label: "Suaves", value: "0.75rem" },
  redondo: { label: "Redondas", value: "1.5rem" },
};

export type ThemeProps = {
  paleta: PaletteKey;
  tipografia: FontKey;
  esquinas: RadiusKey;
};

export function themeStyle({ paleta, tipografia, esquinas }: ThemeProps): CSSProperties {
  const palette = palettes[paleta] ?? palettes.arena;
  const fonts = fontPairs[tipografia] ?? fontPairs.editorial;
  const radius = radii[esquinas] ?? radii.suave;
  const style: Record<string, string> = {
    "--radius": radius.value,
    "--xl-font-display": fonts.display,
    "--xl-font-body": fonts.body,
  };
  for (const [key, value] of Object.entries(palette.vars)) {
    style[`--${key}`] = value;
  }
  return style as CSSProperties;
}
