# Grupo Vejar · puerto en 3D (Somi XL, hecho a la medida)

Una segunda propuesta para el sitio de Grupo Vejar, el grupo de logística portuaria de Guaymas. La pidió Santy el
8 dic 2026: la estructura, el estilo y el movimiento de vectrfl.com (una maqueta 3D clara que la cámara recorre con el
scroll, con una lista de pasos abajo a la izquierda), con el contenido de Grupo Vejar y sus ocho empresas dentro de la
animación. Va en la tienda como proyecto exclusivo, no como plantilla en venta, igual que `grupo-vejar`.

De vectrfl.com se tomó solo la gramática: el orden de las secciones, la maqueta en tonos azul claro, el trazo que
brilla con su trama de puntos, la lista numerada, el título que llega girado en 3D, las secciones blancas, las
preguntas y el pie oscuro con la firma grande. Nada de su código, sus modelos, su texto, su logotipo ni sus imágenes.
Su escena es un motor propio con modelos horneados; esta se construye entera en código con Three.js.

Sitio estático: `index.html`, `css/sitio.css`, `js/sitio.js` (scroll, lista, miras y apariciones), `js/mundo.js` (la
maqueta) y una página por empresa (`azx/`, `sonora-logistics/`, `aavsa/`, `aceros-de-sonora/`, `adpv/`, `seisa/`, `macove/`,
`seopsa/`) con `js/empresa.js`.
Three.js r171 va en `js/` (licencia MIT en `js/LICENSE-three.txt`), con `RoundedBoxGeometry` de sus ejemplos en
`js/addons/`. Sin paso de compilación. Tipos del kit de Adobe `fil6cth`: Neue Haas Grotesk Display en
titulares, la firma del pie y el texto grande de interfaz; Neue Haas Grotesk Text en el cuerpo, las etiquetas y los
letreros de la maqueta. El trazo que recorre el mapa es rojo de la marca, con un brillo suave.

## El recorrido

`.escenario` mide 1400vh (1230vh en teléfono) y deja fija la maqueta. `ANCLAS` en `js/mundo.js` dice dónde se detiene
la cámara, como fracción de ese recorrido; `js/sitio.js` usa las mismas para la lista:

| Punto | Qué se ve |
| --- | --- |
| 0 a 0.05 | Portada: el centro de Guaymas frente a la bahía. El corporativo es la casona de dos pisos en esquina (aplanado crema, pilastras y cornisas café claro, balcones, faroles), con manzanas de casonas blancas, la parroquia, los cerros y el malecón con palmas y camaroneros. Las vías rojas del grupo corren por las calles. El título se hunde en 3D al bajar |
| 0.12 | El corporativo; de ahí sale el trazo de luz |
| 0.19 | 01 AZX: pórtico "EE. UU. › GUAYMAS" sobre la carretera y terminal de cruce con cuatro tráileres en sus andenes |
| 0.271 | 02 Sonora Logistics: seis tractocamiones en batería, taller y oficina |
| 0.353 | 03 AAVSA: techumbre de la aduana con casetas y plumas, y el semáforo fiscal, que pasa a verde cuando llega el trazo |
| 0.434 | 04 Aceros de Sonora: como su patio en la salida de Guaymas, una nave larga con su anexo, el patio de acero bajo la grúa viajera, cerca con portón y caseta frente a la carretera, torre de luz, palmas y un volteo |
| 0.516 | 05 ADPV: dos básculas camioneras con su marco, un tractocamión pesándose, plumas, el tablero del peso, la caseta del basculista y la oficina. Está entre Aceros y SEISA porque así lo pidió el cliente (8 dic 2026) |
| 0.597 | 06 SEISA: tres pilas de granel, la banda que carga el buque de MACOVE, torre de inspección y laboratorio |
| 0.679 | 07 MACOVE: granelero atracado, remolcador y lancha de prácticos, la agencia frente a la proa |
| 0.76 | 08 SEOPSA: dos grúas de muelle gemelas sobre un portacontenedores, patio en bloques y oficina |
| 0.9 | La plaza al final del muelle, junto a los tanques redondos de Punta de Lastre, se enciende en una ola hacia el centro y sube la loseta con la marca del grupo, donde termina el trazo |

Cada empresa trabaja en su propio predio, compuesto para su toma: una pieza principal, una fila que marca el ritmo
y un detalle a escala humana. Cada parada tiene su toma fija en `paradas` (`js/mundo.js`): punto al que mira la
cámara, distancia y elevación. El desierto lleva montes de sahuaros en puntos elegidos, no regados al azar.

El corporativo, el patio de Aceros de Sonora y la terminal de Punta de Lastre siguen lo que se ve de ellos en Google
Maps (vista satelital y fotos que mandó Santy, 8 dic 2026): son modelos hechos en código a partir de esa referencia,
no fotos ni modelos copiados. Solo el corporativo lleva su color real (crema y café claro); todo lo demás va en el
barro azul claro de la maqueta.

Cada empresa tiene un letrero con su nombre que brota cuando el trazo llega, y una mira roja sobre su edificio
(`FOCOS` en `js/mundo.js`, `.mira` en el CSS). La mira y el edificio mismo (cajas invisibles que recibe el clic) llevan
a la página de la empresa; la lista también trae la liga "Conoce …". Cada página abre con la maqueta en la toma de su
parada y sigue con servicios, sucursales y las ocho empresas; "Volver al recorrido" regresa a esa parada
(`#empresa-N`). El texto de las páginas sale de vejar.mx (8 dic 2026); las páginas se generan con un script y se
editan a mano igual que `index.html`. ADPV no tiene página en vejar.mx ni datos públicos: su página lleva solo la
portada y las ocho empresas hasta que el cliente mande sus servicios y sucursales. El texto de cada una sale de vejar.mx y
del sitio `grupo-vejar` (las páginas de MACOVE, SEOPSA y SEISA en vejar.mx, 8 dic 2026); no se inventó ningún dato ni
cifra. Grupo Vejar se fundó en 1908 (dato de Santy, 8 dic 2026); las otras cifras de la sección de la foto (7
empresas, 5 sucursales) son las del sitio del cliente.

Con movimiento reducido, o sin WebGL, la maqueta queda quieta en la portada y la lista de empresas se lee completa
debajo, sin fijar nada.

## Marca del cliente

El logotipo (`img/logo.webp`, `img/logow.webp`) y el cuadro rojo con la cruz (`img/favicon.png`) se usan tal cual,
como imagen: en el letrero del corporativo, en la tapa de la loseta final y, en la barra, solo la parte GV+
(`img/gv.webp`, recortada del logotipo sin tocar sus trazos ni colores). No se redibujan ni se
recolorean. "VEJAR" del pie es texto en Nimbus Sans Extended, no el logotipo. Rojo de la marca: `#D63358`, medido
del logotipo.

## Vista de la tienda

En vivo en https://vejarweb.somi.city (proyecto `vejarweb` del equipo Somi City en Vercel, sitio estático). Para
publicar otra versión se sube el contenido de `vista/` tal cual: `vercel deploy --prod` desde una carpeta llamada
`vejarweb` con esa copia.

`vista/` es una copia exacta de esta carpeta sin este README; es lo único que se sirve en
`/plantillas/grupo-vejar-puerto/`. Si cambias algo, cámbialo aquí y vuelve a copiarlo a `vista/`. La página lleva
`noindex` y `canonical` a vejar.mx, para no competir en buscadores con el sitio del cliente.
