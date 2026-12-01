# Imágenes de las plantillas

Todas las fotos de las plantillas son de Pexels, libres para uso comercial y sin atribución obligatoria. Están en WebP, con el lado mayor de hasta 1600 px; los avatares conservan su tamaño original. La excepción es Verda (ejemplo a la medida, no plantilla): sus tres fotos son generadas, según su README. En Torre, la primera foto de las torres (`torre-niebla.webp`) es de Santy; las otras 13 son de Pexels.

| Plantilla | Carpeta | Fotos |
| --- | --- | --- |
| arquitectura-studio | `public/images/` | 25 (`monolito.webp` no se usa en el contenido) |
| despacho-legal | `public/images/` | 11 |
| altiva-corporativa | `img/` | 13: 12 de Pexels con su ID en el README; la portada (`hero.webp`) la mandó el dueño el 1 dic 2026, fuente y licencia por confirmar |
| paleta-mercado-arte | `img/` | 65 |
| odonta | `img/` | 21 (incluye avatares de 160 px) |
| savia | `img/` | 13 (la pera del encabezado se extendió a los lados; la silueta se viró a ámbar) |
| verda | `assets/img/` | 3, generadas (no son de Pexels) |
| torre | `public/images/` | 14 (`torre-niebla.webp` es foto de Santy; las otras 13 de Pexels, con su ID en `credit` de `content/site.config.ts`) |
| orilla | `public/images/` | 26: 24 de Pexels, con su ID en `credit` de `content/site.config.ts` (el retrato del asesor también es de Pexels), graduadas a la luz de la portada; la del encabezado (`acantilados-playa-atardecer.webp`) la dio Santy y también cierra el pie. El logotipo XL de `public/brand/` es de Somi. La portada es además un video de 5 s que también dio Santy, generado con IA (Seedance), en `public/video/`. La foto que aparece detrás de la portada al bajar ("La línea del agua", `amigos-alberca.webp`) la dio Santy el 1 dic 2026; parece un fotograma de cine o TV, fuente y licencia por confirmar |
| salitre | `public/images/` | 20 de Pexels, con su ID en `credit` de `content/site.config.ts` (`lanchas-puerto.jpg` venía en el zip sin crédito y sin usarse; no se subió) |
| agente-ia | `public/images/` | 5 de Pexels, con su ID en `credit` de `content/site.config.ts` |
| nacar | `public/images/` | 24 de Pexels, con su ID en `credit` de `content/site.config.ts`, graduadas en cálido; la portada (`doctora-espejo.webp`) la mandó el dueño el 1 dic 2026, fuente y licencia por confirmar; las personas son de referencia, no el equipo ni pacientes reales |
| ladera | `public/img/`, `public/frames/` | 16 imágenes (7 escenas en 2 o 3 tamaños), `og.webp` y 182 cuadros del recorrido de la portada (121 de escritorio, 61 de teléfono). Fuente desconocida: el zip no trae créditos ni metadatos. Parecen renders generados de casas ficticias, no fotos de Pexels. Licencia desconocida: confirmar con Santy antes de vender. Los tamaños de 1800 y 2400 px se bajaron a 1600 px |
| grupo-vejar | `img/`, `media/`, `intro/` | Proyecto de cliente, no Pexels. Fotos del cliente Grupo Vejar: 3 de `img/*-calido` (equipo, oficinas y muelle, graduadas en cálido), `img/h-sonora`, 7 de `img/r-*` y 7 de `media/*-sm` (las siete empresas), tomadas de vejar.somi.city; quién tomó cada foto, desconocido. El tractocamión AZX (`img/azx-dia-*`, los pósters y los 360 cuadros de `intro/frames/`): fuente desconocida, el zip no trae créditos ni metadatos (el README del zip lo llama toma 4K). Logotipos de Grupo Vejar, del cliente. Licencia para la tienda: confirmar con Santy y con el cliente |
| ruta-sonora | `public/images/` | 19: 17 fotos de Pexels, con autor e ID en `credit` de `content/site.config.ts` (tres no son de Sonora: `carretera-aerea` es de Baja California Sur y `sahuaros-dorado` y `sahuaro-luna` de Arizona; `barcos-puerto`, `lancha-bruma` y `via-lactea` son genéricas). `relieve-sonora.webp` es el relieve del mapa, un hillshade hecho con `scripts/geo/hillshade.py` sobre el DEM Terrarium de AWS Open Data (elevation-tiles-prod; fuentes SRTM, GMTED y ETOPO). `relieve.webp` (textura de piedra de los portales de Álamos): fuente desconocida, el zip no trae crédito. Mapa en `content/sonora-map.json`: contornos de Natural Earth (dominio público) y trazo y distancias de OSRM con datos de OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), según el README y `scripts/geo/` |

Antes de publicar el sitio de un cliente, cambia las fotos por las del cliente cuando las tenga.
