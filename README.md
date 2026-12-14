# ELVERDAZCOVERDE — Poda y Tala Profesional

Sitio web de servicios forestales con descenso controlado: poda en altura, tala controlada, extracción de árboles, poda de palmeras, desmalezado y limpieza de terrenos.

**Demo en vivo:** https://walterdaniel1969.github.io/elverdazcoverde-web/

> Profesionalismo, precisión y seguridad en cada maniobra.
> Presupuestos y consultas: **3462 550353** (WhatsApp)

## Qué incluye

- Hero inmersivo con foto real de trabajo y gancho comercial
- Servicios con pedido de presupuesto directo por WhatsApp
- Sección de descenso controlado con los 5 puntos de seguridad
- Campaña de poda de palmeras para el verano
- Galería de trabajos reales (cuadros del reel diario de @noticias.alcorta)
- Formulario de presupuesto que arma el mensaje de WhatsApp
- Responsive mobile-first, animaciones GSAP + scroll suave Lenis, SEO y datos estructurados

## Cómo probarlo

Abrí `index.html` en un navegador actualizado. No hace falta instalar ni compilar nada; las librerías están en `lib/`.

## Pendientes para la versión final

- Logo en archivo original (el actual se extrajo de un cuadro del reel)
- Fotos y videos de trabajos en alta calidad
- Instagram oficial y zona de cobertura
- Dominio propio

## Panel para el dueño

En `/admin/` el propietario sube fotos desde el celular con una clave simple, sin cuenta de GitHub ni llaves. Un puente gratuito en Cloudflare Pages (`panel-elverdazcoverde.pages.dev`, código en `puente/worker.js`) guarda la llave técnica y solo puede tocar este repositorio. La galería se actualiza desde `galeria.json`.

Al vender: darle al dueño la dirección del panel y su clave. Para cambiar la clave, actualizar el secreto `PANEL_CLAVE` del proyecto Pages.