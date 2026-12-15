// Casa Bonita: aparición al bajar, parallax suave, barra sólida y la cinta de la galería.
// Todo corre desde el evento scroll (sin requestAnimationFrame ni IntersectionObserver), así funciona igual
// en una pestaña oculta o en Chrome sin pantalla. Con movimiento reducido, todo queda visible y quieto.
(function () {
  var quieto = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var html = document.documentElement;
  if (!quieto) html.classList.add("js");

  var barra = document.getElementById("barra");
  var rv = [].slice.call(document.querySelectorAll(".rv"));
  // La portada entra completa al abrir, aunque parte quede abajo del primer pantallazo en un teléfono.
  [].slice.call(document.querySelectorAll(".portada .rv")).forEach(function (el, i) {
    el.style.transitionDelay = (0.12 + i * 0.12).toFixed(2) + "s";
  });
  rv = rv.filter(function (el) { return !el.closest(".portada"); });
  setTimeout(function () { [].slice.call(document.querySelectorAll(".portada .rv")).forEach(function (el) { el.classList.add("on"); }); }, 30);
  var par = [].slice.call(document.querySelectorAll("[data-par]"));
  var cinta = document.querySelector("[data-cinta]");
  var pista = cinta && cinta.querySelector(".cinta-pista");

  function paso() {
    var alto = window.innerHeight;
    var y = window.scrollY || window.pageYOffset;
    if (barra) barra.classList.toggle("solida", y > 40);
    if (quieto) return;
    for (var i = rv.length - 1; i >= 0; i--) {
      var r = rv[i].getBoundingClientRect();
      if (r.top < alto * 0.9) { rv[i].classList.add("on"); rv.splice(i, 1); }
    }
    for (var j = 0; j < par.length; j++) {
      var el = par[j], c = el.parentElement.getBoundingClientRect();
      if (c.bottom < 0 || c.top > alto) continue;
      var f = parseFloat(el.getAttribute("data-par")) || 0;
      var centro = (c.top + c.height / 2 - alto / 2) / alto;
      el.style.translate = "0 " + (-centro * f * 100).toFixed(2) + "%";
    }
    if (pista && window.innerWidth > 760) {
      var b = cinta.getBoundingClientRect();
      if (b.bottom > 0 && b.top < alto) {
        var p = (alto - b.top) / (alto + b.height);
        var sobra = Math.max(0, pista.scrollWidth - window.innerWidth);
        pista.style.transform = "translate3d(" + (-p * sobra).toFixed(1) + "px,0,0)";
      }
    }
  }

  window.addEventListener("scroll", paso, { passive: true });
  window.addEventListener("resize", paso);
  window.addEventListener("load", paso);
  paso();
  // Lo que ya está en pantalla al abrir entra escalonado.
  if (!quieto) setTimeout(paso, 60);
})();
