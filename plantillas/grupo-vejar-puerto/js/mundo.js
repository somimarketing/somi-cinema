// El puerto de Grupo Vejar en 3D: una maqueta de barro claro que la cámara recorre con el scroll.
// La ruta sale del corporativo, la casona del centro de Guaymas frente a la bahía, y pasa por las ocho empresas, en
// orden: AZX, Sonora Logistics, AAVSA, Aceros de Sonora, ADPV, SEISA, MACOVE y SEOPSA; termina en la plaza del muelle, junto
// a los tanques de Punta de Lastre, donde se enciende la marca del grupo. El corporativo, el patio de Aceros y la
// terminal siguen lo que se ve de ellos en Google Maps (vista satelital y fotos, 8 dic 2026).
// Cada empresa ocupa su propio predio, compuesto para su toma: una pieza principal, una fila que marca el ritmo y
// un detalle a escala humana. Todo se construye en código con Three.js (MIT): ningún modelo, video ni imagen generada.
import * as THREE from 'three';
import { RoundedBoxGeometry } from './addons/RoundedBoxGeometry.js';

// Puntos del scroll (0 a 1 dentro de la sección fija) donde la cámara se detiene. sitio.js usa los mismos.
export const ANCLAS = {
  portadaFin: 0.05,
  corporativo: 0.12,
  pasos: [0.19, 0.271, 0.353, 0.434, 0.516, 0.597, 0.679, 0.76],
  losa: 0.9,
};

const S2 = Math.SQRT1_2;
// Coordenadas de pantalla: a = hacia abajo, b = hacia la derecha. Devuelve el desplazamiento [x, z] del mundo.
const AB = (a, b) => [S2 * (a + b), S2 * (a - b)];
const V = (x, z, y = 0) => new THREE.Vector3(x, y, z);
const MUELLE = 206;  // la orilla: el mar empieza en x > MUELLE

const C = {
  cielo: 0xCFE0EA, suelo: 0xC7D9E4, predio: 0xD3E2EB, barro: 0xF2F6F9, barro2: 0xE0E9F0, ventana: 0xB4C8D8,
  oscuro: 0x98AEBF, camino: 0xDAE7EF, linea: 0xF8FBFD, rojo: 0xD63358, agua: 0xA9C5D9, verde: 0x35C487, cian: 0x5CC9E8,
};

// ---------------------------------------------------------------------------------------------------------------
// Lote: miles de piezas iguales en pocas llamadas de dibujo (InstancedMesh por geometría y material)
class Lote {
  constructor() { this.m = new Map(); this.e = new THREE.Euler(0, 0, 0, 'YXZ'); }
  add(geo, mat, x, y, z, sx, sy, sz, ry = 0, rx = 0, rz = 0) {
    const k = geo + '|' + mat;
    if (!this.m.has(k)) this.m.set(k, []);
    this.e.set(rx, ry, rz, 'YXZ');
    const q = new THREE.Quaternion().setFromEuler(this.e);
    this.m.get(k).push(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(sx, sy, sz)));
  }
  construir(padre, GEO, MAT) {
    for (const [k, arr] of this.m) {
      const [g, mt] = k.split('|');
      const im = new THREE.InstancedMesh(GEO[g], MAT[mt], arr.length);
      arr.forEach((mm, i) => im.setMatrixAt(i, mm));
      im.castShadow = mt !== 'linea' && mt !== 'predio';
      im.receiveShadow = true;
      im.computeBoundingSphere();
      padre.add(im);
    }
  }
}

// Ruta con esquinas redondeadas: tramos rectos unidos por curvas suaves
function crearRuta(pts, radio) {
  const cp = new THREE.CurvePath();
  let prev = pts[0].clone();
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], c = pts[i + 1];
    if (!c) { cp.add(new THREE.LineCurve3(prev, b.clone())); break; }
    const din = b.clone().sub(a).normalize(), dout = c.clone().sub(b).normalize();
    const r = Math.min(radio, a.distanceTo(b) / 2.2, b.distanceTo(c) / 2.2);
    const p1 = b.clone().addScaledVector(din, -r), p2 = b.clone().addScaledVector(dout, r);
    cp.add(new THREE.LineCurve3(prev, p1));
    cp.add(new THREE.QuadraticBezierCurve3(p1, b.clone(), p2));
    prev = p2;
  }
  return cp;
}

// Una cinta plana sobre el piso que sigue una curva (caminos, rayas y vías)
function cintaGeo(curva, ancho, n, y, desfase = 0) {
  const pts = curva.getSpacedPoints(n);
  const pos = [], nor = [], idx = [];
  for (let i = 0; i <= n; i++) {
    const t = curva.getTangentAt(Math.min(i / n, 0.9999));
    const nx = -t.z, nz = t.x, p = pts[i];
    const cx = p.x + nx * desfase, cz = p.z + nz * desfase;
    pos.push(cx + nx * ancho / 2, y, cz + nz * ancho / 2, cx - nx * ancho / 2, y, cz - nz * ancho / 2);
    nor.push(0, 1, 0, 0, 1, 0);
    if (i < n) { const k = i * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setIndex(idx);
  return g;
}

const easeIO = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const tramo = (v, a, b) => clamp((v - a) / (b - a), 0, 1);
const sstep = (v, a, b) => { const t = tramo(v, a, b); return t * t * (3 - 2 * t); };

// ---------------------------------------------------------------------------------------------------------------
// Letreros: texto real dibujado en un canvas (tipos del kit) o el logotipo del cliente tal cual, sobre placa blanca
function texturaTexto(texto) {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 220;
  const g = c.getContext('2d');
  g.fillStyle = '#ffffff';
  g.beginPath(); g.roundRect(0, 0, 1024, 220, 28); g.fill();
  g.fillStyle = '#D63358';
  g.fillRect(56, 70, 22, 80);
  g.fillStyle = '#0B0D1A';
  let px = 112;
  g.font = `700 ${px}px "neue-haas-grotesk-text", "Helvetica Neue", Arial, sans-serif`;
  if ('letterSpacing' in g) g.letterSpacing = '2px';
  while (g.measureText(texto).width > 860 && px > 40) { px -= 4; g.font = `700 ${px}px "neue-haas-grotesk-text", "Helvetica Neue", Arial, sans-serif`; }
  g.textBaseline = 'middle';
  g.fillText(texto, 112, 114);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return { tex: t, aspecto: 1024 / 220 };
}

function texturaImagen(img, fondo = '#ffffff', pad = 0.14) {
  const c = document.createElement('canvas');
  const w = 1024, h = Math.round(1024 * (img.naturalHeight / img.naturalWidth) * (1 + pad) / (1 + pad * 0.6));
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  g.fillStyle = fondo;
  g.beginPath(); g.roundRect(0, 0, w, h, 30); g.fill();
  const iw = w * (1 - pad * 1.2), ih = iw * img.naturalHeight / img.naturalWidth;
  g.drawImage(img, (w - iw) / 2, (h - ih) / 2, iw, ih);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return { tex: t, aspecto: w / h };
}

// lámina acanalada de contenedores y cajas de tráiler, en el mismo barro claro
function texturaAcanalada(base, raya) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 16;
  const g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, 256, 16);
  g.fillStyle = raya;
  for (let x = 0; x < 256; x += 8) g.fillRect(x + 5, 0, 2, 16);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

const cargarImagen = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });

// ---------------------------------------------------------------------------------------------------------------
export async function crearMundo(canvas, { telefono = false, alMirar = null } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, telefono ? 1.5 : 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(C.cielo);
  scene.fog = new THREE.Fog(C.cielo, 120, 260);

  const camera = new THREE.PerspectiveCamera(26, 1, 1, 1200);

  // luz: cielo claro que llena las sombras y un sol bajo desde la izquierda; las sombras caen a la derecha
  const hemi = new THREE.HemisphereLight(0xF6FAFF, 0xA9BFD0, 2.05);
  scene.add(hemi);
  const sol = new THREE.DirectionalLight(0xffffff, 1.3);
  sol.castShadow = true;
  sol.shadow.mapSize.set(telefono ? 2048 : 4096, telefono ? 2048 : 4096);
  const sc = sol.shadow.camera;
  sc.left = -120; sc.right = 120; sc.top = 120; sc.bottom = -120; sc.near = 10; sc.far = 360;
  sol.shadow.bias = -0.0004;
  sol.shadow.normalBias = 0.04;
  scene.add(sol, sol.target);

  // geometrías base, apoyadas en el piso (y = 0) salvo las centradas
  const GEO = {
    caja: new RoundedBoxGeometry(1, 1, 1, 2, 0.08).translate(0, 0.5, 0),
    filo: new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0),
    cil: new THREE.CylinderGeometry(0.5, 0.5, 1, 24).translate(0, 0.5, 0),
    cilc: new THREE.CylinderGeometry(0.5, 0.5, 1, 24),
    cono: new THREE.ConeGeometry(0.5, 1, 40).translate(0, 0.5, 0),
    esf: new THREE.SphereGeometry(0.5, 20, 14),
    cap: new THREE.CapsuleGeometry(0.25, 0.5, 4, 10).translate(0, 0.5, 0),
    rueda: new THREE.CylinderGeometry(0.55, 0.55, 0.42, 18).rotateX(Math.PI / 2),
    cont: new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0),
    losa: new RoundedBoxGeometry(1, 1, 1, 3, 0.04).translate(0, 0.5, 0),
  };
  const mat = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.9, metalness: 0, ...extra });
  const acan = texturaAcanalada('#F2F6F9', '#DCE6ED'), acan2 = texturaAcanalada('#E3ECF2', '#D0DCE5');
  const MAT = {
    barro: mat(C.barro), barro2: mat(C.barro2), ventana: mat(C.ventana, { roughness: 0.5 }), oscuro: mat(C.oscuro),
    linea: mat(C.linea, { roughness: 1 }), predio: mat(C.predio, { roughness: 1 }), rojo: mat(C.rojo, { roughness: 0.6, emissive: C.rojo, emissiveIntensity: 0.18 }),
    cont: mat(0xffffff, { map: acan }), cont2: mat(0xffffff, { map: acan2 }),
    // solo el corporativo lleva su color real: aplanado crema con molduras café claro y puertas de madera
    crema: mat(0xF8F3EA), moldura: mat(0xDDD0BE), madera: mat(0xAE9680, { roughness: 0.7 }),
    cerro: mat(0xBACFDC),
  };

  const mundo = new THREE.Group();
  scene.add(mundo);
  const L = new Lote();
  const ocupado = [];   // rectángulos [x0, z0, x1, z1] ya construidos
  const reserva = (x, z, w, d, m = 1.5) => ocupado.push([x - w / 2 - m, z - d / 2 - m, x + w / 2 + m, z + d / 2 + m]);
  const libre = (x, z, r = 0) => !ocupado.some((q) => x + r > q[0] && x - r < q[2] && z + r > q[1] && z - r < q[3]);

  // coloca un conjunto de piezas (en coordenadas locales: largo en +x) girado ry sobre el piso
  function colocar(partes, x, z, ry = 0, s = 1, y0 = 0) {
    const c = Math.cos(ry), sn = Math.sin(ry);
    for (const [g, m, lx, ly, lz, sx, sy, sz, rx = 0, rz = 0, lry = 0] of partes) {
      L.add(g, m, x + (c * lx + sn * lz) * s, y0 + ly * s, z + (-sn * lx + c * lz) * s, sx * s, sy * s, sz * s, ry + lry, rx, rz);
    }
  }
  function grupoDe(partes) {
    const g = new THREE.Group();
    for (const [geo, m, lx, ly, lz, sx, sy, sz, rx = 0, rz = 0, lry = 0] of partes) {
      const k = new THREE.Mesh(GEO[geo], MAT[m]);
      k.position.set(lx, ly, lz); k.scale.set(sx, sy, sz); k.rotation.set(rx, lry, rz, 'YXZ');
      k.castShadow = k.receiveShadow = true;
      g.add(k);
    }
    return g;
  }

  // ---------- piso, bahía y mar ----------
  // El piso es una placa con la bahía de Guaymas recortada: el centro queda en su orilla sur y oeste, y la bahía
  // se abre al mar del muelle. En la forma, sy = -z (la placa se acuesta girándola sobre x).
  const ORILLA_Z = -26, ORILLA_X = 22, BOCA_Z = -230;
  {
    const f = new THREE.Shape();
    const P2 = (x, z) => [x, -z];
    f.moveTo(...P2(-494, 950)); f.lineTo(...P2(-494, -650)); f.lineTo(...P2(MUELLE, -650)); f.lineTo(...P2(MUELLE, BOCA_Z));
    f.lineTo(...P2(ORILLA_X + 24, BOCA_Z)); f.quadraticCurveTo(...P2(ORILLA_X, BOCA_Z), ...P2(ORILLA_X, BOCA_Z + 24));
    f.lineTo(...P2(ORILLA_X, ORILLA_Z - 18)); f.quadraticCurveTo(...P2(ORILLA_X, ORILLA_Z), ...P2(ORILLA_X + 18, ORILLA_Z));
    f.lineTo(...P2(MUELLE, ORILLA_Z)); f.lineTo(...P2(MUELLE, 950)); f.closePath();
    const g = new THREE.ExtrudeGeometry(f, { depth: 2, bevelEnabled: false, curveSegments: 16 });
    g.rotateX(-Math.PI / 2); g.translate(0, -2, 0);
    const piso = new THREE.Mesh(g, mat(C.suelo, { roughness: 1 }));
    piso.receiveShadow = true;
    mundo.add(piso);
  }
  const agua = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), mat(C.agua, { roughness: 0.4 }));
  agua.rotation.x = -Math.PI / 2;
  agua.position.y = -2.2;
  agua.receiveShadow = true;
  mundo.add(agua);
  // cantil del muelle: el borde de concreto y sus defensas
  L.add('filo', 'barro2', MUELLE - 0.6, -2.2, 462, 1.2, 2.35, 976);
  for (let z = 120; z <= 300; z += 6) L.add('caja', 'oscuro', MUELLE + 0.15, -1.6, z, 0.5, 1.2, 1.4);
  for (let z = 124; z <= 300; z += 8) { L.add('cil', 'oscuro', MUELLE - 1.6, 0, z, 0.7, 0.7, 0.7); L.add('esf', 'oscuro', MUELLE - 1.6, 0.75, z, 0.8, 0.5, 0.8); }

  // predio: una losa apenas más clara y levantada donde trabaja cada empresa
  function predio(x, z, w, d) {
    L.add('losa', 'predio', x, 0, z, w, 0.16, d);
    reserva(x, z, w, d, 0.5);
  }

  // ---------- la ruta: sale del corporativo y recorre las ocho empresas ----------
  const ESQ = [V(0, 4), V(0, 64), V(64, 64), V(64, 128), V(128, 128), V(128, 192), V(192, 192), V(192, 298), V(184, 322)];
  const ruta = crearRuta(ESQ, 20);
  const LARGO = ruta.getLength();
  const N = 1600;
  const muestras = ruta.getSpacedPoints(N);
  const paramDe = (p) => { let best = 0, bd = Infinity; muestras.forEach((m, i) => { const d = m.distanceToSquared(p); if (d < bd) { bd = d; best = i; } }); return best / N; };
  // las ocho empresas: las esquinas, y las básculas de ADPV a media recta entre Aceros y SEISA
  const sEst = [...ESQ.slice(1, 5).map(paramDe), paramDe(V(128, 160)), ...ESQ.slice(5, 7).map(paramDe), paramDe(V(192, 262))];
  const PLAZA = ESQ[ESQ.length - 1];

  // camino: una calzada clara con orillas y raya central discontinua
  {
    const g = cintaGeo(ruta, 7, N, 0.04);
    const camino = new THREE.Mesh(g, mat(C.camino, { roughness: 1 }));
    camino.receiveShadow = true;
    mundo.add(camino);
    for (const s of [-1, 1]) {
      const orilla = new THREE.Mesh(cintaGeo(ruta, 0.22, N, 0.06, s * 3.05), MAT.linea);
      orilla.receiveShadow = true;
      mundo.add(orilla);
    }
    for (let d = 3; d < LARGO - 4; d += 5) {
      const u = d / LARGO, p = ruta.getPointAt(u), t = ruta.getTangentAt(u);
      L.add('filo', 'linea', p.x, 0.05, p.z, 2, 0.03, 0.22, Math.atan2(-t.z, t.x));
    }
    for (let i = 0; i < ESQ.length - 1; i++) {
      const a = ESQ[i], b = ESQ[i + 1];
      const n = Math.ceil(a.distanceTo(b) / 3);
      for (let k = 0; k <= n; k++) { const p = a.clone().lerp(b, k / n); ocupado.push([p.x - 6, p.z - 6, p.x + 6, p.z + 6]); }
    }
  }

  // ---------- piezas ----------
  // edificio: zócalo, planta baja vidriada, pisos (cintas o ventanas), pretil y equipos en la azotea.
  // Solo detalla las dos caras que ve la cámara (+x y +z).
  function cuerpo(x, z, w, d, h, y0, tipo) {
    L.add('caja', 'barro', x, y0, z, w, h, d);
    const pisos = Math.max(1, Math.floor((h - (y0 ? 1.2 : 3.4)) / 2.3));
    for (let p = 0; p < pisos; p++) {
      const y = y0 + (y0 ? 0.9 : 3.1) + p * 2.3;
      if (tipo === 'cinta') {
        L.add('filo', 'ventana', x + w / 2 + 0.03, y, z, 0.06, 1.05, d * 0.84);
        L.add('filo', 'ventana', x, y, z + d / 2 + 0.03, w * 0.84, 1.05, 0.06);
      } else {
        const nx = Math.max(2, Math.round(w / 1.9)), nz = Math.max(2, Math.round(d / 1.9));
        for (let i = 0; i < nz; i++) L.add('filo', 'ventana', x + w / 2 + 0.03, y, z - d * 0.42 + (i + 0.5) * d * 0.84 / nz, 0.06, 1.25, d * 0.84 / nz * 0.56);
        for (let i = 0; i < nx; i++) L.add('filo', 'ventana', x - w * 0.42 + (i + 0.5) * w * 0.84 / nx, y, z + d / 2 + 0.03, w * 0.84 / nx * 0.56, 1.25, 0.06);
      }
    }
    // pretil
    const yt = y0 + h;
    L.add('filo', 'barro', x + w / 2 - 0.18, yt - 0.05, z, 0.36, 0.55, d);
    L.add('filo', 'barro', x - w / 2 + 0.18, yt - 0.05, z, 0.36, 0.55, d);
    L.add('filo', 'barro', x, yt - 0.05, z + d / 2 - 0.18, w, 0.55, 0.36);
    L.add('filo', 'barro', x, yt - 0.05, z - d / 2 + 0.18, w, 0.55, 0.36);
  }
  function edificio(x, z, w, d, h, { tipo = 'reja', sobre = null, equipos = true } = {}) {
    reserva(x, z, w + 1, d + 1);
    L.add('caja', 'barro2', x, 0, z, w + 0.9, 0.42, d + 0.9);                    // zócalo
    L.add('filo', 'ventana', x + w / 2 + 0.03, 0.42, z, 0.06, 2.1, d * 0.86);     // planta baja vidriada
    L.add('filo', 'ventana', x, 0.42, z + d / 2 + 0.03, w * 0.86, 2.1, 0.06);
    L.add('filo', 'barro', x + w / 2 + 0.5, 2.7, z, 1.0, 0.3, d * 0.92);           // marquesina corrida
    L.add('filo', 'barro', x, 2.7, z + d / 2 + 0.5, w * 0.92, 0.3, 1.0);
    cuerpo(x, z, w, d, h, 0, tipo);
    let techo = h, tw = w, td = d, tx = x, tz = z;
    if (sobre) {
      const [w2, d2, h2] = sobre;
      tx = x - (w - w2) * 0.22; tz = z - (d - d2) * 0.22;
      cuerpo(tx, tz, w2, d2, h2, h, tipo);
      techo = h + h2; tw = w2; td = d2;
    }
    if (equipos) {
      L.add('caja', 'barro2', tx - tw * 0.16, techo, tz - td * 0.14, tw * 0.34, 1.1, td * 0.3);
      L.add('caja', 'barro2', tx + tw * 0.18, techo, tz + td * 0.2, tw * 0.2, 0.7, td * 0.2);
      L.add('cil', 'barro2', tx + tw * 0.2, techo, tz - td * 0.22, Math.min(1.6, tw * 0.16), 1.3, Math.min(1.6, tw * 0.16));
    }
    return techo;
  }
  // nave industrial a dos aguas: el largo corre en z; andenes en la cara +x, portón en el hastial +z
  function nave(x, z, w, d, h, r, { andenes = 0, traga = true } = {}) {
    reserva(x, z, w, d);
    const s = new THREE.Shape();
    s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.lineTo(0, h + r); s.lineTo(-w / 2, h); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: 0.16, bevelThickness: 0.16, bevelSegments: 2, steps: 1 });
    g.translate(0, 0, -d / 2);
    const m = new THREE.Mesh(g, MAT.barro);
    m.position.set(x, 0, z);
    m.castShadow = m.receiveShadow = true;
    mundo.add(m);
    L.add('caja', 'barro2', x, 0, z, w + 0.8, 0.4, d + 0.8);
    // tragaluces sobre el faldón que ve la cámara y caballete
    const ang = Math.atan2(r, w / 2), largoF = Math.hypot(w / 2, r);
    if (traga) {
      const n = Math.max(2, Math.round(d / 5));
      for (let i = 0; i < n; i++) {
        L.add('filo', 'ventana', x + w / 4 + 0.05, h + r / 2 - 0.02, z - d / 2 + (i + 0.5) * d / n, largoF * 0.46, 0.07, d / n * 0.42, 0, 0, -ang);
      }
    }
    L.add('filo', 'barro2', x, h + r - 0.05, z, 0.9, 0.4, d + 0.2);
    // hastial: portón con marco y puerta de servicio
    L.add('filo', 'barro2', x - w * 0.05, 0, z + d / 2 + 0.2, w * 0.46, h * 0.78, 0.08);
    L.add('filo', 'ventana', x - w * 0.05, 0, z + d / 2 + 0.26, w * 0.38, h * 0.68, 0.06);
    L.add('filo', 'ventana', x + w * 0.33, 0, z + d / 2 + 0.24, 1.0, 2.1, 0.06);
    // andenes de carga en la cara +x
    for (let i = 0; i < andenes; i++) {
      const zi = z - d / 2 + (i + 0.5) * d / andenes;
      L.add('filo', 'ventana', x + w / 2 + 0.2, 1.2, zi, 0.06, 2.9, Math.min(2.9, d / andenes * 0.66));
      L.add('filo', 'barro2', x + w / 2 + 0.75, 0, zi, 1.1, 1.2, Math.min(3.4, d / andenes * 0.8));
      L.add('filo', 'barro', x + w / 2 + 0.6, 4.4, zi, 1.2, 0.18, Math.min(3.6, d / andenes * 0.86));
    }
  }
  function persona(x, z) { L.add('cap', 'barro', x, 0, z, 0.78, 1.45, 0.78); L.add('esf', 'barro', x, 1.82, z, 0.42, 0.42, 0.42); }
  function personas(x, z, n) { const P = [[0, 0], [1.2, 0.6], [-0.4, 1.4], [1.6, -0.9], [-1.3, -0.5]]; for (let i = 0; i < n; i++) persona(x + P[i][0], z + P[i][1]); }
  function palma(x, z, h = 6.5) {
    L.add('cil', 'barro', x, 0, z, 0.34, h, 0.34, 0, 0.05, 0.04);
    for (let i = 0; i < 7; i++) {
      const ang = i / 7 * Math.PI * 2 + 0.3;
      L.add('esf', 'barro', x + Math.cos(ang) * 1.35, h + 0.05, z + Math.sin(ang) * 1.35, 3.1, 0.24, 0.85, -ang, 0, -0.38);
    }
    L.add('esf', 'barro2', x, h, z, 0.8, 0.6, 0.8);
  }
  function sahuaro(x, z, h, brazos) {
    L.add('cil', 'barro', x, 0, z, 0.62, h, 0.62);
    L.add('esf', 'barro', x, h, z, 0.62, 0.62, 0.62);
    brazos.forEach(([dx, dz, f, ah]) => {
      const y = h * f;
      L.add('cil', 'barro', x + dx * 0.55, y, z + dz * 0.55, 0.42, 0.42, 0.42, 0, dz ? Math.PI / 2 : 0, dx ? Math.PI / 2 : 0);
      L.add('cil', 'barro', x + dx * 0.88, y - 0.2, z + dz * 0.88, 0.46, ah, 0.46);
      L.add('esf', 'barro', x + dx * 0.88, y - 0.2 + ah, z + dz * 0.88, 0.46, 0.46, 0.46);
    });
  }
  // un grupo de sahuaros y matorrales, siempre en la misma figura: uno alto, dos medianos y monte bajo
  function monte(x, z, escala = 1) {
    if (!libre(x, z, 4)) return;
    sahuaro(x, z, 5.4 * escala, [[1, 0, 0.5, 1.8], [0, -1, 0.62, 1.3]]);
    sahuaro(x + 3.2, z + 2.2, 3.6 * escala, [[0, 1, 0.55, 1.1]]);
    sahuaro(x - 2.4, z + 3.4, 2.8 * escala, []);
    for (const [dx, dz, r] of [[1.4, 4.6, 1.1], [4.4, -0.6, 0.8], [-3.6, 0.4, 0.9]]) L.add('esf', 'barro2', x + dx, 0.15, z + dz, r * 2, r * 1.1, r * 2);
    reserva(x + 0.5, z + 1.6, 10, 9, 0);
  }

  // tractocamión: cabina, chasís, tanque, caja acanalada y llantas. Largo en +x, el frente hacia +x.
  const CAMION = [
    ['filo', 'oscuro', 0, 0.55, 0, 11.4, 0.34, 1.5],
    ['caja', 'barro', 4.35, 0.75, 0, 2.3, 2.5, 2.4],
    ['caja', 'barro', 4.05, 3.25, 0, 1.6, 0.62, 2.2],
    ['filo', 'ventana', 5.52, 2.05, 0, 0.06, 0.95, 2.0],
    ['filo', 'ventana', 4.65, 2.1, 1.22, 1.0, 0.72, 0.05],
    ['filo', 'ventana', 4.65, 2.1, -1.22, 1.0, 0.72, 0.05],
    ['cilc', 'barro2', 3.35, 1.05, 1.0, 0.62, 1.2, 0.62, 0, Math.PI / 2],
    ['cont', 'cont', -1.4, 0.95, 0, 7.7, 2.85, 2.46],
    ['rueda', 'oscuro', 4.65, 0.55, 1.0, 1, 1, 1], ['rueda', 'oscuro', 4.65, 0.55, -1.0, 1, 1, 1],
    ['rueda', 'oscuro', -3.0, 0.55, 1.0, 1, 1, 1], ['rueda', 'oscuro', -3.0, 0.55, -1.0, 1, 1, 1],
    ['rueda', 'oscuro', -4.25, 0.55, 1.0, 1, 1, 1], ['rueda', 'oscuro', -4.25, 0.55, -1.0, 1, 1, 1],
  ];
  const camion = (x, z, ry) => { colocar(CAMION, x, z, ry); reserva(x, z, 8, 8, 0); };
  // contenedor de 40 pies sobre el piso o apilado
  const contenedor = (x, y, z, ry, m = 'cont') => L.add('cont', m, x, y, z, 12, 2.6, 2.44, ry);
  // montacargas
  const MONTA = [
    ['caja', 'barro', 0, 0.3, 0, 2.2, 1.3, 1.4], ['caja', 'barro2', -0.85, 1.6, 0, 0.7, 0.8, 1.3],
    ['filo', 'oscuro', 0.2, 1.6, 0.62, 0.1, 1.8, 0.1], ['filo', 'oscuro', 0.2, 1.6, -0.62, 0.1, 1.8, 0.1], ['filo', 'barro', 0.2, 3.3, 0, 1.4, 0.12, 1.36],
    ['filo', 'oscuro', 1.25, 0, 0, 0.14, 2.9, 1.1], ['filo', 'barro2', 1.85, 0.12, 0, 1.2, 0.08, 0.9],
    ['rueda', 'oscuro', 0.7, 0.42, 0.72, 0.8, 0.8, 0.8], ['rueda', 'oscuro', 0.7, 0.42, -0.72, 0.8, 0.8, 0.8],
    ['rueda', 'oscuro', -0.7, 0.42, 0.72, 0.8, 0.8, 0.8], ['rueda', 'oscuro', -0.7, 0.42, -0.72, 0.8, 0.8, 0.8],
  ];

  const letreros = [];
  function letrero(x, z, h, ancho, textura, i, { rot = Math.PI / 4, postes = 1.1 } = {}) {
    const g = new THREE.Group();
    g.position.set(x, h, z);
    g.rotation.y = rot;
    const alto = ancho / textura.aspecto;
    const placa = new THREE.Mesh(new THREE.PlaneGeometry(ancho, alto), new THREE.MeshBasicMaterial({ map: textura.tex, toneMapped: false, side: THREE.DoubleSide }));
    placa.position.set(0, alto / 2 + postes, 0.02);
    const fondo = new THREE.Mesh(GEO.caja, MAT.barro2);
    fondo.scale.set(ancho + 0.36, alto + 0.36, 0.24);
    fondo.position.set(0, postes - 0.18, -0.12);
    fondo.castShadow = true;
    if (postes > 0.01) for (const s of [-1, 1]) { const poste = new THREE.Mesh(GEO.cil, MAT.barro2); poste.scale.set(0.24, postes, 0.24); poste.position.set(s * ancho * 0.3, 0, -0.14); poste.castShadow = true; g.add(poste); }
    g.add(fondo, placa);
    g.scale.setScalar(0.001);
    mundo.add(g);
    letreros.push({ g, i, v: 0, e: 0.001 });
    return g;
  }

  // ---------- texturas (tipos del kit y logotipo del cliente) ----------
  const fuentes = document.fonts ? Promise.race([document.fonts.load('700 100px "neue-haas-grotesk-text"'), new Promise((r) => setTimeout(r, 2500))]) : Promise.resolve();
  const [logo, marca] = await Promise.all([cargarImagen(new URL('../img/logo.webp', import.meta.url).href), cargarImagen(new URL('../img/favicon.png', import.meta.url).href), fuentes]);

  // =============================================================================================================
  // PORTADA · el centro de Guaymas, frente a la bahía. El corporativo es la casona de dos pisos en esquina de la
  // calle 23: aplanado crema, pilastras y cornisas café claro, balcones con barandal y faroles en la banqueta.
  // Alrededor, manzanas de casonas blancas y la parroquia; arriba a la izquierda los cerros, arriba a la derecha
  // el malecón con sus palmas y los barcos camaroneros. Las vías rojas del grupo corren por las calles.
  // =============================================================================================================
  // una cara visible del edificio: 'x' es la fachada +x (corre en z), 'z' la fachada +z (corre en x)
  function enCara(b, cara, t, y, fuera, largo, alto, grueso, m) {
    if (cara === 'x') L.add('filo', m, b.x + b.w / 2 + fuera, y, b.z - b.d / 2 + t, grueso, alto, largo);
    else L.add('filo', m, b.x - b.w / 2 + t, y, b.z + b.d / 2 + fuera, largo, alto, grueso);
  }
  function farol(x, z) {
    L.add('cil', 'oscuro', x, 0.22, z, 0.24, 4.6, 0.24);
    L.add('cil', 'oscuro', x, 0.22, z, 0.5, 0.5, 0.5);
    L.add('filo', 'oscuro', x, 3.75, z, 1.7, 0.1, 0.1, Math.PI / 4);
    for (const s of [-1, 1]) L.add('esf', 'barro', x + s * 0.6, 4.15, z - s * 0.6, 0.62, 0.62, 0.62);
    L.add('esf', 'barro', x, 5.05, z, 0.66, 0.66, 0.66);
  }
  // casona: banqueta, zócalo, pilastras, cornisa entre pisos y de remate, vanos con marco; arriba balcones
  function casona(x, z, w, d, h, { pisos = 2, cuerpo = 'barro', moldura = 'barro2', madera = 'oscuro', esquina = false, balcon = true, puertaCada = 3 } = {}) {
    const b = { x, z, w, d };
    reserva(x, z, w + 2, d + 2);
    L.add('losa', 'linea', x + 0.6, 0, z + 0.6, w + 3.4, 0.22, d + 3.4);
    const y0 = 0.22, hp = h / pisos;
    L.add('caja', cuerpo, x, y0, z, w, h, d);
    L.add('filo', moldura, x, y0, z, w + 0.24, 0.75, d + 0.24);                          // zócalo
    for (let p = 1; p < pisos; p++) L.add('filo', moldura, x, y0 + p * hp - 0.3, z, w + 0.5, 0.42, d + 0.5);   // cornisa entre pisos
    L.add('filo', moldura, x, y0 + h - 0.55, z, w + 0.8, 0.6, d + 0.8);                  // cornisa de remate
    L.add('filo', cuerpo, x, y0 + h + 0.05, z, w + 0.2, 0.55, d + 0.2);                  // pretil
    L.add('filo', moldura, x, y0 + h + 0.6, z, w + 0.4, 0.16, d + 0.4);
    if (esquina) L.add('cil', moldura, x + w / 2 - 0.35, y0, z + d / 2 - 0.35, 1.7, h, 1.7);
    for (const cara of ['x', 'z']) {
      const largo = cara === 'x' ? d : w;
      const n = Math.max(2, Math.round(largo / 3.6)), bahia = largo / n;
      for (let i = 0; i <= n; i++) {
        if (esquina && i === n) continue;
        enCara(b, cara, Math.min(largo - 0.35, Math.max(0.35, i * bahia)), y0, 0.08, 0.8, h - 0.6, 0.16, moldura);   // pilastras
      }
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) * bahia;
        for (let p = 0; p < pisos; p++) {
          const yb = y0 + p * hp;
          if (p === 0) {
            const puerta = puertaCada && i % puertaCada === 1;
            const vw = puerta ? 1.3 : bahia * 0.46, vh = puerta ? hp * 0.66 : hp * 0.44, vy = puerta ? yb : yb + hp * 0.22;
            enCara(b, cara, t, vy - (puerta ? 0 : 0.22), 0.05, vw + 0.5, vh + (puerta ? 0.25 : 0.44), 0.1, moldura);
            enCara(b, cara, t, vy, 0.1, vw, vh, 0.06, puerta ? madera : 'ventana');
          } else {
            const vw = 1.15, vh = hp * 0.6, vy = yb + 0.45;
            enCara(b, cara, t, vy, 0.05, vw + 0.5, vh + 0.4, 0.1, moldura);
            enCara(b, cara, t, vy, 0.1, vw, vh, 0.06, madera);
            enCara(b, cara, t, vy + vh * 0.55, 0.12, vw * 0.8, vh * 0.3, 0.04, 'ventana');
            if (balcon) {
              enCara(b, cara, t, vy - 0.12, 0.55, vw + 0.9, 0.2, 0.9, moldura);
              enCara(b, cara, t, vy + 0.95, 0.96, vw + 0.8, 0.08, 0.08, 'oscuro');
              for (const k of [-0.5, -0.17, 0.17, 0.5]) enCara(b, cara, t + k * (vw + 0.7), vy + 0.08, 0.96, 0.06, 0.88, 0.06, 'oscuro');
            }
          }
        }
      }
    }
    return y0 + h + 0.6;
  }

  // el corporativo de Grupo Vejar, en la esquina frente a la plaza de donde sale la ruta
  const techoHQ = casona(0.5, -7, 16, 13, 9.4, { cuerpo: 'crema', moldura: 'moldura', madera: 'madera', esquina: true, puertaCada: 3 });
  if (logo) letrero(-1.2, -8.6, techoHQ, 8.6, texturaImagen(logo), -1, { postes: 0.7 });
  for (const [fx, fz] of [[10.6, -12], [10.6, -3], [6, 1.9], [-4, 1.9]]) farol(fx, fz);
  personas(-5, 3.4, 2); personas(10.4, 2.6, 2);
  // manzanas vecinas: casonas blancas de uno y dos pisos
  casona(-23, -7, 15, 13, 8.2, { puertaCada: 2 });
  casona(0.5, -28, 16, 11, 5.4, { pisos: 1, puertaCada: 2 });
  casona(-23, -28, 15, 11, 8.6, { balcon: false });
  casona(-46, -7, 13, 13, 5.4, { pisos: 1 });
  casona(-46, -28, 13, 11, 8.2);
  casona(-23, -50, 15, 12, 5.6, { pisos: 1 });
  casona(-46, -50, 13, 12, 8.4, { balcon: false });
  casona(-72, 16, 10, 8, 5, { pisos: 1 });
  // la parroquia: nave, cúpula y dos torres con campanario, frente a su atrio
  {
    const [px, pz] = [0.5, -54];
    reserva(px, pz, 18, 22);
    L.add('losa', 'linea', px, 0, pz, 19, 0.22, 24);
    L.add('caja', 'barro', px, 0.22, pz - 2, 11, 9, 16);
    L.add('filo', 'barro2', px, 9.0, pz - 2, 11.8, 0.5, 16.8);
    L.add('cil', 'barro', px, 9.2, pz - 6, 6.4, 2.2, 6.4);
    L.add('esf', 'barro', px, 11.4, pz - 6, 6.2, 5.2, 6.2);
    L.add('cil', 'barro2', px, 13.6, pz - 6, 0.8, 1.4, 0.8);
    L.add('caja', 'barro', px, 0.22, pz + 6.5, 13.4, 11.5, 2.4);                       // fachada
    L.add('filo', 'ventana', px, 0.22, pz + 7.74, 2.6, 5.2, 0.06);                     // portada
    L.add('filo', 'barro2', px, 5.42, pz + 7.75, 3.6, 0.6, 0.12);
    L.add('esf', 'ventana', px, 8.3, pz + 7.7, 1.6, 1.6, 0.1);                         // óculo
    for (const s of [-1, 1]) {
      const tx = px + s * 5.4, tz = pz + 6.5;
      L.add('caja', 'barro', tx, 0.22, tz, 3.6, 15, 3.6);
      L.add('filo', 'barro2', tx, 15.2, tz, 4.2, 0.5, 4.2);
      L.add('caja', 'barro', tx, 15.7, tz, 3, 3.4, 3);
      L.add('filo', 'oscuro', tx + 1.52, 16.3, tz, 0.06, 2.1, 1.1);
      L.add('filo', 'oscuro', tx, 16.3, tz + 1.52, 1.1, 2.1, 0.06);
      L.add('esf', 'barro', tx, 19.1, tz, 2.8, 2.6, 2.8);
      L.add('cil', 'barro2', tx, 20.2, tz, 0.3, 1.2, 0.3);
    }
    for (const s of [-1, 1]) palma(px + s * 7.2, pz + 10.6, 6);
  }
  // plaza frente al corporativo: palmas a los lados del arranque
  for (const z of [11, 19]) { palma(-6.5, z); palma(6.5, z, 6); }
  // malecón: paseo con barandal, palmas y faroles a lo largo de la orilla; barcos camaroneros en fila
  {
    const zm = ORILLA_Z + 2.6, xm = ORILLA_X - 2.6;
    L.add('losa', 'linea', 76, 0, zm, 108, 0.24, 5.2);
    L.add('losa', 'linea', xm, 0, -96, 5.2, 0.24, 140);
    L.add('filo', 'barro2', 76, -2.2, ORILLA_Z - 0.3, 110, 2.7, 0.6);
    L.add('filo', 'barro2', ORILLA_X + 0.3, -2.2, -96, 0.6, 2.7, 142);
    L.add('filo', 'barro2', 76, 0.24, ORILLA_Z + 0.25, 108, 0.7, 0.3);
    L.add('filo', 'barro2', ORILLA_X - 0.25, 0.24, -96, 0.3, 0.7, 140);
    for (let x = 34; x <= 126; x += 8) { palma(x, zm, 5.8 + (x % 16 ? 0 : 0.8)); farol(x + 4, zm + 1.6); }
    for (let z = -46; z >= -158; z -= 8) { palma(xm, z, 5.8 + (z % 16 ? 0.8 : 0)); farol(xm + 1.6, z - 4); }
    ocupado.push([ORILLA_X - 6, -170, 130, ORILLA_Z + 6]);
    // camaroneros: casco, caseta, mástil y las dos plumas abiertas
    const CAMARONERO = [
      ['caja', 'barro2', 0, 0, 0, 11, 2.6, 3.6], ['filo', 'oscuro', 0, 0.1, 0, 11.2, 0.5, 3.7],
      ['caja', 'barro', 2.4, 2.6, 0, 3.4, 2.2, 2.8], ['filo', 'ventana', 4.13, 3.5, 0, 0.06, 0.8, 2.2],
      ['cil', 'barro', 0.2, 2.6, 0, 0.28, 8.5, 0.28],
      ['filo', 'barro2', 0.2, 8.2, 0, 0.18, 6.5, 0.18, -1.05, 0], ['filo', 'barro2', 0.2, 8.2, 0, 0.18, 6.5, 0.18, 1.05, 0],
      ['cil', 'barro2', -3.6, 2.6, 0, 0.2, 3.2, 0.2],
    ];
    for (const [bx, bz] of [[ORILLA_X + 4.4, -58], [ORILLA_X + 4.4, -66], [ORILLA_X + 4.4, -74]]) colocar(CAMARONERO, bx, bz, -Math.PI / 2, 1, -3.2);
    for (const [bx, bz, r] of [[60, -78, 0.6], [92, -120, -0.4], [54, -150, 1.2]]) colocar(CAMARONERO, bx, bz, r, 0.9, -3.1);
  }
  // los cerros detrás del centro: lomas suaves de barro
  for (const [cx, cz, rx, rz, h] of [[-150, -70, 70, 48, 26], [-128, 44, 52, 42, 18], [-110, -170, 80, 56, 34], [-40, -150, 44, 34, 16]]) {
    L.add('esf', 'cerro', cx, -h * 0.25, cz, rx * 2, h * 2, rz * 2);
    ocupado.push([cx - rx, cz - rz, cx + rx, cz + rz]);
  }
  // vías rojas: líneas dobles que corren por las calles
  const vias = [];
  function via(pts) {
    const curva = crearRuta(pts.map(([x, z]) => V(x, z)), 4);
    const n = Math.ceil(curva.getLength() * 1.5);
    for (const off of [-0.5, 0.5]) {
      const g = cintaGeo(curva, 0.3, n, 0.07, off);
      const m = new THREE.Mesh(g, MAT.rojo);
      m.receiveShadow = true;
      g.setDrawRange(0, 0);
      mundo.add(m);
      vias.push({ g, total: n * 6 });
    }
  }
  via([[-110, -17], [-11, -17], [-11, 3], [-3, 3]]);
  via([[-11, -110], [-11, -17]]);
  via([[90, -17], [12, -17], [12, 3], [3, 3]]);
  via([[12, -110], [12, -17]]);
  ocupado.push([-111, -19, 13, -15], [-13, -111, -9, 4], [10, -111, 14, 4], [-111, 1, 91, 5]);

  // =============================================================================================================
  // 01 · AZX · Door to Port desde EE. UU. Pórtico sobre la carretera y terminal de cruce con cuatro tráileres
  // atracados en fila.
  // =============================================================================================================
  {
    predio(24, 38, 36, 30);
    nave(17, 38, 12, 24, 5.5, 2, { andenes: 4 });
    for (let i = 0; i < 4; i++) camion(29.6, 29 + i * 6, 0);
    personas(28, 52, 2);
    // pórtico de carretera
    for (const s of [-1, 1]) { L.add('caja', 'barro2', s * 5.4, 0, 44, 0.7, 8.6, 0.7); L.add('caja', 'barro2', s * 5.4, 0, 44, 1.4, 0.4, 1.4); }
    L.add('caja', 'barro', 0, 8.2, 44, 12.4, 1.1, 1.1);
    letrero(0, 44.8, 7.9, 8.6, texturaTexto('EE. UU. › GUAYMAS'), 0, { rot: 0, postes: 0.01 });
    letrero(17, 38, 7.6, 7.6, texturaTexto('AZX'), 0);
  }

  // =============================================================================================================
  // 02 · Sonora Logistics · transporte terrestre. Seis tractocamiones en batería, taller y oficina.
  // =============================================================================================================
  {
    predio(92, 38, 40, 34);
    for (let i = 0; i < 6; i++) {
      camion(78 + i * 4.2, 46, Math.PI / 2);
      L.add('filo', 'linea', 76 + i * 4.2, 0.17, 46, 0.18, 0.02, 12.5);
    }
    L.add('filo', 'linea', 76 + 6 * 4.2, 0.17, 46, 0.18, 0.02, 12.5);
    nave(102, 30, 13, 12, 6, 2.4, { andenes: 0 });
    edificio(80, 27, 9, 8, 7, { tipo: 'cinta' });
    letrero(80, 27, 7.4, 8.8, texturaTexto('SONORA LOGISTICS'), 1);
    personas(92, 36, 2);
    colocar(MONTA, 106, 44, -Math.PI / 2);
  }

  // =============================================================================================================
  // 03 · AAVSA · servicios aduanales. Techumbre de la aduana sobre la carretera, casetas, plumas y semáforo
  // fiscal; la oficina de la agencia a la derecha.
  // =============================================================================================================
  const semaforo = {};
  {
    for (const cx of [56.6, 71.4]) for (const cz of [98, 106, 114]) L.add('cil', 'barro2', cx, 0, cz, 0.6, 6.4, 0.6);
    L.add('caja', 'barro', 64, 6.4, 106, 19, 0.7, 20);
    L.add('filo', 'barro2', 64, 7.1, 106, 17.6, 0.5, 18.6);
    L.add('filo', 'ventana', 73.53, 6.62, 106, 0.05, 0.26, 19.2);   // franja de luz del faldón
    L.add('filo', 'ventana', 64, 6.62, 116.03, 18.4, 0.26, 0.05);
    for (const cx of [62.2, 65.8]) for (const cz of [99, 104, 109, 114]) L.add('filo', 'linea', cx, 0.05, cz, 0.22, 0.03, 2.4);
    for (const cx of [56.6, 71.4]) { L.add('caja', 'barro2', cx, 0, 106, 2.2, 0.35, 18); L.add('caja', 'barro', cx, 0.35, 108, 1.7, 2.6, 2.4); L.add('filo', 'ventana', cx + 0.88, 1.5, 108, 0.05, 1.0, 1.8); }
    L.add('filo', 'barro2', 60.4, 1.0, 100.5, 6.4, 0.2, 0.2);   // plumas
    L.add('filo', 'barro2', 67.6, 1.0, 100.5, 6.4, 0.2, 0.2);
    ocupado.push([54, 94, 74, 118]);
    // semáforo fiscal: rojo al llegar, verde cuando pasa la ruta
    L.add('cil', 'barro2', 70, 0, 96, 0.3, 4.8, 0.3);
    L.add('caja', 'barro', 70, 4.8, 96, 1.0, 2.1, 1.0);
    const luz = (color, y) => { const m = new THREE.Mesh(GEO.esf, new THREE.MeshStandardMaterial({ color: 0xBFCBD4, emissive: color, emissiveIntensity: 0 })); m.position.set(70.36, y, 96.36); m.scale.setScalar(0.56); mundo.add(m); return m; };
    semaforo.rojo = luz(C.rojo, 6.35); semaforo.verde = luz(C.verde, 5.5);
    predio(94, 102, 36, 32);
    const t = edificio(92, 108, 14, 10, 10, { tipo: 'cinta' });
    letrero(92, 108, t, 8, texturaTexto('AAVSA'), 2);
    nave(103, 92, 10, 10, 5, 2, { andenes: 0, traga: false });
    camion(88, 92, Math.PI / 2);
    personas(84, 114, 3);
    personas(73.5, 110, 2);
  }

  // =============================================================================================================
  // 04 · Aceros de Sonora · almacén y maniobras. Como su patio en la salida de Guaymas: una nave larga de techo
  // claro con su anexo más bajo, el patio de acero en filas bajo la grúa viajera, la caseta de acceso con su
  // portón y cerca, la torre de luz, palmas junto a la entrada y un volteo esperando turno.
  // =============================================================================================================
  {
    predio(152, 100, 44, 40);
    nave(144, 93, 15, 30, 7.6, 3, { andenes: 0 });
    // anexo de techo plano pegado a la nave
    reserva(159, 90, 13, 22);
    L.add('caja', 'barro2', 159, 0, 90, 12, 5.6, 22);
    L.add('filo', 'barro', 159, 5.5, 90, 12.6, 0.5, 22.6);
    for (let i = 0; i < 3; i++) L.add('filo', 'ventana', 165.04, 0.2, 82 + i * 7.5, 0.06, 4, 4.6);
    L.add('filo', 'ventana', 159, 1.4, 101.04, 9.4, 0.9, 0.06);
    // patio de acero: rollos en cuna y atados de lámina, en filas exactas
    for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) {
      const rx = 139 + i * 3.4, rz = 113 + j * 3.6;
      L.add('filo', 'barro2', rx, 0.16, rz, 2.4, 0.5, 1.6);
      L.add('cilc', 'barro2', rx, 1.48, rz, 2.4, 1.4, 2.4, 0, Math.PI / 2, 0);
      L.add('cilc', 'barro', rx, 1.48, rz + 0.72, 1.0, 0.04, 1.0, 0, Math.PI / 2, 0);
    }
    for (const gx of [135.5, 160.5]) for (const gz of [110, 120]) L.add('caja', 'barro', gx, 0, gz, 0.8, 9, 0.8);
    for (const gz of [110, 120]) L.add('caja', 'barro', 148, 9, gz, 26, 0.9, 0.9);
    L.add('caja', 'barro2', 150, 9.6, 115, 2.4, 1.2, 11.4);
    L.add('cil', 'oscuro', 150, 5.4, 115, 0.12, 4.2, 0.12);
    for (let k = 0; k < 3; k++) for (let i = 0; i < 4 - k; i++) L.add('filo', 'barro2', 169.5, 0.16 + k * 0.72, 93 + i * 1.5 + k * 0.75, 7, 0.7, 1.2);
    // frente a la carretera: cerca de reja, portón corredizo abierto y caseta de vigilancia
    const zc = 122.6;
    for (const [x0, x1] of [[130, 161], [170, 174]]) {
      const n = Math.round((x1 - x0) / 3);
      L.add('filo', 'oscuro', (x0 + x1) / 2, 2.1, zc, x1 - x0, 0.12, 0.12);
      L.add('filo', 'oscuro', (x0 + x1) / 2, 0.3, zc, x1 - x0, 0.12, 0.12);
      for (let k = 0; k <= n; k++) L.add('filo', 'oscuro', x0 + (x1 - x0) * k / n, 0.16, zc, 0.16, 2.1, 0.16);
    }
    L.add('filo', 'oscuro', 157, 0.3, zc + 0.5, 7.6, 1.8, 0.1);
    L.add('caja', 'barro', 172, 0.16, 119.2, 2.6, 3.1, 2.6);
    L.add('filo', 'barro2', 172, 3.26, 119.2, 3.2, 0.3, 3.2);
    L.add('filo', 'ventana', 173.33, 1.3, 119.2, 0.05, 1.2, 1.9);
    L.add('filo', 'ventana', 172, 1.3, 120.53, 1.9, 1.2, 0.05);
    // torre de luz
    L.add('cil', 'barro2', 132.5, 0.16, 120.4, 0.5, 15, 0.5);
    L.add('filo', 'barro', 132.5, 15, 120.4, 2.6, 0.24, 0.5, Math.PI / 4);
    for (const s of [-1, 0, 1]) L.add('caja', 'barro', 132.5 + s * 0.65, 15.25, 120.4 - s * 0.65, 0.7, 0.55, 0.7);
    for (const z of [82, 88.5]) palma(170.5, z, 6.4);
    // volteo: cabina y caja de volteo
    colocar([
      ['filo', 'oscuro', 0, 0.55, 0, 8.4, 0.34, 1.5],
      ['caja', 'barro', 3.2, 0.75, 0, 2.2, 2.5, 2.4], ['caja', 'barro', 2.9, 3.25, 0, 1.5, 0.6, 2.2],
      ['filo', 'ventana', 4.32, 2.05, 0, 0.06, 0.95, 2.0],
      ['caja', 'barro2', -1.2, 1.0, 0, 5.6, 2.2, 2.5], ['filo', 'barro', -1.2, 3.1, 0, 5.8, 0.18, 2.6],
      ['rueda', 'oscuro', 3.4, 0.55, 1.0, 1, 1, 1], ['rueda', 'oscuro', 3.4, 0.55, -1.0, 1, 1, 1],
      ['rueda', 'oscuro', -2.2, 0.55, 1.0, 1, 1, 1], ['rueda', 'oscuro', -2.2, 0.55, -1.0, 1, 1, 1],
      ['rueda', 'oscuro', -3.4, 0.55, 1.0, 1, 1, 1], ['rueda', 'oscuro', -3.4, 0.55, -1.0, 1, 1, 1],
    ], 166.5, 110, -Math.PI / 2);
    colocar(MONTA, 158, 104.5, Math.PI);
    personas(171, 104, 2);
    L.add('filo', 'barro2', 112, 0, 121.5, 14, 0.3, 4.4);
    L.add('caja', 'barro', 112, 0, 116.5, 3.4, 3, 2.8);
    L.add('filo', 'ventana', 113.72, 1.2, 116.5, 0.05, 1.1, 2);
    reserva(112, 119, 15, 9);
    letrero(144, 93, 11.4, 11.5, texturaTexto('ACEROS DE SONORA'), 3);
  }

  // =============================================================================================================
  // 05 · ADPV · básculas. Antes de SEISA, a pie de carretera: dos básculas camioneras con su marco de acero, un
  // tractocamión pesándose, plumas en cada extremo, el tablero del peso y la oficina con su letrero.
  // =============================================================================================================
  {
    predio(111, 160, 26, 30);
    for (const bx of [113, 119]) {
      L.add('caja', 'barro2', bx, 0.16, 160, 3.6, 0.24, 22);
      for (const s of [-1, 1]) L.add('filo', 'oscuro', bx + s * 1.86, 0.16, 160, 0.12, 0.3, 22.2);
      for (let k = 1; k < 6; k++) L.add('filo', 'linea', bx, 0.41, 149 + k * 3.667, 3.4, 0.02, 0.14);
      for (const pz of [147.6, 172.4]) {
        L.add('caja', 'barro', bx - 2.3, 0.16, pz, 0.5, 1.3, 0.5);
        L.add('filo', 'barro2', bx, 1.15, pz, 4.2, 0.18, 0.18);
        L.add('filo', 'rojo', bx + 0.6, 1.15, pz, 0.6, 0.2, 0.2);
      }
    }
    camion(119, 160, Math.PI / 2);
    // tablero del peso, de frente a la báscula
    L.add('caja', 'barro2', 116, 0.16, 145.4, 0.3, 4.4, 0.3);
    L.add('caja', 'barro', 116, 4.4, 145.4, 3.2, 1.5, 0.5);
    L.add('filo', 'oscuro', 116, 4.65, 145.67, 2.6, 1.0, 0.06);
    L.add('filo', 'rojo', 116, 5.0, 145.71, 1.8, 0.3, 0.04);
    // caseta del basculista, con ventana a las básculas
    L.add('caja', 'barro', 107.4, 0.16, 150, 3.4, 3, 3.6);
    L.add('filo', 'ventana', 109.13, 1.4, 150, 0.06, 1.1, 2.6);
    L.add('caja', 'barro2', 107.4, 3.16, 150, 4, 0.3, 4.2);
    const t = edificio(104, 165, 8, 10, 7, { tipo: 'cinta' });
    letrero(104, 165, t, 7.2, texturaTexto('ADPV'), 4);
    personas(110, 155, 2);
  }

  // =============================================================================================================
  // 06 · SEISA · supervisión y reexpedición. Tres pilas de granel en fila decreciente, la banda que lleva la carga
  // al buque de MACOVE, la torre de inspección y el laboratorio.
  // =============================================================================================================
  {
    predio(152, 164, 40, 36);
    for (const [cz, r, h] of [[152, 13, 7], [165, 11, 6], [176.5, 8.5, 4.6]]) { L.add('cono', 'barro2', 144, 0.16, cz, r, h, r); L.add('cil', 'barro2', 144, 0.16, cz, r * 1.02, 0.25, r * 1.02); }
    const x0 = 152, x1 = 214, y0 = 1.2, y1 = 13, zb = 164;
    const larg = Math.hypot(x1 - x0, y1 - y0), angB = Math.atan2(y1 - y0, x1 - x0);
    L.add('filo', 'barro', (x0 + x1) / 2, (y0 + y1) / 2 - 0.4, zb, larg, 0.8, 1.6, 0, 0, angB);
    for (let k = 1; k < 5; k++) { const x = x0 + (x1 - x0) * k / 5, y = y0 + (y1 - y0) * k / 5; L.add('caja', 'barro2', x, 0, zb, 0.7, y - 0.3, 2.2); }
    L.add('caja', 'barro', x0 - 1.5, 0, zb, 3.4, 3.2, 3.4);
    L.add('caja', 'barro2', 166, 0, 150, 1.4, 15, 1.4);
    L.add('caja', 'barro', 166, 15, 150, 4.4, 3.2, 4.4);
    L.add('filo', 'ventana', 168.23, 15.9, 150, 0.06, 1.5, 3.4);
    L.add('filo', 'ventana', 166, 15.9, 152.23, 3.4, 1.5, 0.06);
    L.add('caja', 'barro2', 166, 18.2, 150, 5.2, 0.4, 5.2);
    reserva(166, 150, 6, 6);
    const t = edificio(165, 176, 10, 8, 6, { tipo: 'cinta' });
    letrero(165, 176, t, 7.6, texturaTexto('SEISA'), 5);
    personas(156, 154, 2);
    camion(156, 182, 0);
  }

  // =============================================================================================================
  // 07 · MACOVE · agenciamiento de buques. Granelero atracado bajo la banda de SEISA, remolcador y lancha de
  // prácticos; la agencia frente al muelle.
  // =============================================================================================================
  let remolcador, lancha;
  function buque(x, z, largo, manga, tipo, giro = -Math.PI / 2) {
    const g = new THREE.Group();
    const s = new THREE.Shape();
    s.moveTo(-largo / 2 + 2, -manga / 2); s.lineTo(largo / 2 - 11, -manga / 2); s.quadraticCurveTo(largo / 2 - 1, -manga / 2, largo / 2 + 1, 0);
    s.quadraticCurveTo(largo / 2 - 1, manga / 2, largo / 2 - 11, manga / 2); s.lineTo(-largo / 2 + 2, manga / 2);
    s.quadraticCurveTo(-largo / 2, manga / 2, -largo / 2, manga / 2 - 2); s.lineTo(-largo / 2, -manga / 2 + 2); s.quadraticCurveTo(-largo / 2, -manga / 2, -largo / 2 + 2, -manga / 2);
    const geo = new THREE.ExtrudeGeometry(s, { depth: 6, bevelEnabled: true, bevelSize: 0.35, bevelThickness: 0.35, bevelSegments: 2 });
    geo.rotateX(-Math.PI / 2);
    const casco = new THREE.Mesh(geo, MAT.barro2); casco.castShadow = casco.receiveShadow = true;
    const linea = new THREE.Mesh(geo, MAT.oscuro); linea.scale.set(1.004, 0.3, 1.02); linea.position.y = -0.05;
    g.add(casco, linea);
    const P = [];
    const yC = 6.3;
    P.push(['caja', 'barro', -largo / 2 + 6, yC, 0, 7.5, 3, manga - 2.4], ['caja', 'barro', -largo / 2 + 6.4, yC + 3, 0, 6.6, 2.8, manga - 3.2], ['caja', 'barro', -largo / 2 + 6.8, yC + 5.8, 0, 5.8, 2.4, manga - 4]);
    P.push(['caja', 'barro', -largo / 2 + 7.6, yC + 8.2, 0, 3.6, 1.5, manga + 1.4]);
    for (let k = 0; k < 3; k++) P.push(['filo', 'ventana', -largo / 2 + 6 + (7.5 - k * 0.9) / 2 + 0.03 + k * 0.4, yC + 1 + k * 2.9, 0, 0.06, 1.0, manga - 3.2 - k]);
    P.push(['filo', 'ventana', -largo / 2 + 9.43, yC + 8.6, 0, 0.06, 0.8, manga + 1]);
    for (const sz of [-1, 1]) P.push(['filo', 'ventana', -largo / 2 + 6.4, yC + 3.9, sz * ((manga - 3.2) / 2 + 0.03), 5, 0.9, 0.06]);
    P.push(['cil', 'barro2', -largo / 2 + 2.6, yC + 6, 0, 2, 5.4, 2], ['cil', 'oscuro', -largo / 2 + 2.6, yC + 10.6, 0, 2.06, 0.8, 2.06]);
    P.push(['cil', 'barro2', largo / 2 - 5, yC, 0, 0.4, 6, 0.4]);
    if (tipo === 'contenedores') {
      const alturas = [2, 3, 4, 4, 4, 3, 3];
      const bahias = Math.floor((largo - 22) / 6.4);
      for (let i = 0; i < bahias; i++) for (let j = 0; j < 4; j++) {
        const nh = alturas[i % alturas.length] - (j === 0 || j === 3 ? 1 : 0);
        for (let k = 0; k < nh; k++) P.push(['cont', (i + j + k) % 4 === 0 ? 'cont2' : 'cont', -largo / 2 + 14 + i * 6.4, yC + k * 2.6, (j - 1.5) * 2.5, 6.1, 2.6, 2.44]);
      }
    } else {
      for (let i = 0; i < 5; i++) P.push(['caja', 'barro', -largo / 2 + 15.5 + i * 8, yC, 0, 6.6, 1.1, manga - 3.4]);
      for (let i = 0; i < 4; i++) {
        const cx = -largo / 2 + 19.5 + i * 8;
        P.push(['cil', 'barro2', cx, yC, manga / 2 - 1.6, 0.9, 5.4, 0.9]);
        P.push(['caja', 'barro', cx, yC + 5.4, manga / 2 - 1.6, 1.6, 1.2, 1.6]);
        P.push(['filo', 'barro2', cx + 3, yC + 6.6, manga / 2 - 1.6, 8, 0.36, 0.36, 0, 0.5]);
      }
    }
    for (const p of P) {
      const [geom, m, px, py, pz, sx, sy, sz, rx = 0, rz = 0] = p;
      const k = new THREE.Mesh(GEO[geom], MAT[m]); k.position.set(px, py, pz); k.scale.set(sx, sy, sz); k.rotation.set(rx, 0, rz); k.castShadow = k.receiveShadow = true; g.add(k);
    }
    g.position.set(x, -2.6, z);
    g.rotation.y = giro;   // -π/2: la proa hacia la cámara (+z); π/2: la proa hacia el fondo
    mundo.add(g);
    return g;
  }
  {
    buque(MUELLE + 10.5, 170, 60, 12, 'granel');
    const t = edificio(186, 148, 10, 10, 8, { tipo: 'reja' });
    letrero(186, 148, t, 8.8, texturaTexto('MACOVE'), 6);
    personas(199, 176, 3);
    personas(199, 196, 2);
    remolcador = new THREE.Group();
    {
      const s = new THREE.Shape(); s.moveTo(-3, -1.6); s.lineTo(2, -1.6); s.quadraticCurveTo(3.6, -1.2, 3.8, 0); s.quadraticCurveTo(3.6, 1.2, 2, 1.6); s.lineTo(-3, 1.6); s.closePath();
      const g = new THREE.ExtrudeGeometry(s, { depth: 1.9, bevelEnabled: true, bevelSize: 0.35, bevelThickness: 0.35, bevelSegments: 2 }); g.rotateX(-Math.PI / 2);
      const casco = new THREE.Mesh(g, MAT.barro); casco.castShadow = true;
      const cab = new THREE.Mesh(GEO.caja, MAT.barro2); cab.scale.set(2.4, 1.7, 2.1); cab.position.set(-0.2, 2.1, 0); cab.castShadow = true;
      const vid = new THREE.Mesh(GEO.filo, MAT.ventana); vid.scale.set(0.05, 0.6, 1.7); vid.position.set(1.02, 2.9, 0);
      const def = new THREE.Mesh(GEO.cilc, MAT.oscuro); def.scale.set(3.6, 0.5, 3.6); def.position.set(-0.4, 0.3, 0);
      remolcador.add(def, casco, cab, vid);
      remolcador.position.y = -2.2;
      mundo.add(remolcador);
    }
    lancha = remolcador.clone();
    lancha.scale.setScalar(0.62);
    mundo.add(lancha);
  }

  // =============================================================================================================
  // 08 · SEOPSA · logística y fletes. Dos grúas de muelle gemelas sobre un portacontenedores, el patio en bloques
  // exactos y la oficina.
  // =============================================================================================================
  const carros = [];
  {
    buque(MUELLE + 11, 270, 64, 13, 'contenedores');
    const ang = (dx, dy) => Math.atan2(-dx, dy);
    const GRUA = [
      ...[[-5, -6], [-5, 6], [5, -6], [5, 6]].map(([x, z]) => ['caja', 'barro', x, 0, z, 1.0, 23, 1.0]),
      ...[-6, 6].map((z) => ['caja', 'barro', 0, 21.6, z, 11.4, 1.5, 1.1]),
      ...[-5, 5].map((x) => ['caja', 'barro', x, 21.6, 0, 1.1, 1.5, 13]),
      ...[-6, 6].map((z) => ['filo', 'barro2', 0, 0.8, z, 10, 0.8, 0.7]),
      ...[-6, 6].map((z) => ['filo', 'barro2', -5, 3, z, 0.35, 19.8, 0.35, 0, ang(10, 17)]),
      ['caja', 'barro2', 13, 23.2, 0, 46, 1.5, 2.6],
      ['caja', 'barro', -10, 23.2, 0, 7, 3.4, 5],
      ...[-1.5, 1.5].map((z) => ['caja', 'barro', 0, 23, z, 0.8, 10, 0.8]),
      ['filo', 'barro2', 0, 33, 0, 0.3, 36, 0.3, 0, ang(35, -8.5)],
      ['filo', 'barro2', 0, 33, 0, 0.3, 14.5, 0.3, 0, ang(-13, -8.5)],
      ...[-6.2, 6.2].map((z) => ['filo', 'oscuro', 0, 0, z, 13, 0.5, 1.0]),
    ];
    for (const gz of [256, 278]) {
      colocar(GRUA, MUELLE - 5, gz, 0, 0.72);
      const carro = new THREE.Group();
      const c1 = new THREE.Mesh(GEO.caja, MAT.barro); c1.scale.set(2.6, 1.8, 3.2); c1.castShadow = true;
      const cable = new THREE.Mesh(GEO.filo, MAT.oscuro); cable.scale.set(0.08, 6, 0.08); cable.position.y = -6;
      const esp = new THREE.Mesh(GEO.filo, MAT.barro2); esp.scale.set(2.4, 0.5, 6.4); esp.position.y = -6.5;
      carro.add(c1, cable, esp);
      carro.position.set(MUELLE - 5, 21.4 * 0.72 - 1.4, gz);
      mundo.add(carro);
      carros.push({ g: carro, base: MUELLE - 5, fase: gz * 0.13 });
    }
    predio(166, 252, 34, 46);
    for (let b = 0; b < 2; b++) for (let f = 0; f < 2; f++) for (let r = 0; r < 4; r++) {
      const cx = 158 + f * 15, cz = 236 + b * 18 + r * 2.9;
      const nh = r === 1 || r === 2 ? 3 : 2;
      for (let k = 0; k < nh; k++) contenedor(cx, 0.16 + k * 2.6, cz, 0, (b + f + r + k) % 3 === 0 ? 'cont2' : 'cont');
    }
    for (const gx of [151, 165]) for (const gz of [233.5, 247.5]) L.add('caja', 'barro', gx, 0, gz, 0.7, 10.5, 0.7);
    for (const gz of [233.5, 247.5]) L.add('caja', 'barro', 158, 10.5, gz, 15, 0.9, 0.9);
    L.add('caja', 'barro2', 160, 11.1, 240.5, 2.6, 1.2, 15.2);
    const t = edificio(172, 286, 10, 10, 8, { tipo: 'cinta' });
    letrero(172, 286, t, 8.8, texturaTexto('SEOPSA'), 7);
    personas(198, 266, 2);
    camion(184, 276, -Math.PI / 2);
  }

  // ---------- Punta de Lastre: los tanques redondos de la terminal, junto a la plaza del final ----------
  {
    predio(146, 293, 30, 24);
    for (const [tx, tz, r, h] of [[137.5, 286, 5.2, 7.5], [150, 286, 5.2, 7.5], [143.5, 298.5, 4.4, 6.2], [155, 298.5, 4.4, 6.2]]) {
      L.add('cil', 'barro', tx, 0.16, tz, r * 2, h, r * 2);
      L.add('esf', 'barro', tx, 0.16 + h, tz, r * 2, r * 0.7, r * 2);
      L.add('cil', 'barro2', tx, 0.16, tz, r * 2.12, 0.5, r * 2.12);
      L.add('filo', 'barro2', tx, 0.16 + h * 0.62, tz, r * 2.04, 0.14, r * 2.04);
      L.add('filo', 'barro2', tx + r * 0.72, 0.16, tz + r * 0.72, 0.16, h + 0.6, 0.16);
    }
    L.add('filo', 'barro2', 146, 3.2, 292.3, 0.5, 0.5, 18);
    for (const z of [285, 292, 299]) L.add('filo', 'barro2', 146, 0.16, z, 0.4, 3.1, 0.4);
  }

  // ---------- la plaza final: el patio se enciende y aparece la marca del grupo ----------
  const losas = [];
  let losaMarca;
  {
    const [tx, tz] = [PLAZA.x, PLAZA.z];
    const ROT = Math.PI / 4;   // la plaza va alineada a la pantalla: en la vista cenital se lee como cuadrícula
    const geo = new RoundedBoxGeometry(3.7, 0.9, 3.7, 3, 0.35);
    const im = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7 }), 81);
    im.castShadow = im.receiveShadow = true;
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ROT, 0));
    let n = 0;
    const base = new THREE.Color(C.barro), cian = new THREE.Color(0xFBF0F2);
    for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) {
      if (Math.hypot(i, j) > 4.6) continue;
      const [ox, oz] = AB(i * 4.4, j * 4.4);
      const p = new THREE.Vector3(tx + ox, 0.45, tz + oz);
      losas.push({ p, d: Math.hypot(i, j), i: n, y: 0, c: 0 });
      m4.compose(p, q, new THREE.Vector3(1, 1, 1));
      im.setMatrixAt(n, m4);
      im.setColorAt(n, base);
      n++;
    }
    im.count = n;
    im.computeBoundingSphere();
    mundo.add(im);
    losas.mesh = im; losas.q = q; losas.base = base; losas.cian = cian; losas.centro = V(tx, tz);
    reserva(tx, tz, 44, 44);
    const tex = marca ? new THREE.Texture(marca) : null;
    if (tex) { tex.colorSpace = THREE.SRGBColorSpace; tex.needsUpdate = true; tex.anisotropy = 8; }
    const lados = new THREE.MeshStandardMaterial({ color: C.rojo, roughness: 0.55 });
    const tapa = tex ? new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }) : lados;
    losaMarca = new THREE.Mesh(new RoundedBoxGeometry(3.9, 1.2, 3.9, 3, 0.3), [lados, lados, tapa, lados, lados, lados]);
    losaMarca.position.set(tx, 0.4, tz);
    losaMarca.rotation.y = ROT - Math.PI / 2;
    losaMarca.castShadow = true;
    losaMarca.scale.set(0.001, 0.001, 0.001);
    mundo.add(losaMarca);
  }

  // ---------- el desierto: montes de sahuaros en puntos elegidos, nunca regados ----------
  for (const [x, z, e] of [
    [-34, 34, 1], [-26, 56, 0.85], [48, -20, 0.9],
    [30, 84, 1], [20, 104, 0.8], [44, 118, 0.9], [108, 62, 0.9], [118, 76, 1],
    [84, 146, 1], [80, 172, 0.85], [98, 188, 0.8], [186, 112, 0.9], [184, 92, 1],
    [140, 214, 1], [124, 232, 0.85], [150, 226, 0.8], [-100, 40, 1], [-40, 90, 0.9], [60, 160, 0.9],
  ]) monte(x, z, e);

  L.construir(mundo, GEO, MAT);

  // ---------- luz de la ruta: el trazo que avanza y la trama de puntos ----------
  const uniGlow = { uHead: { value: 0 }, uColor: { value: new THREE.Color(C.rojo) }, uAlpha: { value: 1 }, uTime: { value: 0 } };
  const vsTubo = `varying vec2 vUv; varying vec3 vN; varying vec3 vV;
    void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`;
  const fsTubo = (fuerza, borde) => `uniform float uHead; uniform vec3 uColor; uniform float uAlpha; uniform float uTime; varying vec2 vUv; varying vec3 vN; varying vec3 vV;
    void main(){ if (vUv.x > uHead) discard;
      float rim = pow(abs(dot(vN, vV)), ${borde});
      float cerca = smoothstep(uHead - 0.04, uHead, vUv.x);
      float pulso = 0.5 + 0.5 * sin(vUv.x * 900.0 - uTime * 5.0);
      vec3 col = mix(uColor, vec3(1.0, 0.86, 0.9), clamp(cerca * 0.8 + rim * 0.3 + pulso * 0.08, 0.0, 1.0));
      gl_FragColor = vec4(col, uAlpha * ${fuerza} * rim * (0.65 + 0.35 * cerca)); }`;
  const tuboNucleo = new THREE.Mesh(new THREE.TubeGeometry(ruta, 1800, 0.42, 10, false),
    new THREE.ShaderMaterial({ uniforms: uniGlow, vertexShader: vsTubo, fragmentShader: fsTubo('1.0', '0.6'), transparent: true, depthWrite: false }));
  const tuboHalo = new THREE.Mesh(new THREE.TubeGeometry(ruta, 900, 1.7, 12, false),
    new THREE.ShaderMaterial({ uniforms: uniGlow, vertexShader: vsTubo, fragmentShader: fsTubo('0.5', '1.8'), transparent: true, depthWrite: false }));
  tuboNucleo.position.y = tuboHalo.position.y = 0.5;
  tuboNucleo.renderOrder = 3; tuboHalo.renderOrder = 2;
  mundo.add(tuboHalo, tuboNucleo);

  // trama de puntos: una rejilla en el piso que se enciende alrededor de la punta del trazo
  (() => {
    const paso = 1.2, radio = 10;
    const celdas = new Map();
    for (let i = 0; i <= N; i++) {
      const p = muestras[i];
      const gx0 = Math.floor((p.x - radio) / paso), gx1 = Math.ceil((p.x + radio) / paso);
      const gz0 = Math.floor((p.z - radio) / paso), gz1 = Math.ceil((p.z + radio) / paso);
      for (let gx = gx0; gx <= gx1; gx++) for (let gz = gz0; gz <= gz1; gz++) {
        const x = gx * paso, z = gz * paso, d = Math.hypot(x - p.x, z - p.z);
        if (d > radio) continue;
        const k = gx + ',' + gz, c = celdas.get(k);
        if (!c || d < c.d) celdas.set(k, { x, z, d, s: i / N });
      }
    }
    const lista = [...celdas.values()].filter((c) => c.x < MUELLE - 0.5);
    const geo = new THREE.CircleGeometry(0.38, 14).rotateX(-Math.PI / 2);
    const aS = new Float32Array(lista.length), aD = new Float32Array(lista.length);
    const mesh = new THREE.InstancedMesh(geo, null, lista.length);
    const m4 = new THREE.Matrix4();
    lista.forEach((c, i) => { m4.makeTranslation(c.x, 0.2, c.z); mesh.setMatrixAt(i, m4); aS[i] = c.s; aD[i] = c.d / radio; });
    geo.setAttribute('aS', new THREE.InstancedBufferAttribute(aS, 1));
    geo.setAttribute('aD', new THREE.InstancedBufferAttribute(aD, 1));
    mesh.material = new THREE.ShaderMaterial({
      uniforms: { uHead: uniGlow.uHead, uAtras: { value: LARGO / 26 }, uAdelante: { value: LARGO / 7 }, uC1: { value: new THREE.Color(0xE98AA0) }, uC2: { value: new THREE.Color(0xFFF1F4) } },
      vertexShader: `attribute float aS; attribute float aD; uniform float uHead; uniform float uAtras; uniform float uAdelante; varying float vA; varying float vG;
        void main(){
          float atras = uHead - aS;
          float cola = atras >= 0.0 ? exp(-atras * uAtras) : exp(atras * uAdelante);
          float ancho = 0.32 + 0.68 * cola;
          float banda = clamp(1.0 - aD / ancho, 0.0, 1.0);
          float vivo = uHead > 0.0005 ? 1.0 : 0.0;
          float t = vivo * banda * (0.28 + 0.72 * cola);
          vA = t; vG = cola * banda;
          vec3 p = position * (0.35 + 0.95 * t);
          gl_Position = projectionMatrix * viewMatrix * modelMatrix * instanceMatrix * vec4(p, 1.0);
        }`,
      fragmentShader: `uniform vec3 uC1; uniform vec3 uC2; varying float vA; varying float vG;
        void main(){ if (vA < 0.02) discard; gl_FragColor = vec4(mix(uC1, uC2, vG), min(1.0, vA * 1.15)); }`,
      transparent: true, depthWrite: false,
    });
    mesh.renderOrder = 1;
    mesh.frustumCulled = false;
    mundo.add(mesh);
  })();

  // ---------- tráfico: tractocamiones que circulan por su carril ----------
  const camiones = [];
  const finTrafico = sEst[7] - 0.02;
  for (let i = 0; i < 7; i++) {
    const g = grupoDe(CAMION);
    mundo.add(g);
    camiones.push({ g, s: 0.02 + (i / 7) * (finTrafico - 0.02), v: i % 2 ? -1 : 1 });
  }

  // ---------- empresas que se abren: una mira sobre el edificio con su letrero y cajas invisibles para el clic ----------
  // p = punto de la mira; cajas = [x, z, y, ancho, fondo, alto] de lo que responde al clic (predio, buque, grúas).
  const FOCOS = [
    { p: V(17, 38, 3), cajas: [[21, 38, 4, 24, 28, 8]] },
    { p: V(80, 27, 3.5), cajas: [[92, 38, 4.5, 40, 34, 9]] },
    { p: V(92, 108, 5), cajas: [[82, 104, 5.5, 56, 30, 11]] },
    { p: V(144, 93, 4), cajas: [[151, 100, 6, 48, 50, 12]] },
    { p: V(104, 165, 3.5), cajas: [[111, 160, 4, 26, 30, 8]] },
    { p: V(165, 176, 3), cajas: [[150, 162, 4.5, 44, 48, 9]] },
    { p: V(186, 148, 4), cajas: [[186, 148, 5, 12, 12, 10], [216.5, 170, 5, 14, 62, 14]] },
    { p: V(172, 286, 4), cajas: [[166, 252, 7, 34, 46, 14], [203, 267, 11, 16, 40, 22], [172, 286, 5, 12, 12, 10]] },
  ];
  const cajas = [];
  const geoCaja = new THREE.BoxGeometry(1, 1, 1);
  FOCOS.forEach((f, i) => {
    Object.assign(f, { i, x: 0, y: 0, k: 0, letreros: letreros.filter((l) => l.i === i) });
    for (const [x, z, y, sx, sz, sy] of f.cajas) {
      const m = new THREE.Mesh(geoCaja);
      m.position.set(x, y, z); m.scale.set(sx, sy, sz);
      m.visible = false; m.userData.i = i;
      mundo.add(m); cajas.push(m);
    }
  });
  const rayo = new THREE.Raycaster(), puntero = new THREE.Vector2(), proy = new THREE.Vector3();

  // ---------- cámara: una toma compuesta por parada ----------
  // t = punto al que mira; D = distancia; el = elevación en grados. La empresa queda a la derecha de la toma
  // (la lista ocupa la izquierda) y la punta del trazo, en su esquina.
  const enPant = (x, z, a, b) => { const [dx, dz] = AB(a, b * (telefono ? 0.7 : 1)); return V(x + dx, z + dz); };
  const ALEJA = 1.7;
  const PORTADA = { t: telefono ? V(-2, -13.5) : V(2, -20), D: telefono ? 206 : 172, el: 33 };
  const paradas = [
    { P: ANCLAS.corporativo, s: 0, t: enPant(0, 4, -6, 10), D: 92, el: 36 },
    { P: ANCLAS.pasos[0], s: sEst[0], t: enPant(0, 64, -10, 14), D: 86, el: 38 },
    { P: ANCLAS.pasos[1], s: sEst[1], t: enPant(64, 64, -2, 24), D: 88, el: 38 },
    { P: ANCLAS.pasos[2], s: sEst[2], t: enPant(64, 128, -6, 22), D: 88, el: 38 },
    { P: ANCLAS.pasos[3], s: sEst[3], t: enPant(128, 128, -10, 24), D: 92, el: 38 },
    { P: ANCLAS.pasos[4], s: sEst[4], t: enPant(111, 160, -2, -8), D: 84, el: 38 },
    { P: ANCLAS.pasos[5], s: sEst[5], t: enPant(128, 192, -2, 22), D: 92, el: 38 },
    { P: ANCLAS.pasos[6], s: sEst[6], t: enPant(192, 192, -8, 22), D: 98, el: 38 },
    { P: ANCLAS.pasos[7], s: sEst[7], t: enPant(192, 262, 2, 10), D: 98, el: 38 },
    { P: ANCLAS.losa, s: 1, t: losas.centro, D: 100, el: 74 },
  ];
  const fD = (telefono ? 1.5 : 1) * ALEJA;
  function toma(P) {
    if (P <= paradas[0].P) return paradas[0];
    for (let k = 0; k < paradas.length - 1; k++) {
      const a = paradas[k], b = paradas[k + 1];
      if (P <= b.P) {
        const e = easeIO(tramo(P, a.P, b.P));
        return { s: lerp(a.s, b.s, e), t: a.t.clone().lerp(b.t, e), D: lerp(a.D, b.D, e), el: lerp(a.el, b.el, e) };
      }
    }
    return paradas[paradas.length - 1];
  }

  let ancho = 1, alto = 1, P = 0, intro = 0, introInicio = -1, asentar = false;
  const tmp = new THREE.Vector3(), objetivo = new THREE.Vector3();
  const reloj = new THREE.Clock();

  function poner(Pv) { P = Pv; }

  function cuadro() {
    const dt = Math.min(reloj.getDelta(), 0.1);
    const t = reloj.elapsedTime;
    if (introInicio >= 0) intro = clamp((t - introInicio) / 2.4, 0, 1);
    const ei = 1 - Math.pow(1 - intro, 3);

    // la toma: de la portada a la primera parada, luego de parada en parada
    const T = toma(P);
    const kPortada = sstep(P, ANCLAS.portadaFin, ANCLAS.corporativo);
    objetivo.copy(PORTADA.t).lerp(T.t, kPortada);
    let el = lerp(PORTADA.el, T.el, kPortada);
    let D = lerp(PORTADA.D, T.D * fD, kPortada);
    const finLosa = sstep(P, ANCLAS.pasos[7] + 0.04, ANCLAS.losa);
    el += (1 - ei) * 14;
    D *= 1 + (1 - ei) * 0.28;
    const az = Math.PI / 4;
    const re = THREE.MathUtils.degToRad(el);
    tmp.set(Math.cos(re) * Math.sin(az), Math.sin(re), Math.cos(re) * Math.cos(az)).multiplyScalar(D);
    camera.position.copy(objetivo).add(tmp);
    camera.lookAt(objetivo);
    // la escena se corre a la derecha (escritorio) o hacia arriba (teléfono) mientras se lee la lista de empresas
    const enLista = kPortada * (1 - finLosa);
    const offX = telefono ? 0 : -ancho * 0.1 * enLista;
    const offY = telefono ? alto * 0.12 * enLista : alto * 0.02 * enLista;
    camera.setViewOffset(ancho, alto, offX, offY - alto * (telefono ? 0.11 : 0.19) * (1 - kPortada) - alto * 0.07 * finLosa, ancho, alto);

    scene.fog.near = D * 0.85; scene.fog.far = D * 2.1;

    sol.position.set(objetivo.x - 80, 120, objetivo.z + 10);
    sol.target.position.copy(objetivo);

    const s = T.s;
    const cabeza = P < ANCLAS.corporativo - 0.03 ? 0 : clamp(s + 0.01 * sstep(P, ANCLAS.corporativo - 0.03, ANCLAS.corporativo + 0.03), 0.0006, 1);
    uniGlow.uHead.value = cabeza;
    uniGlow.uTime.value = t;
    tuboNucleo.visible = tuboHalo.visible = cabeza > 0.0006;

    // vías rojas: se trazan desde las orillas hacia el corporativo al entrar
    vias.forEach((v, i) => { const k = clamp(ei * 1.5 - (i >> 1) * 0.12, 0, 1); v.g.setDrawRange(0, Math.floor(v.total * (1 - Math.pow(1 - k, 3)) / 6) * 6); });

    // letreros: brotan con resorte cuando la ruta llega a su empresa (el del corporativo, con la entrada)
    for (const l of letreros) {
      const meta = l.i < 0 ? (ei > 0.6 ? 1 : 0) : (cabeza >= sEst[l.i] - 0.03 ? 1 : 0);
      if (asentar) { l.e = meta; l.v = 0; l.g.scale.setScalar(Math.max(0.001, l.e)); continue; }
      const a = (meta - l.e) * 140 - l.v * 13;
      l.v += a * dt; l.e += l.v * dt;
      l.g.scale.setScalar(Math.max(0.001, l.e));
    }

    const verde = cabeza >= sEst[2] - 0.012;
    semaforo.rojo.material.emissiveIntensity = verde ? 0 : 1.4;
    semaforo.verde.material.emissiveIntensity = verde ? 1.6 : 0;

    // losas de la plaza: una ola de luz que converge en la marca
    const fl = tramo(P, ANCLAS.losa - 0.07, ANCLAS.losa + 0.02);
    const m4 = new THREE.Matrix4(), col = new THREE.Color();
    for (const l of losas) {
      const frente = (1 - fl) * 6.2;
      const on = fl > 0 && l.d >= frente - 0.2 ? 1 : 0;
      l.c += (on - l.c) * Math.min(1, dt * 5);
      const salto = on ? Math.exp(-Math.max(0, l.d - frente) * 0.9) : 0;
      l.y += ((salto * 1.1) - l.y) * Math.min(1, dt * 7);
      tmp.copy(l.p); tmp.y = 0.45 + l.y;
      m4.compose(tmp, losas.q, new THREE.Vector3(1, 1, 1));
      losas.mesh.setMatrixAt(l.i, m4);
      col.copy(losas.base).lerp(losas.cian, l.c);
      losas.mesh.setColorAt(l.i, col);
    }
    losas.mesh.instanceMatrix.needsUpdate = true;
    if (losas.mesh.instanceColor) losas.mesh.instanceColor.needsUpdate = true;
    const mm = sstep(P, ANCLAS.losa - 0.015, ANCLAS.losa + 0.025);
    const sm = mm < 0.001 ? 0.001 : (1 + Math.sin(mm * Math.PI) * 0.12) * mm;
    losaMarca.scale.set(sm, sm, sm);
    losaMarca.position.y = 0.4 + mm * 1.4;

    // vida: camiones, remolcador, lancha y grúas
    const rango = finTrafico - 0.02;
    for (const c of camiones) {
      c.s = 0.02 + ((c.s - 0.02 + c.v * dt * 0.0035 + rango) % rango);
      const u = clamp(c.s, 0.001, 0.999), p = ruta.getPointAt(u), tg = ruta.getTangentAt(u);
      const dir = c.v > 0 ? 1 : -1;
      c.g.position.set(p.x - tg.z * 1.75 * dir, 0, p.z + tg.x * 1.75 * dir);
      c.g.rotation.y = Math.atan2(-tg.z * dir, tg.x * dir);
    }
    remolcador.position.set(MUELLE + 26 + Math.sin(t * 0.22) * 3, -2.2, 150 + Math.sin(t * 0.15) * 8);
    remolcador.rotation.y = Math.PI / 2 + Math.cos(t * 0.15) * 0.25;
    lancha.position.set(MUELLE + 30 + Math.cos(t * 0.2) * 10, -2.2, 210 + Math.sin(t * 0.2) * 12);
    lancha.rotation.y = -t * 0.2 - Math.PI / 2;
    carros.forEach((c) => { c.g.position.x = c.base + 14 + Math.sin(t * 0.45 + c.fase) * 11; });

    renderer.render(scene, camera);

    // miras: dónde cae cada empresa en pantalla; aparecen con su letrero y se van al llegar a la plaza
    if (alMirar) {
      const kMira = kPortada * (1 - finLosa);
      for (const f of FOCOS) {
        let e = 0;
        for (const l of f.letreros) e = Math.max(e, l.e);
        proy.copy(f.p).project(camera);
        const dentro = proy.z < 1 && Math.abs(proy.x) < 1.02 && Math.abs(proy.y) < 1.02;
        f.x = (proy.x + 1) / 2 * ancho;
        f.y = (1 - proy.y) / 2 * alto;
        f.k = dentro ? clamp(e, 0, 1) * kMira : 0;
      }
      alMirar(FOCOS);
    }
  }

  function medir() {
    ancho = canvas.clientWidth || window.innerWidth;
    alto = canvas.clientHeight || window.innerHeight;
    renderer.setSize(ancho, alto, false);
    camera.aspect = ancho / alto;
    camera.fov = ancho / alto < 0.8 ? 34 : 26;
    camera.updateProjectionMatrix();
  }
  medir();

  let corriendo = false, raf = 0;
  const bucle = () => { if (!corriendo) return; cuadro(); raf = requestAnimationFrame(bucle); };

  return {
    poner,
    medir,
    entrar() { introInicio = reloj.elapsedTime; },
    quieto() { intro = 1; introInicio = -1; asentar = true; cuadro(); },
    // la empresa bajo el puntero (x, y en píxeles del canvas), solo si su mira está a la vista; -1 si no hay
    elegir(x, y) {
      puntero.set((x / ancho) * 2 - 1, -(y / alto) * 2 + 1);
      rayo.setFromCamera(puntero, camera);
      for (const g of rayo.intersectObjects(cajas, false)) if (FOCOS[g.object.userData.i].k > 0.5) return g.object.userData.i;
      return -1;
    },
    dibujar: cuadro,
    arrancar() { if (corriendo) return; corriendo = true; reloj.getDelta(); raf = requestAnimationFrame(bucle); },
    detener() { corriendo = false; cancelAnimationFrame(raf); },
  };
}
