# Cómo editar la web de UV-QG

No hace falta saber programar. Hay **dos formas** de editar; elige la que te resulte más cómoda.
Cualquier cambio que guardes aparece publicado en la web **en 1–2 minutos**, automáticamente.

---

## Opción A (recomendada): el editor visual

1. Entra en **https://app.pagescms.org** e inicia sesión con tu cuenta de GitHub.
2. Elige el repositorio de la web (`uv-qg-web` o como se llame).
3. En el menú de la izquierda verás:
   - **Noticias**
   - **Miembros**
   - **Líneas de investigación**
   - **Páginas** (Sobre nosotros, Contacto)
   - **Ajustes generales** (texto de portada, menú, dirección, redes sociales)
4. Pulsa en lo que quieras cambiar, rellena el formulario y pulsa **Save**. Ya está.

Las imágenes se suben directamente desde el formulario (botón de imagen).

> La primera vez, la persona que administra la web tiene que darte acceso al repositorio (ver el final de este documento).

---

## Opción B: editar los archivos directamente en GitHub

Todo el contenido está en la carpeta **`contenido/`**. Cada noticia, persona o página es un archivo de texto `.md` (Markdown).
En GitHub, abre el archivo, pulsa el lápiz ✏️ (*Edit*), cambia el texto y pulsa **Commit changes**.

Cada archivo tiene dos partes:

```markdown
---
title: Título de la noticia        ← datos (entre las dos líneas de guiones)
date: 2026-01-15
---

Aquí va el texto normal de la noticia.   ← contenido
```

### Añadir una noticia

Crea un archivo nuevo en `contenido/noticias/` con un nombre del tipo `2026-01-15-titulo-corto.md`
(fecha + palabras separadas por guiones, sin tildes ni espacios). Copia esto y cámbialo:

```markdown
---
title: Seminar by Jane Doe
date: 2026-01-15
categoria: Seminario
destacada: false
imagen: /imagenes/noticias/seminario-jane.jpg
resumen: "Una frase corta que aparece en la tarjeta de la noticia."
---

Texto de la noticia. Puedes poner **negrita**, *cursiva* y [enlaces](https://ejemplo.com).

- Listas
- con guiones
```

- `destacada: true` → la noticia aparece grande en la portada.
- `borrador: true` → la noticia se guarda pero **no** se publica.
- `imagen` y `resumen` son opcionales.

### Añadir o modificar un miembro

Un archivo por persona en `contenido/miembros/` (p. ej. `nombre-apellido.md`):

```markdown
---
nombre: "Nombre Apellido"
categoria: doctorado
cargo: "Estudiante de doctorado"
institucion: "Universitat de València – IFIC"
foto: /imagenes/miembros/nombre-apellido.jpg
email: "nombre.apellido@uv.es"
inspire: "https://inspirehep.net/authors/..."
orcid: ""
orden: 5
---

Biografía, intereses de investigación, publicaciones...
```

`categoria` debe ser una de estas palabras: `permanente`, `doctorado`, `postdoc`, `externo`, `anterior`.
**Cuando alguien se va del grupo**, basta con cambiar su categoría a `anterior`.

### Subir imágenes

Sube la imagen a `contenido/imagenes/` (o a sus subcarpetas `miembros/` y `noticias/`) con *Add file → Upload files*,
y escribe su ruta empezando por `/imagenes/…` en el campo correspondiente.
Consejo: fotos de miembros **cuadradas**, unos 400×400 px; imágenes de noticias horizontales, unos 1200×675 px.

### Documentos (PDF)

Súbelos a `contenido/documentos/` y enlázalos así: `[Programa del workshop](/documentos/programa.pdf)`.

---

## Chuleta de Markdown

| Escribes | Se ve |
|---|---|
| `**negrita**` | **negrita** |
| `*cursiva*` | *cursiva* |
| `[texto](https://enlace.com)` | un enlace |
| `## Subtítulo` | un subtítulo |
| `- elemento` | una lista |
| `![descripción](/imagenes/foto.jpg)` | una imagen dentro del texto |

Para un salto de línea sin cambiar de párrafo, termina la línea con `\`. Para un párrafo nuevo, deja una línea en blanco.

---

## ¿Algo ha salido mal?

- Si la web no se actualiza tras unos minutos, en GitHub ve a la pestaña **Actions**: si hay una ❌ roja, pulsa en ella para ver el detalle. Normalmente es un error en la parte de datos (entre los `---`): unas comillas sin cerrar o dos puntos `:` dentro de un texto sin comillas. Pon el texto entre comillas `"así: con dos puntos"`.
- Todo cambio queda guardado en el historial de GitHub, así que **siempre se puede volver atrás**. No se puede romper nada de forma permanente.

---

## Para la persona que administra la web

- **Dar acceso a alguien:** en GitHub, *Settings → Collaborators → Add people*. Con eso ya puede usar el editor visual (opción A) o GitHub (opción B).
- **Cambiar colores o diseño:** `contenido/_plantillas/estilos.css` (los colores están arriba del todo).
- Detalles técnicos (cómo instalar, probar en local, dominio): ver `README.md`.
