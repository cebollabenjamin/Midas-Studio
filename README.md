# Midas Studio — sitio web

Landing page para Midas Studio, barbería en Lo Barnechea, Santiago. Las reservas se hacen en AgendaPro (link externo); el sitio no procesa reservas propias.

## Despliegue

- **Proyecto Vercel:** `midas-studio-site` (equipo `cebollabenjamins-projects`)
- **Repositorio:** [github.com/cebollabenjamin/Midas-Studio](https://github.com/cebollabenjamin/Midas-Studio), rama `main`
- **Cómo redesplegar:** Vercel está conectado directo al repo — cualquier `git push` a `main` dispara un build y deploy automático. No hace falta tocar nada en Vercel.

```bash
cd "Landing page"
git add -A
git commit -m "Describe tu cambio"
git push
```

- **No hay variables de entorno que configurar en Vercel** — el sitio es HTML/CSS/JS puro, sin backend propio.
- **Reservas:** todos los botones "Reservar hora"/"Agendar servicio" apuntan directo a `https://midasstudiospa.site.agendapro.com/cl/sucursal/135473`.
- **Importante:** no confundir con el proyecto Vercel `car-dealer-motors`, que es de otro sitio en la misma cuenta y no tiene relación con este.

## Estructura

```
index.html
css/styles.css       — estilos del sitio
js/main.js            — nav, scroll, WhatsApp flotante, acordeón de servicios
assets/images/        — logo, hero, galería, equipo
```
