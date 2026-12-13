// Fondo animado: una malla de espacio-tiempo curvado vista en perspectiva.
// Unas masas curvan la malla y el cursor actúa como una masa más que la hunde.
// Se dibuja con unas pocas líneas por fotograma (muy ligero).
//
// Uso: cualquier elemento con data-espaciotiempo="portada" o "papel" (cabecera
// clara de las páginas interiores). Con data-firma se elige qué curva la malla:
//   binaria  dos masas en órbita (por defecto)
//   ondas    una binaria rápida que emite ondas gravitacionales en espiral
// Con "prefers-reduced-motion" se dibuja un único fotograma, sin animación.
(() => {
  const nodos = document.querySelectorAll("[data-espaciotiempo]");
  if (!nodos.length) return;
  const reducido = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const AJUSTES = {
    portada: { cerca: -5, lejos: 48, paso: 0.75, camY: -6, camZ: 3.2, incl: 0.3, eje: 0.38,
      centro: { x: 0, y: 7.5 }, radio: 5.44, masa: 1.7, cursor: 1.8, alpha: 0.44 },
    // Cabecera clara de las páginas interiores: líneas a tinta sobre el papel
    papel: { cerca: -4, lejos: 16, paso: 0.28, camY: -6, camZ: 5, incl: 0.62, eje: 0.5, tinta: "24,24,26",
      centro: { x: 2.4, y: 1 }, masa: 0.35, cursor: 0.5, alpha: 0.75, ondaK: 4, ondaA: 0.25 },
  };

  // Firmas: cada una crea sus masas y las mueve en cada fotograma
  const masa = (m, s) => ({ x: 0, y: 0, m, s });
  const FIRMAS = {
    binaria: (P) => ({
      masas: [masa(P.masa, 0.65), masa(P.masa, 0.65)],
      mover(ms, t, cx, cy) {
        const a = t * 0.22, r = P.radio || 1.1;
        ms[0].x = cx + r * Math.cos(a); ms[0].y = cy + r * Math.sin(a);
        ms[1].x = cx - r * Math.cos(a); ms[1].y = cy - r * Math.sin(a);
      },
    }),
    // Binaria compacta que radia: h ~ cos(2Ω(t - r/c) - 2φ) / r → dos brazos en espiral
    ondas: (P) => ({
      masas: [masa(P.masa * 0.75, 0.45), masa(P.masa * 0.75, 0.45)],
      onda: { W: 0.5, k: P.ondaK || 2.2, A: P.ondaA || 0.4 },
      mover(ms, t, cx, cy) {
        const a = t * 0.5, r = 0.5;
        ms[0].x = cx + r * Math.cos(a); ms[0].y = cy + r * Math.sin(a);
        ms[1].x = cx - r * Math.cos(a); ms[1].y = cy - r * Math.sin(a);
      },
    }),
  };
  // La malla se desvanece con la distancia (niebla), así que parece no acabar nunca.
  const BANDAS = 10; // tramos de profundidad, cada uno con su opacidad

  nodos.forEach((nodo) => iniciar(nodo, AJUSTES[nodo.dataset.espaciotiempo] || AJUSTES.portada));

  function iniciar(nodo, P) {
    const firma = (FIRMAS[nodo.dataset.firma] || FIRMAS.binaria)(P, +nodo.dataset.n);
    const lienzo = document.createElement("canvas");
    lienzo.className = "espaciotiempo";
    lienzo.setAttribute("aria-hidden", "true");
    nodo.prepend(lienzo);
    const ctx = lienzo.getContext("2d");

    let W = 0, H = 0, F = 1;
    let visible = true, pedido = 0, ultimo = 0;
    const t0 = performance.now();
    const cam = { x: 0, incl: P.incl };
    const raton = { x: 0, y: 0, dentro: false, mx: 0.5, my: 0.5 };
    // Masas de la firma + la del cursor (objetos reutilizados, sin crear basura)
    const mc = { x: 0, y: 6, m: 0, s: 0.9 };
    const masas = [...firma.masas, mc];
    const onda = firma.onda;
    let tAhora = 0, ocx = 0, ocy = 0;
    const caminos = Array.from({ length: BANDAS }, () => new Path2D());

    function medir() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = nodo.clientWidth; H = nodo.clientHeight;
      lienzo.width = Math.round(W * dpr); lienzo.height = Math.round(H * dpr);
      lienzo.style.width = W + "px"; lienzo.style.height = H + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      F = 0.8 * Math.max(W, H * 1.2);
    }

    function altura(x, y) {
      let h = 0;
      for (let i = 0; i < masas.length; i++) {
        const m = masas[i];
        if (m.m < 0.001) continue;
        const dx = x - m.x, dy = y - m.y;
        h -= m.m / Math.sqrt(dx * dx + dy * dy + m.s * m.s);
      }
      if (onda) {
        const dx = x - ocx, dy = y - ocy, r = Math.sqrt(dx * dx + dy * dy);
        if (r > 0.7) {
          const env = Math.min(1, (r - 0.7) / 1.5) / (1 + 0.12 * r);
          h += onda.A * env * Math.cos(2 * (onda.W * tAhora - Math.atan2(dy, dx)) - onda.k * r);
        }
      }
      return h;
    }

    // Proyección en perspectiva; deja el resultado en px, py, pz
    let px = 0, py = 0, pz = 0;
    function proyectar(x, y, z) {
      const c = Math.cos(cam.incl), s = Math.sin(cam.incl);
      const ry = y - P.camY, rz = z - P.camZ;
      const Z = ry * c - rz * s;
      if (Z < 0.5) return false;
      px = W / 2 + ((x - cam.x) * F) / Z;
      py = H * P.eje - ((ry * s + rz * c) * F) / Z;
      pz = Z;
      return true;
    }

    // Punto del plano z = 0 que hay bajo el cursor
    function bajoCursor() {
      const X = (raton.x - W / 2) / F, Y = -(raton.y - H * P.eje) / F;
      const c = Math.cos(cam.incl), s = Math.sin(cam.incl);
      const dz = Y * c - s;
      if (dz > -0.02) return false;
      const k = -P.camZ / dz;
      mcObjX = cam.x + k * X;
      mcObjY = P.camY + k * (Y * s + c);
      return true;
    }
    let mcObjX = 0, mcObjY = 6;

    // Semiancho de la malla que hace falta a una profundidad y (para cubrir la pantalla)
    const semiancho = (y) => ((W / 2) / F) * (y - P.camY + 2) + 3 + Math.abs(cam.x);
    const zLejos = P.lejos - P.camY;

    function linea(fijo, esX, n) {
      const desde = esX ? P.cerca : -semiancho(fijo), hasta = esX ? P.lejos : semiancho(fijo);
      let banda = -1, abierto = false;
      for (let k = 0; k <= n; k++) {
        // a lo largo de la profundidad, más puntos cerca de la cámara
        const f = esX ? Math.pow(k / n, 1.6) : k / n;
        const u = desde + (hasta - desde) * f;
        const x = esX ? fijo : u, y = esX ? u : fijo;
        if (!proyectar(x, y, altura(x, y))) { abierto = false; continue; }
        if (px < -50 || px > W + 50) { abierto = false; continue; }
        const b = Math.max(0, Math.min(BANDAS - 1, Math.floor((pz / zLejos) * BANDAS)));
        if (abierto && b === banda) caminos[b].lineTo(px, py);
        else {
          if (abierto) caminos[banda].lineTo(px, py); // cierra el tramo anterior
          caminos[b].moveTo(px, py);
          abierto = true; banda = b;
        }
      }
    }

    function fotograma(ahora) {
      const t = (ahora - t0) / 1000;
      // Paralaje suave de la cámara
      cam.x += ((raton.mx - 0.5) * 0.8 - cam.x) * 0.08;
      cam.incl += (P.incl + (raton.my - 0.5) * 0.03 - cam.incl) * 0.08;
      // Movimiento de las masas de la firma
      // (en pantallas estrechas el pozo se acerca al centro para que se vea)
      const cx = P.centro.x * Math.min(1, W / 1100);
      tAhora = t; ocx = cx; ocy = P.centro.y;
      firma.mover(masas, t, cx, P.centro.y);
      // Masa del cursor
      const hay = raton.dentro && bajoCursor();
      if (hay) {
        if (mc.m < 0.05) { mc.x = mcObjX; mc.y = mcObjY; } // aparece directamente bajo el cursor
        mc.x += (mcObjX - mc.x) * 0.3; mc.y += (mcObjY - mc.y) * 0.3;
      }
      mc.m += ((hay ? P.cursor : 0) - mc.m) * 0.12;

      for (let i = 0; i < BANDAS; i++) caminos[i] = new Path2D();
      const xMax = Math.ceil(semiancho(P.lejos) / P.paso) * P.paso;
      for (let x = -xMax; x <= xMax + 1e-6; x += P.paso) linea(x, true, 120);
      for (let y = P.cerca; y <= P.lejos + 1e-6; y += P.paso) linea(y, false, 110);

      ctx.clearRect(0, 0, W, H);
      ctx.lineWidth = 1;
      for (let i = 0; i < BANDAS; i++) {
        const v = Math.max(0, 1 - (i + 0.5) / BANDAS);
        ctx.strokeStyle = `rgba(${P.tinta || "226,221,212"},${(P.alpha * v ** 1.5).toFixed(3)})`;
        ctx.stroke(caminos[i]);
      }
    }

    function bucle(ahora) {
      pedido = 0;
      if (!visible || document.hidden) return;
      fotograma(ahora);
      pedido = requestAnimationFrame(bucle);
    }
    function arrancar() {
      if (reducido) { fotograma(t0 + 3000); return; }
      if (!pedido) pedido = requestAnimationFrame(bucle);
    }

    window.addEventListener("pointermove", (ev) => {
      const rect = nodo.getBoundingClientRect();
      raton.x = ev.clientX - rect.left; raton.y = ev.clientY - rect.top;
      raton.dentro = ev.pointerType === "mouse" && raton.x >= 0 && raton.y >= 0 && raton.x <= rect.width && raton.y <= rect.height;
      raton.mx = Math.min(1, Math.max(0, raton.x / rect.width));
      raton.my = Math.min(1, Math.max(0, raton.y / rect.height));
    }, { passive: true });
    document.addEventListener("pointerleave", () => { raton.dentro = false; });
    document.addEventListener("visibilitychange", () => { if (!document.hidden) arrancar(); });

    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) arrancar(); }).observe(nodo);
    let espera;
    new ResizeObserver(() => {
      clearTimeout(espera);
      espera = setTimeout(() => { medir(); if (reducido) arrancar(); }, 80);
    }).observe(nodo);

    medir();
    arrancar();
  }
})();
