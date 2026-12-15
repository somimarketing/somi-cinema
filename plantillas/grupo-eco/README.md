# Grupo Eco (Somi XL, hecho a la medida)

Sitio de una sola página para Grupo Eco, de Guaymas, Sonora, que reúne a sus tres empresas: Eco Fumigaciones,
Eco Extintores & Suministros y Eco Limpieza. Va en la tienda como proyecto exclusivo del cliente, no como plantilla
en venta: la marca, los teléfonos, los correos, la dirección y las fotos de Extintores y Limpieza son del cliente.

Sitio estático, sin paso de compilación ni librerías: `index.html`, `css/sitio.css`, `js/sitio.js` e `img/`.
`vista/` es una copia exacta de esos archivos (el servidor solo sirve `vista/`). Tipografías de Google Fonts:
Archivo (todo el texto) y Nunito 900 (solo la palabra "eco" de las marcas).

## Dirección

El grupo es sereno (marino, papel, Archivo en negritas con poco más de aire entre letras) y cada empresa tiene su
capítulo con su propio color: Fumigaciones en marino y verde, Extintores en papel cálido con rojo y amarillo,
Limpieza en blanco con azul y amarillo. La portada muestra las tres de entrada, una por panel.

Movimiento: entradas suaves al bajar, los tres paneles de la portada a distinto ritmo y las fotos que se asientan al
entrar. Todo corre desde el evento de scroll (sin rAF ni IntersectionObserver). Con `prefers-reduced-motion` todo queda
quieto y visible; sin JavaScript la página se ve completa.

## Marcas

Los logotipos de las tres empresas solo existen como PNG pequeños (unos 500 px) en sus sitios. No se ampliaron: la
palabra "eco" se compuso en tipografía (Nunito 900) sobre una pastilla del color de cada empresa, y la marca del grupo
("grupo eco" con tres puntos verde, rojo y azul) es una propuesta de Somi. Antes de publicar, pedir al cliente los
logotipos en vector y confirmar si existe una marca de "Grupo Eco".

## Fuentes de la información (14 dic 2026)

- ecofumigaciones.com.mx: servicios, plagas, sectores, "desde 2012", COFEPRIS, Distintivo Bayer, respuesta en menos
  de 24 h, diagnóstico gratuito, correo, WhatsApp y el mapa de cobertura (las ciudades se pasaron a texto).
- ecoextintores.com.mx y su página de Facebook (EcoExtintoresySum): servicios, aval de la Asociación de Normalización y
  Verificación A.C., "9+ años", cursos con duración y cupo, promoción de más de 10 extintores, correo de ventas,
  teléfono de oficina, WhatsApp, horario (de una vacante publicada en Facebook) y la oficina compartida.
- ecolimpieza.com.mx: servicios en tres grupos, método de trabajo, sectores, WhatsApp, correo y teléfono.
- Las tres empresas comparten la dirección de Calzada Agustín García López 192-B, y la vacante de Extintores pide
  enviar CV a un correo de ecofumigaciones.com.mx: por eso se presentan como un grupo.

## Por confirmar con el cliente

- WhatsApp de Fumigaciones: su sitio liga a 662 115 5535 pero muestra 622 115 55 35. Aquí va el de la liga (662).
- Teléfonos de Extintores: su sitio da 662 848 0119 (aquí, su WhatsApp) y Facebook 622 224 0020 (aquí, la oficina).
- Horario: aquí lunes a viernes 9:00 a 17:00 y sábado 8:00 a 14:00 (vacante de Extintores en Facebook). El sitio de
  Fumigaciones muestra dos horarios distintos (8:00 a 20:00 y 8:30 a 17:00, de lunes a sábado).
- Correo de Limpieza: `servicioacliente@limpiezaeco.com.mx` (dominio limpiezaeco, no ecolimpieza).
- Años y clientes: los sitios dan cifras que no cuadran (10 y 15 años de Fumigaciones, 500 y 1,500 clientes). Solo se
  usaron "desde 2012" (Fumigaciones) y "más de 9 años" (Extintores).
- Cursos: duración y cupo leídos del sitio de Extintores; confirmar que siguen vigentes, igual que la promoción de
  más de 10 extintores.
- Cobertura: las ciudades salen del mapa de Fumigaciones; confirmar si Extintores y Limpieza cubren las mismas.
- El sitio de Fumigaciones muestra logotipos que parecen de FSSC 22000, SQF y Silliker; no se usaron.
- La fachada de `lim-fachada.webp` muestra el nombre de un cliente (TPP Transferencias Portuarias del Pacífico).
  Confirmar que se puede mostrar.

## Imágenes (`img/`, WebP, lado mayor hasta 1600 px)

Del cliente (tomadas de sus sitios el 14 dic 2026; quién tomó cada foto, desconocido):

| Archivo | Origen |
| --- | --- |
| `ext-practica.webp` | ecoextintores.com.mx (práctica con extintor) |
| `ext-brigada.webp` | ecoextintores.com.mx (brigada con cascos) |
| `ext-curso.webp` | ecoextintores.com.mx (curso en sala) |
| `ext-gabinete.webp` | ecoextintores.com.mx (revisión de gabinete) |
| `lim-fachada.webp` | ecolimpieza.com.mx (lavado de fachada) |
| `lim-cochera.webp` | ecolimpieza.com.mx (lavado de estacionamiento) |
| `lim-pisos.webp` | ecolimpieza.com.mx (tallado de andador) |
| `lim-jardin.webp` | ecolimpieza.com.mx (jardín; viene de una captura de su catálogo, 480 px) |

De Pexels (licencia Pexels, uso comercial libre, sin atribución obligatoria). No son el equipo del cliente: en el
capítulo de Fumigaciones llevan la nota "Foto ilustrativa"; el panel de la portada no la lleva. Las fotos del sitio de Fumigaciones parecen de Freepik y no se usaron.

| Archivo | Pexels ID | Autor |
| --- | --- | --- |
| `fum-almacen.webp` | 36302077 | Arjun Gk |
| `fum-bodega.webp` | 32055757 | Cristian Aragón |
| `fum-traje.webp` | 4176412 | Michelangelo Buonarroti |

`og.jpg` es un recorte de la portada del sitio, para compartir en redes.

Antes de publicar: cambiar las fotos de Fumigaciones por fotos reales del equipo cuando el cliente las mande.
