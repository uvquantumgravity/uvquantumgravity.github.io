// Pequeños detalles de interacción: cabecera al hacer scroll, aparición suave
// de bloques y paralaje de la portada. La web funciona igual sin este archivo.
(() => {
  const raiz = document.documentElement;
  const cabecera = document.querySelector(".cabecera");
  const portada = document.querySelector(".portada");
  const reducido = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Cabecera: mira qué hay justo debajo y, si es claro, pone .cabecera--clara
  // (cápsulas de cristal oscuro); sobre zonas oscuras el cristal es claro.
  function fondoOscuro(x, y) {
    for (const el of document.elementsFromPoint(x, y)) {
      if (cabecera.contains(el)) continue;
      for (let n = el; n && n !== raiz; n = n.parentElement) {
        const c = getComputedStyle(n).backgroundColor.match(/[\d.]+/g);
        if (c && (c[3] === undefined || +c[3] > 0.5)) return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2] < 128;
      }
      return false;
    }
    return false;
  }

  let pendiente = false;
  function alDesplazar() {
    pendiente = false;
    const y = window.scrollY;
    if (cabecera) {
      cabecera.classList.toggle("cabecera--clara", !fondoOscuro(window.innerWidth / 2, cabecera.offsetHeight / 2));
    }
    if (portada && !reducido) {
      const d = Math.min(1, y / portada.offsetHeight);
      portada.style.setProperty("--d", d.toFixed(3));
    }
  }
  const pedir = () => { if (!pendiente) { pendiente = true; requestAnimationFrame(alDesplazar); } };
  window.addEventListener("scroll", pedir, { passive: true });
  window.addEventListener("resize", pedir);
  alDesplazar();

  // Bloques que aparecen al entrar en pantalla
  const bloques = document.querySelectorAll(".aparece");
  if ("IntersectionObserver" in window && !reducido) {
    const obs = new IntersectionObserver((entradas) => {
      for (const e of entradas) {
        if (e.isIntersecting) { e.target.classList.add("visible"); obs.unobserve(e.target); }
      }
    }, { rootMargin: "0px 0px -8% 0px" });
    bloques.forEach((b, i) => { b.style.setProperty("--retardo", `${(i % 4) * 70}ms`); obs.observe(b); });
  } else {
    bloques.forEach((b) => b.classList.add("visible"));
  }

  // Cerrar el menú móvil al pulsar un enlace o Escape
  const check = document.getElementById("abrir-menu");
  if (check) {
    document.querySelectorAll(".menu a").forEach((a) => a.addEventListener("click", () => { check.checked = false; }));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") check.checked = false; });
    check.addEventListener("change", () => raiz.classList.toggle("menu-abierto", check.checked));
  }

  // Formulario estático: prepara un correo en la aplicación configurada por quien lo visita.
  document.querySelectorAll(".contacto-formulario").forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const datos = new FormData(form);
      const asunto = String(datos.get("subject") || "").trim();
      const cuerpo = [
        `Name: ${String(datos.get("name") || "").trim()}`,
        `E-mail: ${String(datos.get("email") || "").trim()}`,
        "",
        String(datos.get("message") || "").trim(),
      ].join("\n");
      const destino = form.dataset.recipient;
      window.location.href = `mailto:${destino}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(cuerpo)}`;
    });
  });
})();
