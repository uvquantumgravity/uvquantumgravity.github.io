# Web de UV-QG

Web estática del grupo UV-QG generada con [Eleventy](https://www.11ty.dev/). Todo el contenido vive en archivos Markdown/YAML dentro de `contenido/`, se edita desde GitHub o desde [Pages CMS](https://pagescms.org), y se publica gratis en GitHub Pages.

👉 **Guía para editar contenido (no técnica): [COMO_EDITAR.md](COMO_EDITAR.md)**

## Estructura

```
contenido/
  _datos/sitio.yml        Ajustes generales: portada, menú, contacto, redes, categorías
  noticias/*.md           Una noticia por archivo
  miembros/*.md           Una persona por archivo
  investigacion/*.md      Una línea de investigación por archivo
  paginas/*.md            Sobre nosotros, Contacto (y cualquier página nueva → /nombre-archivo/)
  imagenes/, documentos/  Archivos que se copian tal cual
  paginas-automaticas/    Portada y listados (se generan solos; no hace falta tocarlos)
  _plantillas/            HTML y CSS del diseño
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
