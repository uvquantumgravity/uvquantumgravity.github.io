// Configuración técnica de la web. Las personas que solo editan contenido
// NO necesitan tocar este archivo: todo el contenido está en la carpeta "contenido/".
//
// Idiomas: el inglés es el idioma principal (URLs sin prefijo, p. ej. /members/).
// El español vive en /es/... Cada contenido tiene su archivo principal (inglés,
// con todos los datos) y, opcionalmente, una traducción con el MISMO nombre de
// archivo dentro de contenido/es/. Si falta la traducción, la versión española
// muestra el texto en inglés.

import yaml from "js-yaml";
import { HtmlBasePlugin } from "@11ty/eleventy";

const IDIOMAS = ["en", "es"];
const MESES = {
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  es: ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"],
};

// Carpeta de contenido → ruta en la web
const SECCIONES = {
  noticias: "/news/",
  miembros: "/members/",
  investigacion: "/research/",
  paginas: "/",
};

const prefijo = (lang) => (lang === "es" ? "/es" : "");

export default function (eleventyConfig) {
  eleventyConfig.addDataExtension("yml", (contenido) => yaml.load(contenido));
  eleventyConfig.addPlugin(HtmlBasePlugin);

  eleventyConfig.addPassthroughCopy("contenido/imagenes");
  eleventyConfig.addPassthroughCopy("contenido/documentos");
  eleventyConfig.addPassthroughCopy("contenido/js");
  eleventyConfig.addPassthroughCopy({ "contenido/_plantillas/estilos.css": "estilos.css" });

  // ── Colecciones ────────────────────────────────────────────────
  // Para cada sección se crea una lista con una entrada por (contenido, idioma):
  // { lang, item (archivo principal), tr (traducción o null), url, slug }
  const fijadaActiva = (i) => {
    const hasta = i.data.destacada_hasta;
    if (!hasta) return false;
    const fin = new Date(hasta);
    fin.setUTCHours(23, 59, 59, 999);
    return fin >= new Date();
  };
  const ordenar = {
    noticias: (a, b) => Number(fijadaActiva(b)) - Number(fijadaActiva(a)) || b.date - a.date || (a.data.orden ?? 99) - (b.data.orden ?? 99),
    miembros: (a, b) => (a.data.orden ?? 99) - (b.data.orden ?? 99) || a.data.nombre.localeCompare(b.data.nombre),
    investigacion: (a, b) => (a.data.orden ?? 99) - (b.data.orden ?? 99),
    paginas: () => 0,
  };

  for (const [seccion, base] of Object.entries(SECCIONES)) {
    eleventyConfig.addCollection(seccion, (api) => {
      const principales = api.getFilteredByGlob(`contenido/${seccion}/*.md`)
        .filter((i) => !i.data.borrador)
        .sort(ordenar[seccion]);
      const traducciones = new Map(
        api.getFilteredByGlob(`contenido/es/${seccion}/*.md`).map((t) => [t.fileSlug, t])
      );
      return IDIOMAS.flatMap((lang) =>
        principales.map((item) => ({
          lang,
          item,
          slug: item.fileSlug,
          tr: lang === "es" ? traducciones.get(item.fileSlug) || null : null,
          url: `${prefijo(lang)}${base}${item.fileSlug}/`,
        }))
      );
    });
  }

  // ── Filtros ────────────────────────────────────────────────────
  // Texto en el idioma pedido: acepta "texto" o { en: "...", es: "..." }
  eleventyConfig.addFilter("t", (valor, lang = "en") =>
    valor && typeof valor === "object" && !Array.isArray(valor) && ("en" in valor || "es" in valor)
      ? valor[lang] || valor.en || ""
      : valor ?? ""
  );
  // Campo de un contenido: el de la traducción si existe y no está vacío; si no, el principal
  eleventyConfig.addFilter("campo", (e, nombre) => {
    const v = e.tr?.data?.[nombre];
    return v !== undefined && v !== null && v !== "" ? v : e.item.data[nombre];
  });
  eleventyConfig.addFilter("cuerpo", (e) => (e.tr ? e.tr.content : e.item.content));
  eleventyConfig.addFilter("deIdioma", (lista, lang) => lista.filter((e) => e.lang === lang));
  eleventyConfig.addFilter("deCategoria", (lista, cat) => lista.filter((e) => e.item.data.categoria === cat));
  eleventyConfig.addFilter("destacadas", (lista) => lista.filter((e) => e.item.data.destacada));
  eleventyConfig.addFilter("porLinea", (lista, slug) =>
    (lista || []).filter((p) => (p.lineas || []).includes(slug))
      .sort((a, b) => {
        const time = (value) => value instanceof Date ? value.getTime() : typeof value === "number" ? Date.UTC(value, 0, 1) : new Date(value).getTime();
        return time(b.fecha) - time(a.fecha);
      })
  );
  eleventyConfig.addFilter("excepto", (lista, e) => (e ? lista.filter((x) => x !== e) : lista));
  eleventyConfig.addFilter("primeros", (lista, n) => lista.slice(0, n));
  eleventyConfig.addFilter("buscar", (lista, slug, lang) => lista.find((e) => e.slug === slug && e.lang === lang));
  eleventyConfig.addFilter("enIdioma", (ruta, lang) => `${prefijo(lang)}${ruta}`);
  eleventyConfig.addFilter("otroIdioma", (url, lang) =>
    lang === "es" ? url.replace(/^\/es(\/|$)/, "/") : `/es${url}`
  );
  eleventyConfig.addFilter("fecha", (d, lang = "en") => {
    const f = new Date(d);
    const dia = f.getUTCDate(), mes = MESES[lang][f.getUTCMonth()], anyo = f.getUTCFullYear();
    return lang === "en" ? `${mes} ${dia}, ${anyo}` : `${dia} ${mes} ${anyo}`;
  });
  eleventyConfig.addFilter("iniciales", (nombre = "") =>
    {
      const p = nombre.replace(/^(Dr\.|Dra\.|Prof\.)\s*/, "").split(/\s+/).filter((x) => /^\p{Lu}/u.test(x));
      return p.length > 1 ? p[0][0] + p[p.length - 1][0] : (p[0] || "")[0] || "";
    }
  );
  eleventyConfig.addFilter("resumen", (html = "", n = 220) => {
    const t = html.replace(/<h[1-6][^>]*>[\s\S]*?<\/h[1-6]>/g, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    return t.length > n ? t.slice(0, n).replace(/\s\S*$/, "") + "…" : t;
  });

  // En las páginas en español, los enlaces internos escritos como "/members/..."
  // apuntan automáticamente a "/es/members/...". (Los enlaces con hreflang, como
  // el selector de idioma, no se tocan.)
  eleventyConfig.addTransform("enlaces-es", function (html) {
    const salida = this.page.outputPath, url = this.page.url;
    if (typeof salida !== "string" || !salida.endsWith(".html") || typeof url !== "string" || !url.startsWith("/es/")) return html;
    // (Si la web vive en una subcarpeta, los enlaces ya pueden llevar ese prefijo.)
    const base = ("/" + (process.env.PATH_PREFIX || "/") + "/").replace(/\/+/g, "/");
    const esc = base.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const patron = new RegExp(`\\shref="(?:${esc}|/)(?!es/|es"|imagenes/|documentos/|js/|/)([^"]*)"`);
    return html.replace(/<a\b[^>]*>/g, (etiqueta) => {
      if (/\shreflang=/.test(etiqueta)) return etiqueta;
      return etiqueta.replace(patron, ` href="${base}es/$1"`);
    });
  });

  return {
    dir: { input: "contenido", includes: "_plantillas", data: "_datos", output: "_site" },
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
    pathPrefix: process.env.PATH_PREFIX || "/",
  };
}
