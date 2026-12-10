// ===== Configuración (edita aquí) =====
const CONFIG = {
  whatsapp: '573013794646',          // WhatsApp de Colorinche
  whatsappEmpresas: '573185990935',  // WhatsApp de Industria Vestimenta
  precioAdulto: 55000,
  precioNino: 50000,
  navidad: '2026-12-24T23:59:00-05:00',
};

// Nueva colección: todas las tallas disponibles
const TALLAS = {
  'Niño': ['2', '4', '6', '8', '10', '12', '14', '16'],
  'Adulto': ['S', 'M', 'L', 'XL', 'XXL'],
};

const PRODUCTOS = [
  { id: 'santa-cool', nombre: 'Santa Cool', img: '/img/santa-cool-familia.webp', img2: '/img/santa-cool.webp', badge: 'Favorita',
    desc: 'Fondo negro con luces de colores y Santa con gafas de corazón. "Santa Claus is cool".' },
  { id: 'dulce-navidad', nombre: 'Dulce Navidad', img: '/img/dulce-navidad-familia.webp', badge: 'Súper colorida',
    desc: 'Rosado, rojo y turquesa con arbolito, lazos y letras navideñas. Puro color caribeño.' },
  { id: 'ho-ho-ho', nombre: 'Ho Ho Ho', img: '/img/ho-ho.webp', badge: 'Para combinar',
    desc: 'Tonos beige y café con caritas de Santa, arbolitos y copos de nieve. Ideal para la foto familiar.' },
];

// Especial de Navidad: unidades limitadas por talla [talla, unidades] (actualiza el stock aquí; 0 = agotada)
const ESPECIALES = [
  { id: 'arbolito', nombre: 'Arbolito', img: '/img/arbolito.webp', precio: 30000,
    stock: [['2/3/4', 4], ['4/5/6', 1], ['12', 1], ['L', 2]] },
  { id: 'santa-azul', nombre: 'Santa Azul', img: '/img/santa-azul.webp', precio: 30000,
    stock: [['2/4', 2], ['4/6', 2], ['S', 1], ['M', 2]] },
  { id: 'aura', nombre: 'Aura de Navidad', img: '/img/aura.webp', precio: 30000,
    stock: [['4/6', 1], ['M', 1], ['XXL', 1]] },
];

// ===== Utilidades =====
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const pesos = n => '$' + n.toLocaleString('es-CO');
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 2200);
}
function abrirWhatsApp(numero, texto) {
  window.location.href = `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;
}
const buscar = id => PRODUCTOS.find(p => p.id === id) || ESPECIALES.find(p => p.id === id);

// ===== Referido (código de influencer: ?ref=NOMBRE) =====
(function guardarReferido() {
  const p = new URLSearchParams(location.search);
  const ref = (p.get('ref') || p.get('codigo') || p.get('utm_source') || '').trim().slice(0, 40);
  if (ref) store.set('colorinche_ref', { ref, t: Date.now() });
})();
function referido() {
  const r = store.get('colorinche_ref', null);
  return r && Date.now() - r.t < 30 * 864e5 ? r.ref : '';
}

// ===== Cuenta regresiva =====
(function cuentaRegresiva() {
  const dias = Math.ceil((new Date(CONFIG.navidad) - new Date()) / 864e5);
  const el = $('#countdown');
  if (dias > 1) el.textContent = `🎄 Faltan ${dias} días para Navidad`;
  else if (dias === 1) el.textContent = '🎄 ¡Mañana es Nochebuena!';
  else el.textContent = '🎄 Feliz Navidad';
  $('#year').textContent = new Date().getFullYear();
})();

// ===== Tarjetas de producto =====
function tarjetaNueva(p) {
  return `
    <article class="card" data-id="${p.id}">
      <div class="card-img${p.img2 ? ' has-alt' : ''}">
        <img src="${p.img}" alt="Familia con camisetas navideñas ${p.nombre}" loading="lazy">
        ${p.img2 ? `<img class="alt" src="${p.img2}" alt="Camiseta ${p.nombre}" loading="lazy">` : ''}
        <span class="badge">${p.badge}</span>
      </div>
      <div class="card-body">
        <div class="card-title"><h3>${p.nombre}</h3></div>
        <p class="prices"><span>Adulto <b>${pesos(CONFIG.precioAdulto)}</b></span><span>Niño <b>${pesos(CONFIG.precioNino)}</b></span></p>
        <p class="card-desc">${p.desc}</p>
        ${Object.entries(TALLAS).map(([grupo, ts]) => `
          <div class="size-group"><small>${grupo}</small>
            <div class="sizes">${ts.map(t => `<button type="button" data-talla="${grupo} ${t}" data-precio="${grupo === 'Niño' ? CONFIG.precioNino : CONFIG.precioAdulto}" data-max="50" aria-pressed="false">${t}</button>`).join('')}</div>
          </div>`).join('')}
        ${filaAgregar()}
      </div>
    </article>`;
}
function tarjetaEspecial(p) {
  const total = p.stock.reduce((a, [, n]) => a + n, 0);
  return `
    <article class="card especial" data-id="${p.id}">
      <div class="card-img"><img src="${p.img}" alt="Camisetas navideñas ${p.nombre}" loading="lazy"><span class="badge badge-red">Quedan ${total}</span></div>
      <div class="card-body">
        <div class="card-title"><h3>${p.nombre}</h3><span class="p">${pesos(p.precio)}</span></div>
        <div class="size-group"><small>Tallas disponibles</small>
          <div class="sizes">${p.stock.map(([t, n]) => `<button type="button" data-talla="${t}" data-precio="${p.precio}" data-max="${n}" aria-pressed="false" ${n ? '' : 'disabled'}>${t}<i>${n} und.</i></button>`).join('')}</div>
        </div>
        ${filaAgregar()}
      </div>
    </article>`;
}
function filaAgregar() {
  return `<div class="add-row">
    <div class="qty"><button type="button" data-q="-1" aria-label="Menos">−</button><span>1</span><button type="button" data-q="1" aria-label="Más">+</button></div>
    <button type="button" class="btn btn-red" data-add>Agregar</button>
  </div>`;
}

function renderProductos() {
  $('#products').innerHTML = PRODUCTOS.map(tarjetaNueva).join('');
  $('#especiales').innerHTML = ESPECIALES.map(tarjetaEspecial).join('');

  $$('.card').forEach(card => {
    let sel = null, qty = 1;
    const setQty = n => { qty = n; $('.qty span', card).textContent = n; };
    card.addEventListener('click', e => {
      const t = e.target.closest('[data-talla]');
      if (t) {
        $$('[data-talla]', card).forEach(b => b.setAttribute('aria-pressed', 'false'));
        t.setAttribute('aria-pressed', 'true');
        sel = { talla: t.dataset.talla, precio: +t.dataset.precio, max: +t.dataset.max };
        if (qty > sel.max) setQty(sel.max);
        return;
      }
      const q = e.target.closest('[data-q]');
      if (q) {
        const max = sel ? sel.max : 50;
        const n = Math.max(1, Math.min(max, qty + +q.dataset.q));
        if (n === qty && +q.dataset.q > 0 && sel) toast(`Solo quedan ${max} en talla ${sel.talla}`);
        setQty(n); return;
      }
      if (e.target.closest('[data-add]')) {
        if (!sel) { toast('Elige una talla primero 👕'); $('.sizes', card).animate([{ transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'none' }], { duration: 250 }); return; }
        if (agregar(card.dataset.id, sel, qty)) setQty(1);
      }
    });
  });
}

// ===== Carrito =====
let carrito = store.get('colorinche_carrito2', []);
// Quita del carrito productos que ya no existan (por si cambia el catálogo)
carrito = carrito.filter(l => buscar(l.id));
function guardar() { store.set('colorinche_carrito2', carrito); renderCarrito(); }
function agregar(id, sel, qty) {
  const l = carrito.find(x => x.id === id && x.talla === sel.talla);
  const ya = l ? l.qty : 0;
  if (ya + qty > sel.max) { toast(`Solo quedan ${sel.max} en talla ${sel.talla}`); return false; }
  if (l) l.qty += qty; else carrito.push({ id, talla: sel.talla, precio: sel.precio, max: sel.max, qty });
  guardar();
  const btn = $('#openCart'); btn.classList.remove('bump'); void btn.offsetWidth; btn.classList.add('bump');
  toast(`Agregado: ${buscar(id).nombre} · ${sel.talla}`);
  return true;
}
const totalUnidades = () => carrito.reduce((s, l) => s + l.qty, 0);
const totalPesos = () => carrito.reduce((s, l) => s + l.qty * l.precio, 0);

function renderCarrito() {
  $('#cartCount').textContent = totalUnidades();
  $('#cartTotal').textContent = pesos(totalPesos());
  const cont = $('#cartItems');
  if (!carrito.length) {
    cont.innerHTML = '<p class="cart-empty">Tu pedido está vacío.<br>Elige un diseño y una talla para empezar 🎄</p>';
    $('#orderForm').hidden = true; return;
  }
  $('#orderForm').hidden = false;
  cont.innerHTML = carrito.map((l, i) => {
    const p = buscar(l.id);
    return `<div class="cart-line">
      <img src="${p.img2 || p.img}" alt="">
      <div><b>${p.nombre}</b><small>Talla ${l.talla} · ${pesos(l.precio * l.qty)}</small></div>
      <div class="qty"><button type="button" data-line="${i}" data-d="-1" aria-label="Menos">−</button><span>${l.qty}</span><button type="button" data-line="${i}" data-d="1" aria-label="Más">+</button></div>
    </div>`;
  }).join('');
}
$('#cartItems').addEventListener('click', e => {
  const b = e.target.closest('[data-line]'); if (!b) return;
  const l = carrito[+b.dataset.line];
  const n = l.qty + +b.dataset.d;
  if (n > (l.max || 50)) { toast(`Solo quedan ${l.max} en talla ${l.talla}`); return; }
  l.qty = n;
  if (l.qty <= 0) carrito.splice(+b.dataset.line, 1);
  guardar();
});

function abrirCarrito() { $('#drawer').classList.add('open'); $('#drawer').setAttribute('aria-hidden', 'false'); $('#overlay').hidden = false; }
function cerrarCarrito() { $('#drawer').classList.remove('open'); $('#drawer').setAttribute('aria-hidden', 'true'); $('#overlay').hidden = true; }
$('#openCart').addEventListener('click', abrirCarrito);
$('#closeCart').addEventListener('click', cerrarCarrito);
$('#overlay').addEventListener('click', cerrarCarrito);
document.addEventListener('keydown', e => { if (e.key === 'Escape') cerrarCarrito(); });

$('#entrega').addEventListener('change', e => {
  const domicilio = e.target.value === 'Envío a domicilio';
  $('#shipFields').hidden = !domicilio;
  $$('#shipFields input').forEach(i => i.required = domicilio);
});
$$('#shipFields input').forEach(i => i.required = true);

// ===== Enviar pedido =====
$('#orderForm').addEventListener('submit', async e => {
  e.preventDefault();
  if (!carrito.length) return;
  const f = Object.fromEntries(new FormData(e.target));
  const btn = $('#sendOrder'); btn.disabled = true; btn.textContent = 'Enviando…';

  const items = carrito.map(l => ({ producto: buscar(l.id).nombre, talla: l.talla, cantidad: l.qty, precio: l.precio }));
  const pedido = { tipo: 'tienda', ...f, items, total: totalPesos(), referido: referido() };

  let numero = '';
  try {
    const r = await fetch('/api/pedido', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(pedido) });
    if (r.ok) numero = (await r.json()).numero || '';
  } catch {}

  const lineas = items.map(i => `• ${i.cantidad} x ${i.producto} – talla ${i.talla} (${pesos(i.precio * i.cantidad)})`).join('\n');
  const texto =
`¡Hola Colorinche! 🎄 Quiero hacer este pedido${numero ? ` (#${numero})` : ''}:

${lineas}

Total camisetas: ${pesos(pedido.total)} (${totalUnidades()} und.)
Nombre: ${f.nombre}
Celular: ${f.telefono}
Entrega: ${f.entrega}${f.entrega === 'Envío a domicilio' ? `\nCiudad: ${f.ciudad}\nDirección: ${f.direccion}` : ''}${f.notas ? `\nNotas: ${f.notas}` : ''}${pedido.referido ? `\nCódigo: ${pedido.referido}` : ''}

¿Me confirman el total con envío y cómo pago? 🙌`;

  carrito = []; guardar(); e.target.reset(); cerrarCarrito();
  btn.disabled = false; btn.textContent = 'Enviar pedido por WhatsApp';
  abrirWhatsApp(CONFIG.whatsapp, texto);
});

// ===== Formulario empresas =====
$('#b2bForm').addEventListener('submit', async e => {
  e.preventDefault();
  const f = Object.fromEntries(new FormData(e.target));
  const btn = $('button[type=submit]', e.target); btn.disabled = true;
  let numero = '';
  try {
    const r = await fetch('/api/pedido', { method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ tipo: 'empresa', ...f, items: [], total: 0, referido: referido() }) });
    if (r.ok) numero = (await r.json()).numero || '';
  } catch {}
  const texto =
`¡Hola! Quiero una cotización${numero ? ` (#${numero})` : ''} 🧵

Necesito: ${f.interes}
Empresa: ${f.empresa}
Nombre: ${f.nombre}
Teléfono: ${f.telefono}
Ciudad: ${f.ciudad}${f.cantidad ? `\nCantidad aprox.: ${f.cantidad}` : ''}${f.notas ? `\nDetalles: ${f.notas}` : ''}`;
  btn.disabled = false; e.target.reset();
  const num = f.interes.startsWith('Camisetas') ? CONFIG.whatsapp : CONFIG.whatsappEmpresas;
  abrirWhatsApp(num, texto);
});

// ===== Botones WhatsApp genéricos =====
document.addEventListener('click', e => {
  const a = e.target.closest('[data-wa]'); if (!a) return;
  e.preventDefault();
  const msgs = {
    hola: '¡Hola Colorinche! 🎄 Quiero información sobre las camisetas navideñas.',
    catalogo: '¡Hola Colorinche! 🎄 ¿Me envían el catálogo completo de camisetas navideñas?',
  };
  abrirWhatsApp(CONFIG.whatsapp, msgs[a.dataset.wa] || msgs.hola);
});

// ===== Calculadora familiar =====
const fam = { a: 2, n: 2 };
function renderFam() {
  $('#famA').textContent = fam.a; $('#famN').textContent = fam.n;
  $('#famTotal').textContent = pesos(fam.a * CONFIG.precioAdulto + fam.n * CONFIG.precioNino);
}
$$('[data-fam]').forEach(b => b.addEventListener('click', () => {
  const k = b.dataset.fam; fam[k] = Math.max(0, Math.min(20, fam[k] + +b.dataset.d)); renderFam();
}));

renderProductos();
renderCarrito();
renderFam();
