// Líneas de investigación orbitando alrededor de un agujero negro.
// El pozo se dibuja como el embudo del logo (anillos + meridianos que giran
// despacio) y los nombres de las líneas orbitan en su borde, todas a la misma
// distancia: ninguna es más importante que otra. Al pasar el ratón por un
// nombre la órbita se detiene. En pantallas estrechas los nombres se muestran
// como lista debajo del embudo.
(() => {
  const cajas = document.querySelectorAll("[data-orbita]");
  if (!cajas.length) return;
  const reducido = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const INCL = 0.34;    // achatamiento de las elipses (vista oblicua)
  const ANILLOS = 13, MERIDIANOS = 14;

  cajas.forEach(iniciar);

  function iniciar(caja) {
    const lienzo = caja.querySelector(".orbita__pozo");
    const ctx = lienzo.getContext("2d");
    const items = [...caja.querySelectorAll(".orbita__lineas > li")];
    let W = 0, H = 0, cx = 0, cy = 0, R = 0, Ro = 0, prof = 0, activa = false;
    let giro = 0, velocidad = 1, parada = false, visible = true, pedido = 0, antes = 0;
    const t0 = performance.now();

    function medir() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = lienzo.clientWidth; H = lienzo.clientHeight;
      lienzo.width = Math.round(W * dpr); lienzo.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      activa = caja.clientWidth >= 760;
      caja.classList.toggle("orbita--activa", activa);
      if (activa) {
        Ro = Math.min(W / 2 - 130, H * 0.95);           // órbita de los nombres
        R = Ro * 0.72;                                  // borde del embudo
        cx = W / 2; cy = H * 0.38;
      } else {
        R = Math.min(W * 0.4, 140); Ro = R;
        cx = W / 2; cy = H * 0.38;
      }
      prof = R * 0.88;                                  // profundidad del embudo
      for (const li of items) li.style.transform = "";
    }

    // Profundidad del embudo (paraboloide de Flamm invertido), 0 en el borde
    const rs = () => R * 0.13;
    const hondo = (r) => prof * (1 - Math.sqrt(Math.max(0, (r - rs()) / (R - rs()))));

    function punto(r, fi) {
      return [cx + r * Math.cos(fi), cy + r * Math.sin(fi) * INCL + hondo(r) * 0.94];
    }

    function dibujar(t) {
      ctx.clearRect(0, 0, W, H);
      ctx.lineWidth = 1;

      // Resplandor tenue en la garganta
      const [gx, gy] = punto(rs(), Math.PI / 2);
      const halo = ctx.createRadialGradient(gx, gy - 4, 0, gx, gy - 4, R * 0.3);
      halo.addColorStop(0, "rgba(226,150,108,0.13)");
      halo.addColorStop(0.5, "rgba(226,150,108,0.04)");
      halo.addColorStop(1, "rgba(226,150,108,0)");
      ctx.fillStyle = halo;
      ctx.beginPath(); ctx.arc(gx, gy - 4, R * 0.3, 0, 2 * Math.PI); ctx.fill();

      // Anillos: mitad trasera más tenue, mitad delantera más clara;
      // cerca de la garganta toman el color cálido del logo
      for (let i = 0; i < ANILLOS; i++) {
        const f = i / (ANILLOS - 1);
        const r = rs() + (R - rs()) * f * f;
        const y = cy + hondo(r) * 0.94;
        const calido = 1 - f;
        const color = calido > 0.75 ? "226,150,108" : "226,221,212";
        const a = 0.12 + 0.3 * (1 - Math.abs(f - 0.55));
        ctx.strokeStyle = `rgba(${color},${(a * 0.55).toFixed(3)})`;
        ctx.beginPath(); ctx.ellipse(cx, y, r, r * INCL, 0, Math.PI, 2 * Math.PI); ctx.stroke();
        ctx.strokeStyle = `rgba(${color},${a.toFixed(3)})`;
        ctx.beginPath(); ctx.ellipse(cx, y, r, r * INCL, 0, 0, Math.PI); ctx.stroke();
      }

      // Meridianos en espiral que giran despacio (materia cayendo)
      for (let j = 0; j < MERIDIANOS; j++) {
        const fi0 = (j / MERIDIANOS) * 2 * Math.PI + t * 0.12;
        ctx.beginPath();
        for (let k = 0; k <= 36; k++) {
          const f = k / 36;
          const r = R - (R - rs()) * f;
          const fi = fi0 + 1.4 * f * f;
          const [x, y] = punto(r, fi);
          if (k) ctx.lineTo(x, y); else ctx.moveTo(x, y);
        }
        const delante = Math.sin(fi0 + 0.7) > 0;
        ctx.strokeStyle = `rgba(226,221,212,${delante ? 0.2 : 0.09})`;
        ctx.stroke();
      }

      // Órbita de los nombres
      if (activa) {
        ctx.setLineDash([2, 6]);
        ctx.strokeStyle = "rgba(226,221,212,0.18)";
        ctx.beginPath(); ctx.ellipse(cx, cy, Ro, Ro * INCL, 0, 0, 2 * Math.PI); ctx.stroke();
        ctx.setLineDash([]);
      }
    }

    function colocar() {
      if (!activa) return;
      const n = items.length;
      items.forEach((li, i) => {
        const a = giro + (i / n) * 2 * Math.PI;
        const s = Math.sin(a);
        const x = cx + Ro * Math.cos(a), y = cy + Ro * s * INCL;
        li.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%) scale(${(0.94 + 0.06 * s).toFixed(3)})`;
        li.style.opacity = (0.62 + 0.38 * (s + 1) / 2).toFixed(3);
        li.style.zIndex = s > 0 ? 2 : 1;
      });
    }

    function fotograma(ahora) {
      const dt = Math.min(0.05, (ahora - antes) / 1000); antes = ahora;
      velocidad += ((parada ? 0 : 1) - velocidad) * 0.08;
      giro += dt * 0.07 * velocidad;
      dibujar((ahora - t0) / 1000);
      colocar();
    }

    function bucle(ahora) {
      pedido = 0;
      if (!visible || document.hidden) return;
      fotograma(ahora);
      pedido = requestAnimationFrame(bucle);
    }
    function arrancar() {
      if (reducido) { dibujar(0); colocar(); return; }
      antes = performance.now();
      if (!pedido) pedido = requestAnimationFrame(bucle);
    }

    caja.addEventListener("pointerover", (e) => { if (e.target.closest("a")) parada = true; });
    caja.addEventListener("pointerout", (e) => { if (e.target.closest("a")) parada = false; });
    caja.addEventListener("focusin", () => { parada = true; });
    caja.addEventListener("focusout", () => { parada = false; });
    document.addEventListener("visibilitychange", () => { if (!document.hidden) arrancar(); });

    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) arrancar(); }).observe(caja);
    let espera;
    new ResizeObserver(() => {
      clearTimeout(espera);
      espera = setTimeout(() => { medir(); if (reducido) arrancar(); }, 80);
    }).observe(caja);

    medir();
    arrancar();
  }
})();
