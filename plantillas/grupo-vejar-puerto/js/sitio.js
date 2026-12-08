// Grupo Vejar · puerto en 3D. Conecta el scroll con la maqueta (mundo.js) y con la lista de las ocho empresas.
import { ANCLAS, crearMundo } from './mundo.js';

const html = document.documentElement;
const escenario = document.getElementById('escenario');
const canvas = document.getElementById('mundo');
const titulo = document.querySelector('.portada__titulo');
const texto = document.querySelector('.portada__texto');
const seguir = document.querySelector('.portada__seguir');
const velo = document.querySelector('.velo');
const pasos = [...document.querySelectorAll('.paso')];
const miras = [...document.querySelectorAll('.mira')];
const barra = document.getElementById('barra');
const sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)');
const telefono = matchMedia('(max-width: 720px)').matches;

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const tramo = (v, a, b) => clamp((v - a) / (b - a), 0, 1);

let mundo = null;
let quieto = sinMovimiento.matches;
const inicio = performance.now();

function quitarCargador() {
  const espera = Math.max(0, 650 - (performance.now() - inicio));
  setTimeout(() => {
    html.classList.remove('cargando');
    if (mundo && !quieto) mundo.entrar();
    setTimeout(() => html.classList.add('listo'), 1500);
  }, espera);
}

// ---------- progreso del scroll dentro de la escena fija ----------
function progreso() {
  const r = escenario.getBoundingClientRect();
  const total = escenario.offsetHeight - window.innerHeight;
  return total > 0 ? clamp(-r.top / total, 0, 1) : 0;
}

let P = 0, Psuave = 0, ultimo = performance.now(), activo = -1;
function ui(p) {
  // la portada se va girando en 3D, como si se hundiera en la maqueta
  const q = tramo(p, 0, ANCLAS.portadaFin + 0.015);
  if (!html.classList.contains('cargando')) {
    titulo.style.transform = q > 0 ? `perspective(1000px) translate3d(0, ${-q * 90}px, ${-q * 160}px) rotateX(${q * 32}deg) rotateY(${-q * 26}deg)` : '';
    titulo.style.opacity = String(1 - q * 1.15);
    texto.style.opacity = String(1 - q * 1.6);
    seguir.style.opacity = String(1 - q * 3);
  }
  velo.style.setProperty('--velo', String(1 - q));
  html.classList.toggle('en-recorrido', p > ANCLAS.portadaFin + 0.025 && p < 0.995);
  html.classList.toggle('en-remate', p > ANCLAS.losa - 0.035);

  // empresa activa en la lista
  const A = ANCLAS.pasos;
  activo = -1;
  for (let i = 0; i < A.length; i++) if (p >= A[i] - 0.05) activo = i;
  pasos.forEach((li, i) => {
    const on = i === activo;
    if (li.classList.contains('activo') !== on) li.classList.toggle('activo', on);
    if (on) {
      const fin = i < A.length - 1 ? A[i + 1] - 0.05 : ANCLAS.losa;
      li.style.setProperty('--avance', tramo(p, A[i] - 0.05, fin).toFixed(3));
    }
  });
  if (activo < 0 && pasos[0]) pasos[0].classList.add('activo');
}

function cuadro(ahora) {
  const dt = Math.min(0.1, (ahora - ultimo) / 1000);
  ultimo = ahora;
  P = progreso();
  Psuave += (P - Psuave) * (1 - Math.exp(-dt * 7));
  if (Math.abs(P - Psuave) < 0.00002) Psuave = P;
  ui(Psuave);
  if (mundo) mundo.poner(Psuave);
  requestAnimationFrame(cuadro);
}

// ---------- miras: siguen al edificio de cada empresa; el edificio también responde al puntero ----------
function alMirar(focos) {
  for (const f of focos) {
    const el = miras[f.i];
    if (!el) continue;
    // se desvanece bajo la barra de arriba; el nombre va a la izquierda si no cabe a la derecha
    const k = f.k * tramo(f.y, 60, 120);
    const viva = k > 0.04;
    if (el.classList.contains('viva') !== viva) el.classList.toggle('viva', viva);
    if (!viva) continue;
    el.style.transform = `translate3d(${f.x.toFixed(1)}px, ${f.y.toFixed(1)}px, 0) scale(${((0.55 + 0.45 * k) * (telefono ? 0.82 : 1)).toFixed(3)})`;
    el.style.opacity = k.toFixed(3);
    const act = f.i === activo, izq = f.x > window.innerWidth - 230;
    if (el.classList.contains('activa') !== act) el.classList.toggle('activa', act);
    if (el.classList.contains('mira--izq') !== izq) el.classList.toggle('mira--izq', izq);
  }
}

let encima = -1;
function bajoPuntero(ev) {
  if (!mundo || quieto) return -1;
  const r = canvas.getBoundingClientRect();
  return mundo.elegir(ev.clientX - r.left, ev.clientY - r.top);
}
function marcar(i) {
  if (i === encima) return;
  if (encima >= 0) miras[encima].classList.remove('encima');
  encima = i;
  if (i >= 0) miras[i].classList.add('encima');
  canvas.style.cursor = i >= 0 ? 'pointer' : '';
}
canvas.addEventListener('pointermove', (ev) => { if (ev.pointerType === 'mouse') marcar(bajoPuntero(ev)); });
canvas.addEventListener('pointerleave', () => marcar(-1));
canvas.addEventListener('click', (ev) => { const i = bajoPuntero(ev); if (i >= 0) location.href = miras[i].href; });

// ---------- arranque ----------
async function arrancar() {
  if (quieto) html.classList.add('quieto');
  try {
    mundo = await crearMundo(canvas, { telefono, alMirar: quieto ? null : alMirar });
  } catch (e) {
    console.warn('Sin WebGL: la página sigue sin la maqueta.', e);
    html.classList.add('sin-webgl', 'quieto');
    quieto = true;
    quitarCargador();
    return;
  }
  window.addEventListener('resize', () => mundo.medir());
  if (quieto) {
    mundo.poner(0);
    mundo.quieto();
    window.addEventListener('resize', () => mundo.quieto());
    quitarCargador();
    return;
  }
  // al volver de la página de una empresa (#empresa-N), la cámara arranca en su parada
  const ida = /^#empresa-([1-8])$/.exec(location.hash);
  if (ida) {
    const total = escenario.offsetHeight - window.innerHeight;
    window.scrollTo(0, escenario.offsetTop + total * ANCLAS.pasos[ida[1] - 1]);
    P = Psuave = progreso();
    history.replaceState(null, '', location.pathname + location.search);
  }
  // la maqueta solo se dibuja mientras la sección está en pantalla
  new IntersectionObserver(([e]) => (e.isIntersecting ? mundo.arrancar() : mundo.detener()), { rootMargin: '100px 0px' }).observe(escenario);
  quitarCargador();
  requestAnimationFrame(cuadro);
}
arrancar();
// red de seguridad: el cargador nunca se queda más de 6 s
setTimeout(() => html.classList.remove('cargando'), 6000);

// ---------- apariciones, barra sobre fondo oscuro y la firma del pie ----------
const vistos = new IntersectionObserver((entradas) => {
  for (const e of entradas) if (e.isIntersecting) { e.target.classList.add('visto'); vistos.unobserve(e.target); }
}, { rootMargin: '0px 0px -12% 0px' });
document.querySelectorAll('[data-aparece]').forEach((el) => vistos.observe(el));

const cierre = document.querySelector('.cierre');
const letras = [...document.querySelectorAll('.cierre__marca span')];
if (!sinMovimiento.matches) letras.forEach((l) => l.style.setProperty('--sube', '100%'));
new IntersectionObserver(([e]) => {
  if (!e.isIntersecting) return;
  letras.forEach((l, i) => { l.style.transitionDelay = `${i * 70}ms`; l.style.setProperty('--sube', '0%'); });
}, { threshold: 0.35 }).observe(document.querySelector('.cierre__marca'));

function barraNoche() {
  const r = cierre.getBoundingClientRect();
  barra.classList.toggle('barra--noche', r.top < 40);
}
window.addEventListener('scroll', barraNoche, { passive: true });
barraNoche();

// el acordeón deja una sola pregunta abierta a la vez
const detalles = [...document.querySelectorAll('.acordeon details')];
detalles.forEach((d) => d.addEventListener('toggle', () => { if (d.open) detalles.forEach((o) => { if (o !== d) o.open = false; }); }));

// las ligas a la lista de empresas llevan al primer tramo del recorrido
document.querySelectorAll('a[href="#recorrido"]').forEach((a) => a.addEventListener('click', (ev) => {
  if (quieto) return;
  ev.preventDefault();
  const total = escenario.offsetHeight - window.innerHeight;
  window.scrollTo({ top: escenario.offsetTop + total * (ANCLAS.pasos[0] + 0.005), behavior: sinMovimiento.matches ? 'auto' : 'smooth' });
}));
