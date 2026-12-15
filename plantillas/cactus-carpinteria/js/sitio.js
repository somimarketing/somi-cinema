/* Cactus Carpintería de Playa · movimiento del sitio.
   Todo corre desde el evento de scroll (sin requestAnimationFrame ni IntersectionObserver), para que funcione igual
   en una pestaña oculta y en Chrome sin pantalla. Con movimiento reducido la página queda quieta y completa. */
(function () {
  var raiz = document.documentElement;
  var quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  raiz.classList.add("js");
  if (quieto) raiz.classList.add("quieto");

  var limita = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
  var tramo = function (p, a, b) { return limita((p - a) / (b - a)); };
  var suave = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var telefono = window.matchMedia("(max-width: 899px)");

  /* Menú del teléfono */
  var boton = document.getElementById("abrirMenu"), menu = document.getElementById("menu");
  if (boton && menu) {
    boton.addEventListener("click", function () {
      var abierto = boton.getAttribute("aria-expanded") === "true";
      boton.setAttribute("aria-expanded", String(!abierto));
      menu.classList.toggle("abierto", !abierto);
    });
    menu.addEventListener("click", function (e) {
      if (e.target.closest("a")) { boton.setAttribute("aria-expanded", "false"); menu.classList.remove("abierto"); }
    });
  }

  /* Manifiesto: cada palabra se enciende al leerla */
  var texto = document.querySelector("[data-palabras]"), palabras = [];
  if (texto && !quieto) {
    texto.innerHTML = texto.textContent.trim().split(/\s+/).map(function (w) { return '<span class="p">' + w + "</span>"; }).join(" ");
    palabras = [].slice.call(texto.querySelectorAll(".p"));
  }

  var portada = document.querySelector('[data-pista="portada"]');
  var piezas = [].slice.call(document.querySelectorAll(".pieza"));
  var vitrina = [].slice.call(document.querySelectorAll(".piezas__vitrina img"));
  var piezaNum = document.getElementById("piezaNum");
  var trabajos = document.querySelector('[data-pista="trabajos"]');
  var pista = document.getElementById("trabajosPista");
  var trabajoNum = document.getElementById("trabajoNum");
  var obras = pista ? [].slice.call(pista.children) : [];
  var aparecen = [].slice.call(document.querySelectorAll("[data-aparece]"));
  var activa = -1;

  function progreso(el) {
    var r = el.getBoundingClientRect(), recorrido = el.offsetHeight - window.innerHeight;
    return recorrido > 0 ? limita(-r.top / recorrido) : 0;
  }

  function actualiza() {
    var alto = window.innerHeight;

    if (portada && !quieto) {
      var p = progreso(portada);
      var s = portada.style;
      s.setProperty("--texto", tramo(p, 0, .2).toFixed(4));
      s.setProperty("--abre", suave(tramo(p, .04, .46)).toFixed(4));
      s.setProperty("--zoom", suave(tramo(p, .14, .7)).toFixed(4));
      s.setProperty("--cruce", suave(tramo(p, .46, .7)).toFixed(4));
      s.setProperty("--cierre", suave(tramo(p, .66, .86)).toFixed(4));
    }

    if (palabras.length) {
      var rt = texto.getBoundingClientRect();
      var lee = limita((alto * .82 - rt.top) / (rt.height + alto * .3));
      var hasta = Math.round(lee * palabras.length);
      for (var i = 0; i < palabras.length; i++) palabras[i].classList.toggle("on", i < hasta);
    }

    if (piezas.length && !telefono.matches) {
      var centro = alto * .5, mejor = 0, dist = Infinity;
      piezas.forEach(function (el, k) {
        var r = el.getBoundingClientRect(), d = Math.abs(r.top + r.height / 2 - centro);
        if (d < dist) { dist = d; mejor = k; }
      });
      if (mejor !== activa) {
        activa = mejor;
        piezas.forEach(function (el, k) { el.classList.toggle("activa", k === mejor); });
        vitrina.forEach(function (img, k) { img.classList.toggle("activa", k === mejor); });
        if (piezaNum) piezaNum.textContent = "0" + (mejor + 1);
      }
    }

    if (trabajos && pista && !quieto && !telefono.matches) {
      var q = progreso(trabajos);
      var sobra = pista.scrollWidth - window.innerWidth;
      var x = -suave(q) * Math.max(0, sobra);
      trabajos.style.setProperty("--x", x.toFixed(1) + "px");
      if (trabajoNum && obras.length) {
        var n = Math.min(obras.length, Math.max(1, Math.round(q * (obras.length - 1)) + 1));
        trabajoNum.textContent = (n < 10 ? "0" : "") + n;
      }
    }

    for (var j = aparecen.length - 1; j >= 0; j--) {
      if (aparecen[j].getBoundingClientRect().top < alto * .9) { aparecen[j].classList.add("visto"); aparecen.splice(j, 1); }
    }
  }

  window.addEventListener("scroll", actualiza, { passive: true });
  window.addEventListener("resize", actualiza);
  window.addEventListener("load", actualiza);
  actualiza();
})();
