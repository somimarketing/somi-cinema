import { resolve } from "node:path";
import { defineConfig, type Plugin } from "vite";

// SOMI_VISTA=1 construye la vista de la tienda de Somi, servida en xl.somi.city/plantillas/ladera/.
// SITE_URL (por ejemplo https://tusitio.com/) vuelve absoluta la imagen para redes; las redes
// no leen una ruta relativa en og:image. Sin ninguna de las dos, queda relativa.
const vista = process.env.SOMI_VISTA === "1";
const site = (vista ? "https://xl.somi.city/plantillas/ladera/" : process.env.SITE_URL ?? "").replace(/([^/])$/, "$1/");

const ogAbsoluta: Plugin = {
	name: "og-absoluta",
	transformIndexHtml: (html) => (site ? html.replace('content="og.webp"', `content="${site}og.webp"`) : html),
};

export default defineConfig({
	base: "./",
	plugins: [ogAbsoluta],
	define: {
		"import.meta.env.VITE_SOMI_VISTA": JSON.stringify(vista ? "1" : ""),
	},
	build: {
		target: "es2020",
		assetsInlineLimit: 0,
		rollupOptions: {
			input: {
				main: resolve(__dirname, "index.html"),
				privacidad: resolve(__dirname, "aviso-de-privacidad.html"),
				terminos: resolve(__dirname, "terminos.html"),
				notfound: resolve(__dirname, "404.html"),
			},
		},
	},
});
