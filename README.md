# Web de UV-QG

Web estática del grupo UV-QG generada con [Eleventy](https://www.11ty.dev/). Todo el contenido vive en archivos Markdown/YAML dentro de `contenido/`, se edita desde GitHub o desde [Pages CMS](https://pagescms.org), y se publica gratis en GitHub Pages.

👉 **Guía para editar contenido (no técnica): [COMO_EDITAR.md](COMO_EDITAR.md)**

## Estructura

La web es bilingüe: **inglés** por defecto (`/`, `/members/…`) y **español** bajo `/es/`. Cada contenido tiene una ficha principal en inglés con todos los datos y, opcionalmente, una traducción con el mismo nombre de archivo en `contenido/es/` que solo lleva los textos. Sin traducción, la página española muestra el texto inglés con un aviso. En las páginas `/es/`, los enlaces internos (`/members/…`) se reescriben solos a `/es/members/…`.

```
contenido/
  _datos/sitio.yml        Ajustes generales (textos en en/es): portada, menú, contacto, redes, categorías
  _datos/textos.yml       Textos fijos de la interfaz en cada idioma
  noticias/*.md           Una noticia por archivo (inglés + datos)          → /news/<nombre>/
  miembros/*.md           Una persona por archivo (inglés + datos)          → /members/<nombre>/
  investigacion/*.md      Una línea de investigación por archivo            → /research/<nombre>/
  paginas/*.md            About, Contact (y cualquier página nueva)         → /<nombre>/
  es/<sección>/*.md       Traducciones al español (mismo nombre de archivo) → /es/…
  imagenes/, documentos/  Archivos que se copian tal cual
  paginas-automaticas/    Plantillas que generan todas las páginas en ambos idiomas
  _plantillas/            Diseño (HTML y CSS)
.pages.yml                Formularios del editor visual Pages CMS
.github/workflows/        Publicación automática en GitHub Pages
.nvmrc                    Versión de Node usada al construir
```

## Probar en local

```bash
npm install
```

```bash
npm start
```

Abre http://localhost:8080. `npm run build` genera la web en `_site/`.

## Publicar en GitHub Pages (gratis, una sola vez)

1. Crea un repositorio **público** en GitHub (idealmente bajo una organización del grupo, para no depender de una persona) y sube esta carpeta a la rama `main`.
2. En el repositorio: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Ve a la pestaña **Actions** y relanza *Publicar web* (o haz cualquier cambio). En 1–2 minutos la web está en `https://<usuario-u-organizacion>.github.io/<repo>/`.
   A partir de ahí, cada cambio que llegue a `main` (desde GitHub o desde Pages CMS) se publica solo.
4. Dominio propio: en **Settings → Pages → Custom domain** pon `www.uv-qg.es` y activa **Enforce HTTPS**. En el DNS del dominio crea un registro `CNAME www → <usuario-u-organizacion>.github.io` (y, para `uv-qg.es` sin www, los registros `A` que indica la [documentación de GitHub](https://docs.github.com/es/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site)).
5. Editor visual: entra en https://app.pagescms.org con GitHub y abre el repositorio; lee `.pages.yml` automáticamente.

Los enlaces se ajustan solos tanto si la web está en `usuario.github.io/repo/` como en un dominio propio (el workflow pasa la ruta a Eleventy en `PATH_PREFIX`). Por eso en las plantillas y en el Markdown los enlaces internos se escriben siempre empezando por `/` (p. ej. `/miembros/`), sin la ruta del repositorio.

Alternativa: la web también funciona en Cloudflare Pages (build `npm run build`, salida `_site`) si algún día se quiere un repositorio privado.
