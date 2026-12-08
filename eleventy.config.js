// Configuración técnica de la web. Las personas que solo editan contenido
// NO necesitan tocar este archivo: todo el contenido está en la carpeta "contenido/".

import yaml from "js-yaml";
import { HtmlBasePlugin } from "@11ty/eleventy";

const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

export default function (eleventyConfig) {
  // Permite escribir los datos generales en YAML (más fácil que JSON)
  eleventyConfig.addDataExtension("yml", (contenido) => yaml.load(contenido));

  // Si la web vive en una subcarpeta (p. ej. usuario.github.io/repo/), añade esa
  // ruta a todos los enlaces e imágenes, incluidos los escritos en Markdown.
  eleventyConfig.addPlugin(HtmlBasePlugin);

  // Copiar tal cual imágenes, documentos y estilos
  eleventyConfig.addPassthroughCopy("contenido/imagenes");
  eleventyConfig.addPassthroughCopy("contenido/documentos");
  eleventyConfig.addPassthroughCopy({ "contenido/_plantillas/estilos.css": "estilos.css" });

  // Colecciones
  eleventyConfig.addCollection("noticias", (api) =>
    api.getFilteredByGlob("contenido/noticias/*.md")
      .filter((n) => !n.data.borrador)
      .sort((a, b) => b.date - a.date)
  );
  eleventyConfig.addCollection("miembros", (api) =>
    api.getFilteredByGlob("contenido/miembros/*.md")
      .sort((a, b) => (a.data.orden ?? 99) - (b.data.orden ?? 99) || a.data.nombre.localeCompare(b.data.nombre))
  );
  eleventyConfig.addCollection("lineas", (api) =>
    api.getFilteredByGlob("contenido/investigacion/*.md").sort((a, b) => (a.data.orden ?? 99) - (b.data.orden ?? 99))
  );

  // Filtros
  eleventyConfig.addFilter("fecha", (d) => {
    const f = new Date(d);
    return `${f.getUTCDate()} ${MESES[f.getUTCMonth()]} ${f.getUTCFullYear()}`;
  });
  eleventyConfig.addFilter("deCategoria", (lista, cat) => lista.filter((m) => m.data.categoria === cat));
  eleventyConfig.addFilter("primeros", (lista, n) => lista.slice(0, n));
  eleventyConfig.addFilter("iniciales", (nombre = "") =>
    nombre.replace(/^(Dr\.|Prof\.)\s*/, "").split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]).join("")
  );
  eleventyConfig.addFilter("resumen", (html = "", n = 220) => {
    const t = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    return t.length > n ? t.slice(0, n).replace(/\s\S*$/, "") + "…" : t;
  });

  return {
    dir: { input: "contenido", includes: "_plantillas", data: "_datos", output: "_site" },
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
    pathPrefix: process.env.PATH_PREFIX || "/",
  };
}
