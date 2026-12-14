(function () {
  var WA = "5493462550353";

  /* Ticker */
  var items = ["Poda en altura", "Tala controlada", "Extracción de árboles", "Poda de palmeras",
    "Desmalezado", "Nivelación de terrenos", "Sin límite de altura", "Descenso controlado", "Servicios forestales"];
  var track = document.getElementById("ticker");
  var html = items.map(function (t) { return "<span>" + t + " ✦</span>"; }).join("");
  track.innerHTML = html + html;

  /* Servicios */
  var servicios = [
    { ico: "🌳", t: "Poda en altura", d: "Poda profesional de árboles altos con trepa y acceso por cuerda, sin dañar la planta ni el entorno." },
    { ico: "🪢", t: "Tala controlada", d: "Descenso controlado de ramas y troncos en espacios reducidos, protegiendo piletas, techos y cercos." },
    { ico: "🪓", t: "Extracción de árboles", d: "Retiro completo de árboles peligrosos o secos, con maniobras planificadas y mínimo impacto en el terreno." },
    { ico: "🌴", t: "Poda de palmeras", d: "Poda profesional, mantenimiento y limpieza de palmeras para que lleguen prolijas y seguras al verano." },
    { ico: "🌿", t: "Desmalezado", d: "Limpieza de malezas y vegetación crecida en lotes, campos y terrenos, con equipo propio." },
    { ico: "⛳", t: "Nivelación de terrenos", d: "Nivelación, limpieza de terrenos y colocación de césped para dejar tu parque listo para disfrutar." }
  ];
  document.getElementById("gridServicios").innerHTML = servicios.map(function (s) {
    var msg = encodeURIComponent("Hola, quiero un presupuesto por " + s.t.toLowerCase());
    return '<article class="card reveal"><div class="ico">' + s.ico + "</div><h3>" + s.t +
      "</h3><p>" + s.d + '</p><a href="https://wa.me/' + WA + "?text=" + msg +
      '" target="_blank" rel="noopener">Pedir presupuesto →</a></article>';
  }).join("");

  /* Header */
  var header = document.getElementById("header");
  addEventListener("scroll", function () {
    header.classList.toggle("scrolled", scrollY > 40);
  }, { passive: true });

  var menuBtn = document.getElementById("menuBtn");
  var nav = header.querySelector("nav");
  menuBtn.addEventListener("click", function () {
    var open = nav.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", open);
  });
  nav.addEventListener("click", function () { nav.classList.remove("open"); });

  /* Formulario de presupuesto → WhatsApp */
  document.getElementById("formPresupuesto").addEventListener("submit", function (e) {
    e.preventDefault();
    var f = new FormData(e.target);
    var lineas = ["Hola, quiero pedir un presupuesto."];
    if (f.get("nombre")) lineas.push("Nombre: " + f.get("nombre"));
    if (f.get("localidad")) lineas.push("Localidad: " + f.get("localidad"));
    lineas.push("Trabajo: " + f.get("trabajo"));
    if (f.get("detalle")) lineas.push("Detalle: " + f.get("detalle"));
    window.open("https://wa.me/" + WA + "?text=" + encodeURIComponent(lineas.join("\n")), "_blank");
  });

  /* Galería (se carga desde galeria.json, editable desde el panel /admin) */
  var galeriaEl = document.getElementById("galeria");
  function renderGaleria(items) {
    galeriaEl.innerHTML = items.map(function (f) {
      return '<figure class="reveal"><img src="' + f.src + '" alt="' + f.titulo +
        '" loading="lazy"><figcaption>' + f.titulo + "</figcaption></figure>";
    }).join("");
  }
  var galeriaLista = fetch("galeria.json?v=" + Date.now())
    .then(function (r) { return r.json(); })
    .then(renderGaleria)
    .catch(function () { galeriaEl.innerHTML = ""; });

  /* Animaciones */
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  galeriaLista.then(function () {
  if (!reduce && window.gsap) {
    if (window.Lenis) {
      var lenis = new Lenis({ duration: 1.15 });
      function raf(t) { lenis.raf(t); requestAnimationFrame(raf); }
      requestAnimationFrame(raf);
      document.querySelectorAll('a[href^="#"]').forEach(function (a) {
        a.addEventListener("click", function (e) {
          var el = document.querySelector(a.getAttribute("href"));
          if (el) { e.preventDefault(); lenis.scrollTo(el, { offset: -60 }); }
        });
      });
    }
    gsap.registerPlugin(ScrollTrigger);
    gsap.from(".hero-copy > *", { y: 44, opacity: 0, duration: 1, stagger: 0.12, delay: 0.9, ease: "power3.out" });
    gsap.from(".hero-bg img", { scale: 1.15, duration: 2.2, ease: "power2.out" });
    document.querySelectorAll(".reveal").forEach(function (el) {
      gsap.from(el, {
        y: 46, opacity: 0, duration: 0.9, ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 88%" }
      });
    });
  }
  });
})();
