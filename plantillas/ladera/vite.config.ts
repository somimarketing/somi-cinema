import { resolve } from "node:path";
import { defineConfig } from "vite";

export default defineConfig({
	base: "./",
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
