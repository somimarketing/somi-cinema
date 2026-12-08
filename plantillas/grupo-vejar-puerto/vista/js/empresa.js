// Grupo Vejar · página de cada empresa. La maqueta queda en la toma de su parada del recorrido (la misma que se
// ve en la portada al llegar a ella) y debajo va su ficha: servicios, sucursales y las demás empresas del grupo.
import { ANCLAS, crearMundo } from './mundo.js';

const html = document.documentElement;
const i = Number(document.body.dataset.empresa);
const canvas = document.getElementById('mundo');
const ficha = document.querySelector('.ficha');
const barra = document.getElementById('barra');
const sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)').matches;
const telefono = matchMedia('(max-width: 720px)').matches;
const inicio = performance.now();

function quitarCargador(alEntrar) {
  const espera = Math.max(0, 450 - (performance.now() - inicio));
  setTimeout(() => {
    html.classList.remove('cargando');
    if (alEntrar) alEntrar();
  }, espera);
}

async function arrancar() {
  let mundo;
  try {
    mundo = await crearMundo(canvas, { telefono });
  } catch (e) {
    console.warn('Sin WebGL: la página sigue sin la maqueta.', e);
    html.classList.add('sin-webgl');
    quitarCargador();
    return;
  }
  mundo.poner(ANCLAS.pasos[i]);
  window.addEventListener('resize', () => { mundo.medir(); if (sinMovimiento) mundo.quieto(); });
  if (sinMovimiento) {
    mundo.quieto();
    quitarCargador();
    return;
  }
  // la maqueta solo se dibuja mientras la portada de la ficha está en pantalla
  new IntersectionObserver(([e]) => (e.isIntersecting ? mundo.arrancar() : mundo.detener())).observe(ficha);
  quitarCargador(() => mundo.entrar());
}
arrancar();
setTimeout(() => html.classList.remove('cargando'), 6000);

// ---------- apariciones, barra sobre fondo oscuro y la firma del pie ----------
const vistos = new IntersectionObserver((entradas) => {
  for (const e of entradas) if (e.isIntersecting) { e.target.classList.add('visto'); vistos.unobserve(e.target); }
}, { rootMargin: '0px 0px -12% 0px' });
document.querySelectorAll('[data-aparece]').forEach((el) => vistos.observe(el));

const cierre = document.querySelector('.cierre');
const letras = [...document.querySelectorAll('.cierre__marca span')];
if (!sinMovimiento) letras.forEach((l) => l.style.setProperty('--sube', '100%'));
new IntersectionObserver(([e]) => {
  if (!e.isIntersecting) return;
  letras.forEach((l, k) => { l.style.transitionDelay = `${k * 70}ms`; l.style.setProperty('--sube', '0%'); });
}, { threshold: 0.35 }).observe(document.querySelector('.cierre__marca'));

function barraNoche() { barra.classList.toggle('barra--noche', cierre.getBoundingClientRect().top < 40); }
window.addEventListener('scroll', barraNoche, { passive: true });
barraNoche();
