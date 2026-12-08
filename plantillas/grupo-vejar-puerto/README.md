# Grupo Vejar · puerto en 3D (Somi XL, hecho a la medida)

Una segunda propuesta para el sitio de Grupo Vejar, el grupo de logística portuaria de Guaymas. La pidió Santy el
8 dic 2026: la estructura, el estilo y el movimiento de vectrfl.com (una maqueta 3D clara que la cámara recorre con el
scroll, con una lista de pasos abajo a la izquierda), con el contenido de Grupo Vejar y sus siete empresas dentro de la
animación. Va en la tienda como proyecto exclusivo, no como plantilla en venta, igual que `grupo-vejar`.

De vectrfl.com se tomó solo la gramática: el orden de las secciones, la maqueta en tonos azul claro, el trazo que
brilla con su trama de puntos, la lista numerada, el título que llega girado en 3D, las secciones blancas, las
preguntas y el pie oscuro con la firma grande. Nada de su código, sus modelos, su texto, su logotipo ni sus imágenes.
Su escena es un motor propio con modelos horneados; esta se construye entera en código con Three.js.

Sitio estático: `index.html`, `css/sitio.css`, `js/sitio.js` (scroll, lista y apariciones) y `js/mundo.js` (la maqueta).
Three.js r171 va en `js/` (licencia MIT en `js/LICENSE-three.txt`), con `RoundedBoxGeometry` de sus ejemplos en
`js/addons/`. Sin paso de compilación. Tipos del kit de Adobe `mwl5cya`: Neue Haas Grotesk Display en titulares,
Helvetica Neue LT Pro en texto y letreros, Nimbus Sans Extended en la firma del pie.

## El recorrido

`.escenario` mide 1250vh (1100vh en teléfono) y deja fija la maqueta. `ANCLAS` en `js/mundo.js` dice dónde se detiene
la cámara, como fracción de ese recorrido; `js/sitio.js` usa las mismas para la lista:

| Punto | Qué se ve |
| --- | --- |
| 0 a 0.05 | Portada: el centro de Guaymas frente a la bahía. El corporativo es la casona de dos pisos en esquina (aplanado crema, pilastras y cornisas café claro, balcones, faroles), con manzanas de casonas blancas, la parroquia, los cerros y el malecón con palmas y camaroneros. Las vías rojas del grupo corren por las calles. El título se hunde en 3D al bajar |
| 0.12 | El corporativo; de ahí sale el trazo de luz |
| 0.19 | 01 AZX: pórtico "EE. UU. › GUAYMAS" sobre la carretera y terminal de cruce con cuatro tráileres en sus andenes |
| 0.285 | 02 Sonora Logistics: seis tractocamiones en batería, taller y oficina |
| 0.38 | 03 AAVSA: techumbre de la aduana con casetas y plumas, y el semáforo fiscal, que pasa a verde cuando llega el trazo |
| 0.475 | 04 Aceros de Sonora: como su patio en la salida de Guaymas, una nave larga con su anexo, el patio de acero bajo la grúa viajera, cerca con portón y caseta frente a la carretera, torre de luz, palmas y un volteo |
| 0.57 | 05 SEISA: tres pilas de granel, la banda que carga el buque de MACOVE, torre de inspección y laboratorio |
| 0.665 | 06 MACOVE: granelero atracado, remolcador y lancha de prácticos, la agencia frente a la proa |
| 0.76 | 07 SEOPSA: dos grúas de muelle gemelas sobre un portacontenedores, patio en bloques y oficina |
| 0.9 | La plaza al final del muelle, junto a los tanques redondos de Punta de Lastre, se enciende en una ola hacia el centro y sube la loseta con la marca del grupo, donde termina el trazo |

Cada empresa trabaja en su propio predio, compuesto para su toma: una pieza principal, una fila que marca el ritmo
y un detalle a escala humana. Cada parada tiene su toma fija en `paradas` (`js/mundo.js`): punto al que mira la
cámara, distancia y elevación. El desierto lleva montes de sahuaros en puntos elegidos, no regados al azar.

El corporativo, el patio de Aceros de Sonora y la terminal de Punta de Lastre siguen lo que se ve de ellos en Google
Maps (vista satelital y fotos que mandó Santy, 8 dic 2026): son modelos hechos en código a partir de esa referencia,
no fotos ni modelos copiados. Solo el corporativo lleva su color real (crema y café claro); todo lo demás va en el
barro azul claro de la maqueta.

Cada empresa tiene un letrero con su nombre que brota cuando el trazo llega. El texto de cada una sale de vejar.mx y
del sitio `grupo-vejar` (las páginas de MACOVE, SEOPSA y SEISA en vejar.mx, 8 dic 2026); no se inventó ningún dato ni
cifra. Las cifras de la sección de la foto (50+, 7, 5) son las del sitio del cliente.

Con movimiento reducido, o sin WebGL, la maqueta queda quieta en la portada y la lista de empresas se lee completa
debajo, sin fijar nada.

## Marca del cliente

El logotipo (`img/logo.webp`, `img/logow.webp`) y el cuadro rojo con la cruz (`img/favicon.png`) se usan tal cual,
como imagen: en el letrero del corporativo, en la barra y en la tapa de la loseta final. No se redibujan ni se
recolorean. "VEJAR" del pie es texto en Nimbus Sans Extended, no el logotipo. Rojo de la marca: `#D63358`, medido
del logotipo.

## Vista de la tienda

`vista/` es una copia exacta de esta carpeta sin este README; es lo único que se sirve en
`/plantillas/grupo-vejar-puerto/`. Si cambias algo, cámbialo aquí y vuelve a copiarlo a `vista/`. La página lleva
`noindex` y `canonical` a vejar.mx, para no competir en buscadores con el sitio del cliente.
