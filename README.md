# Colorinche – tienda navideña

Web de Colorinche (camisetas navideñas) con carrito que envía el pedido a WhatsApp,
sección para empresas (Industria Vestimenta) y panel de pedidos en `/admin`.

- `public/` – la web (index.html, styles.css, app.js, admin/)
- `src/index.js` – Worker: API de pedidos guardados en D1
- `schema.sql` – tabla de pedidos
- Precios, WhatsApp, diseños y stock del Especial de Navidad: editar `CONFIG`, `PRODUCTOS` y `ESPECIALES` al inicio de `public/app.js`
- Clave del panel: secreto `ADMIN_KEY` del Worker (Cloudflare → Workers → colorinche → Settings → Variables and Secrets)
- Enlace para influencers: `https://DOMINIO/?ref=NOMBRE` (aparece en el panel como código de referido)
