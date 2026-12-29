# Portafolio — Miguel Andrés Vargas León

Portafolio profesional como **Desarrollador de Software Junior** (Java · Spring Boot · React · Flutter).

🔗 **Sitio:** https://miguelvargas20.github.io/

## Contenido

- **Inicio** — presentación y vista previa animada de Golden Booking.
- **Formación académica** — Tecnólogo en Análisis y Desarrollo de Software (SENA) y Técnico en Programación de Software (SENA).
- **Proyectos** — Golden Booking (full stack, con demo en vivo y app móvil en Flutter) y MercaYa (punto de venta, con una demo interactiva simulada dentro de la página).
- **Habilidades técnicas** — agrupadas por área.
- **Contacto** — formulario funcional, correo, LinkedIn y GitHub.

## Tecnologías

HTML5, CSS3 y JavaScript sin frameworks ni dependencias. Diseño responsive (PC y celular) en azul y blanco.

### Animaciones

- Solo animan `transform` y `opacity`, para que vayan fluidas en cualquier navegador.
- Las secciones aparecen al hacer scroll (`IntersectionObserver`) con escalonado (`sibling-index()` y respaldo en JavaScript).
- Si el sistema pide **reducir movimiento**, la página se muestra completa y quieta.
- El botón **Pausar animaciones** detiene las animaciones continuas.
- Los logos de tecnologías vienen de [Simple Icons](https://simpleicons.org) (CC0) y están incrustados en `index.html`; los logos del SENA y de Golden Booking están en `assets/`.
- Al cambiar `index.css` o `index.js`, sube la versión en `index.html` (`?v=5` → `?v=6`) para que los navegadores no usen la copia vieja.

## Formulario de contacto

El formulario usa [FormSubmit](https://formsubmit.co) para enviar los mensajes a `andresvarg150@gmail.com`, sin backend propio.

> **Activación (solo la primera vez):** al enviar el primer mensaje desde el sitio publicado, FormSubmit manda un correo de confirmación a `andresvarg150@gmail.com`. Hay que abrirlo y pulsar **Activate Form**; desde ese momento los mensajes llegan directo al correo.

Si el envío falla, el sitio muestra un enlace `mailto:` con el mensaje ya escrito como alternativa.

## Ejecutar en local

No requiere instalación: abre `index.html` en el navegador o sirve la carpeta:

```bash
python3 -m http.server 8000
# http://localhost:8000
```

## Flujo de ramas

| Rama | Uso |
|---|---|
| `pruebas` | Desarrollo y pruebas de cambios |
| `desarrollo` | Revisión: recibe PR desde `pruebas` |
| `main` | Producción (GitHub Pages): recibe PR aprobado desde `desarrollo` |
