# Midas Studio — sitio web

Landing page + sistema de reserva propio (Supabase) para Midas Studio, barbería en Lo Barnechea, Santiago.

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

- **No hay variables de entorno que configurar en Vercel.** La URL y la llave pública de Supabase (`js/supabase-config.js`) son seguras de exponer en el frontend por diseño — la protección real la da Row Level Security en la base de datos, no el secreto de esa llave. Los secretos reales (credenciales de Google Calendar, futuro WhatsApp) viven aparte, como *Supabase Edge Function secrets* del proyecto `midas-studio` en Supabase — Vercel no participa en eso.
- **Importante:** no confundir con el proyecto Vercel `car-dealer-motors`, que es de otro sitio en la misma cuenta y no tiene relación con este.

## Estructura

```
index.html
css/styles.css       — estilos base del sitio
css/booking.css      — modal de reserva
js/main.js           — nav, scroll, WhatsApp flotante, acordeón de servicios
js/booking.js        — flujo completo de reserva (Supabase)
js/supabase-config.js
assets/images/       — logo, hero, galería
```
