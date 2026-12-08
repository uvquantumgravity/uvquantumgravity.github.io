# Cómo editar la web de UV-QG

No hace falta saber programar. Hay **dos formas** de editar; elige la que te resulte más cómoda.
Cualquier cambio que guardes aparece publicado en la web **en 1–2 minutos**, automáticamente.

## Idiomas: inglés y español

La web está en **inglés** (idioma principal, `https://…/`) y en **español** (`https://…/es/`). Arriba a la derecha hay un botón **ES / EN** para cambiar.

Cada noticia, persona, línea de investigación o página tiene:

1. **Una ficha principal en inglés**, con todos los datos (fecha, foto, enlaces, orden…) y el texto en inglés.
2. **Una traducción al español** (opcional), que solo contiene los textos. Va en la carpeta `contenido/es/…` con **el mismo nombre de archivo** que la ficha inglesa.

Si una ficha no tiene traducción, la web en español muestra el texto en inglés con un aviso. Así nunca se queda nada vacío.

> Los datos (foto, fecha, email, INSPIRE…) solo se escriben **una vez**, en la ficha inglesa.

---

## Opción A (recomendada): el editor visual

1. Entra en **https://app.pagescms.org** e inicia sesión con la cuenta de GitHub del grupo.
2. Elige el repositorio `uvquantumgravity.github.io`.
3. En el menú de la izquierda verás, para cada tipo de contenido, dos apartados:
   - **Noticias (inglés + datos)** y **Noticias · traducción al español**
   - **Miembros (inglés + datos)** y **Miembros · traducción al español**
   - **Líneas de investigación** (ídem)
   - **Páginas** (About, Contact) (ídem)
   - **Ajustes generales**: texto de la portada, menú, dirección y redes, con un campo para cada idioma.
4. Pulsa en lo que quieras cambiar, rellena el formulario y pulsa **Save**. Ya está.

**Para añadir la traducción de algo nuevo:** en el apartado "· traducción al español", crea una entrada y en el campo **Nombre del archivo** escribe el nombre del archivo inglés (lo ves en el apartado inglés), sin `.md` y, en las noticias, sin la fecha. Por ejemplo, para `2026-01-15-seminar-by-jane-doe.md` escribe `seminar-by-jane-doe`.

---

## Opción B: editar los archivos directamente en GitHub

Todo el contenido está en la carpeta **`contenido/`**. Cada elemento es un archivo de texto `.md` (Markdown).
En GitHub, abre el archivo, pulsa el lápiz ✏️ (*Edit*), cambia el texto y pulsa **Commit changes**.

| Qué | Ficha en inglés (con datos) | Traducción al español |
|---|---|---|
| Noticias | `contenido/noticias/` | `contenido/es/noticias/` |
| Miembros | `contenido/miembros/` | `contenido/es/miembros/` |
| Líneas de investigación | `contenido/investigacion/` | `contenido/es/investigacion/` |
| About / Contact | `contenido/paginas/` | `contenido/es/paginas/` |

Cada archivo tiene dos partes: los **datos** (entre las dos líneas `---`) y el **texto**.

### Añadir una noticia

**1. Ficha en inglés:** archivo nuevo en `contenido/noticias/` con un nombre del tipo `2026-01-15-seminar-by-jane-doe.md` (fecha + palabras separadas por guiones, sin tildes ni espacios):

```markdown
---
title: "Seminar by Jane Doe"
date: 2026-01-15
categoria: Seminar
destacada: false
imagen: /imagenes/noticias/seminar-jane.jpg
resumen: "A short sentence shown on the news card."
---

Text of the news item in English. You can use **bold**, *italics* and [links](https://example.com).
```

- `categoria`: una de `Workshop`, `Seminar`, `Papers`, `Awards`, `Outreach`, `Group`.
- `destacada: true` → la noticia aparece grande en la portada.
- `borrador: true` → la noticia se guarda pero **no** se publica.
- `imagen` y `resumen` son opcionales.

**2. Traducción (opcional):** archivo con **el mismo nombre** en `contenido/es/noticias/`:

```markdown
---
title: "Seminario de Jane Doe"
resumen: "Una frase corta para la tarjeta de la noticia."
---

Texto de la noticia en español.
```

### Añadir o modificar un miembro

**Ficha en inglés** en `contenido/miembros/` (p. ej. `nombre-apellido.md`):

```markdown
---
nombre: "Nombre Apellido"
categoria: doctorado
cargo: "PhD student"
institucion: "Universitat de València - CSIC"
foto: /imagenes/miembros/nombre-apellido.jpg
email: "nombre.apellido@uv.es"
inspire: "https://inspirehep.net/authors/..."
orcid: ""
scholar: ""
orden: 5
---

Biography, research interests, publications... (in English)
```

**Traducción** en `contenido/es/miembros/nombre-apellido.md`:

```markdown
---
cargo: "Estudiante de doctorado"
---

Biografía, intereses de investigación, publicaciones... (en español)
```

`categoria` debe ser una de estas palabras: `permanente`, `doctorado`, `postdoc`, `externo`, `anterior`.
**Cuando alguien se va del grupo**, basta con cambiar su categoría a `anterior` en la ficha inglesa.

### Enlaces dentro del texto

Para enlazar a otra página de la web, escribe la dirección **en su forma inglesa**, empezando por `/`:
`[María A. Lledó](/members/maria-a-lledo/)`. En la versión española, la web la convierte sola en `/es/members/…`.

### Subir imágenes

Sube la imagen a `contenido/imagenes/` (o a sus subcarpetas `miembros/` y `noticias/`) con *Add file → Upload files*,
y escribe su ruta empezando por `/imagenes/…` en el campo correspondiente.
Consejo: fotos de miembros **cuadradas**, unos 400×400 px; imágenes de noticias horizontales, unos 1200×675 px.

### Documentos (PDF)

Súbelos a `contenido/documentos/` y enlázalos así: `[Workshop programme](/documentos/programa.pdf)`.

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
- Si una traducción no aparece en la web en español, comprueba que su archivo se llama **exactamente igual** que el de la ficha inglesa.
- Todo cambio queda guardado en el historial de GitHub, así que **siempre se puede volver atrás**. No se puede romper nada de forma permanente.

---

## Para la persona que administra la web

- **Dar acceso a alguien:** en GitHub, *Settings → Collaborators → Add people*. Con eso ya puede usar el editor visual (opción A) o GitHub (opción B).
- **Cambiar colores o diseño:** `contenido/_plantillas/estilos.css` (los colores están arriba del todo).
- **Fondo animado de la portada** (la malla de espacio-tiempo): `contenido/js/espaciotiempo.js`, bloque `AJUSTES` (posición y peso de las masas, opacidad de las líneas).
- **Cabecera de las páginas interiores**: el título va sobre el papel y a su derecha se dibujan, a tinta, ondas gravitacionales de una binaria. Se ajusta en el mismo archivo, bloque `AJUSTES.papel` (y `FIRMAS.ondas`).
- **Logos de la portada y del pie** (UV, IFIC): en *Ajustes generales → Logos*. Conviene que tengan fondo transparente; se muestran en blanco.
- **Textos fijos** (botones, "Read more", títulos de listados): `contenido/_datos/textos.yml`.
- Detalles técnicos (cómo instalar, probar en local, dominio): ver `README.md`.
