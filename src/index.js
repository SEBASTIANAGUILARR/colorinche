// Colorinche – Worker: sirve la web y guarda pedidos en D1.
const ESTADOS = ['nuevo', 'confirmado', 'pagado', 'enviado', 'entregado', 'cancelado'];

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

const limpio = (v, max = 300) => String(v ?? '').trim().slice(0, max);

function autorizado(request, env) {
  const key = request.headers.get('x-admin-key') || '';
  return env.ADMIN_KEY && key.length > 0 && key === env.ADMIN_KEY;
}

async function crearPedido(request, env) {
  let b;
  try { b = await request.json(); } catch { return json({ error: 'JSON inválido' }, 400); }
  const tipo = b.tipo === 'empresa' ? 'empresa' : 'tienda';
  const items = Array.isArray(b.items) ? b.items.slice(0, 60).map(i => ({
    producto: limpio(i.producto, 80), talla: limpio(i.talla, 30),
    cantidad: Math.max(1, Math.min(500, parseInt(i.cantidad) || 1)), precio: Math.max(0, parseInt(i.precio) || 0),
  })) : [];
  const total = items.reduce((s, i) => s + i.cantidad * i.precio, 0);
  if (!limpio(b.nombre) || !limpio(b.telefono)) return json({ error: 'Faltan datos' }, 400);
  if (tipo === 'tienda' && !items.length) return json({ error: 'Pedido vacío' }, 400);

  const r = await env.DB.prepare(
    `INSERT INTO pedidos (tipo, nombre, telefono, ciudad, direccion, entrega, empresa, interes, cantidad_aprox, notas, items, total, referido, estado)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?, 'nuevo')`
  ).bind(
    tipo, limpio(b.nombre, 120), limpio(b.telefono, 40), limpio(b.ciudad, 80), limpio(b.direccion, 200),
    limpio(b.entrega, 40), limpio(b.empresa, 120), limpio(b.interes, 80), limpio(b.cantidad, 20),
    limpio(b.notas, 600), JSON.stringify(items), total, limpio(b.referido, 40)
  ).run();
  const id = r.meta.last_row_id;
  return json({ ok: true, numero: 'C' + String(id).padStart(4, '0') });
}

async function listarPedidos(request, env) {
  if (!autorizado(request, env)) return json({ error: 'No autorizado' }, 401);
  const { results } = await env.DB.prepare('SELECT * FROM pedidos ORDER BY id DESC LIMIT 1000').all();
  return json({ pedidos: results.map(p => ({ ...p, items: JSON.parse(p.items || '[]') })) });
}

async function actualizarPedido(request, env, id) {
  if (!autorizado(request, env)) return json({ error: 'No autorizado' }, 401);
  let b; try { b = await request.json(); } catch { return json({ error: 'JSON inválido' }, 400); }
  const sets = [], vals = [];
  if (b.estado !== undefined) {
    if (!ESTADOS.includes(b.estado)) return json({ error: 'Estado inválido' }, 400);
    sets.push('estado = ?'); vals.push(b.estado);
  }
  if (b.nota_interna !== undefined) { sets.push('nota_interna = ?'); vals.push(limpio(b.nota_interna, 1000)); }
  if (b.envio !== undefined) { sets.push('envio = ?'); vals.push(Math.max(0, parseInt(b.envio) || 0)); }
  if (!sets.length) return json({ error: 'Nada que actualizar' }, 400);
  sets.push("actualizado = datetime('now')");
  await env.DB.prepare(`UPDATE pedidos SET ${sets.join(', ')} WHERE id = ?`).bind(...vals, id).run();
  return json({ ok: true });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const p = url.pathname;
    try {
      if (p === '/api/pedido' && request.method === 'POST') return await crearPedido(request, env);
      if (p === '/api/pedidos' && request.method === 'GET') return await listarPedidos(request, env);
      const m = p.match(/^\/api\/pedidos\/(\d+)$/);
      if (m && request.method === 'PATCH') return await actualizarPedido(request, env, +m[1]);
      if (p.startsWith('/api/')) return json({ error: 'No encontrado' }, 404);
    } catch (err) {
      return json({ error: 'Error del servidor' }, 500);
    }
    // Página de inicio: pone la dirección completa del sitio en las etiquetas de vista previa
    // (WhatsApp, Facebook, etc.), así funciona con cualquier dominio.
    if (p === '/' || p === '/index.html') {
      const res = await env.ASSETS.fetch(request);
      if (!(res.headers.get('content-type') || '').includes('text/html')) return res;
      const origin = url.origin;
      const abs = { attr: 'content' };
      const fix = (val) => val.replace(/^https?:\/\/[^/]+/, origin);
      return new HTMLRewriter()
        .on('meta[property^="og:"], meta[name^="twitter:"]', {
          element(el) { const c = el.getAttribute(abs.attr); if (c && /^https?:\/\//.test(c)) el.setAttribute(abs.attr, fix(c)); },
        })
        .transform(res);
    }
    return env.ASSETS.fetch(request);
  },
};
