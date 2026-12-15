/* Grupo Eco · Somi. Todo corre desde el evento de scroll (sin rAF ni IntersectionObserver), para que funcione igual
   en un panel oculto o en Chrome sin interfaz. Sin JS, la página se ve completa y quieta. */
(function () {
  var doc = document.documentElement;
  var quieto = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  doc.classList.add("js");

  var cab = document.getElementById("cab");
  var menu = document.getElementById("menu");
  var nav = document.getElementById("nav");
  var anio = document.getElementById("anio");
  if (anio) anio.textContent = new Date().getFullYear();

  // Menú del teléfono
  if (menu && nav) {
    menu.addEventListener("click", function () {
      var abierto = menu.getAttribute("aria-expanded") === "true";
      menu.setAttribute("aria-expanded", String(!abierto));
      nav.classList.toggle("es-abierta", !abierto);
      if (!abierto) cab.classList.add("es-solida");
      else revisar();
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) { menu.setAttribute("aria-expanded", "false"); nav.classList.remove("es-abierta"); }
    });
  }

  var rv = [].slice.call(document.querySelectorAll(".rv"));
  var paneles = [].slice.call(document.querySelectorAll(".panel"));
  var fotos = [].slice.call(document.querySelectorAll(".capitulo .foto__marco img"));

  // Escalonado: dentro de un mismo bloque, cada elemento entra un poco después del anterior
  rv.forEach(function (el) {
    var hermanos = [].slice.call(el.parentNode.children).filter(function (h) { return h.classList.contains("rv"); });
    el.style.setProperty("--d", Math.min(hermanos.indexOf(el), 6) * 0.07 + "s");
  });
  paneles.forEach(function (p, i) { p.style.transitionDelay = 0.15 + i * 0.12 + "s"; });

  function revisar() {
    var alto = window.innerHeight;
    var y = window.scrollY || window.pageYOffset;
    if (cab && !(nav && nav.classList.contains("es-abierta"))) cab.classList.toggle("es-solida", y > alto * 0.6);

    for (var i = 0; i < rv.length; i++) {
      if (!rv[i].classList.contains("es-visible") && rv[i].getBoundingClientRect().top < alto * 0.9) rv[i].classList.add("es-visible");
    }
    if (quieto) return;
    // Los tres paneles de la portada se mueven a distinto ritmo
    for (var j = 0; j < paneles.length; j++) {
      var img = paneles[j].querySelector("img");
      var f = parseFloat(paneles[j].getAttribute("data-par")) || 0.05;
      if (img && y < alto * 1.4) img.style.transform = "translateY(" + (y * f).toFixed(1) + "px)";
    }
    // Las fotos de cada capítulo se asientan al entrar
    for (var k = 0; k < fotos.length; k++) {
      var r = fotos[k].parentNode.getBoundingClientRect();
      if (r.bottom < 0 || r.top > alto) continue;
      var p = Math.min(Math.max((alto - r.top) / (alto + r.height), 0), 1);
      fotos[k].style.setProperty("--zoom", (1.08 - p * 0.08).toFixed(4));
    }
  }

  function arrancar() {
    paneles.forEach(function (p) { p.classList.add("es-visible"); });
    revisar();
  }
  window.addEventListener("scroll", revisar, { passive: true });
  window.addEventListener("resize", revisar);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", arrancar);
  else arrancar();
  window.addEventListener("load", revisar);
})();
