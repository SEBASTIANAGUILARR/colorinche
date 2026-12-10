// ===== Configuración (edita aquí) =====
const CONFIG = {
  whatsapp: '573013794646',          // WhatsApp de Colorinche
  whatsappEmpresas: '573185990935',  // WhatsApp de Industria Vestimenta
  precio: 55000,
  navidad: '2026-12-24T23:59:00-05:00',
};

const PRODUCTOS = [
  { id: 'santa-cool', nombre: 'Santa Cool', img: '/img/santa-cool.webp', badge: 'Favorita',
    desc: 'Fondo negro con luces de colores y un Santa con gafas de corazón. "Santaclaus is cool".' },
  { id: 'ho-ho', nombre: 'Ho Ho Santa', img: '/img/ho-ho.webp', badge: 'Para combinar',
    desc: 'Tonos beige y café con caritas de Santa, arbolitos y copos de nieve. Ideal para la foto familiar.' },
  { id: 'merry', nombre: 'Merry Christmas', img: '/img/merry.webp', badge: 'Súper colorida',
    desc: 'Rosado, rojo y turquesa con letras navideñas y arbolito. Puro color caribeño.' },
];

const TALLAS = {
  'Niño': ['2', '4', '6', '8', '10', '12', '14', '16'],
  'Adulto': ['S', 'M', 'L', 'XL', 'XXL'],
};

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
  const url = `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;
  window.location.href = url;
}

// ===== Referido (código de influencer: ?ref=NOMBRE) =====
(function guardarReferido() {
  const p = new URLSearchParams(location.search);
  const ref = (p.get('ref') || p.get('codigo') || p.get('utm_source') || '').trim().slice(0, 40);
  if (ref) store.set('colorinche_ref', { ref, t: Date.now() });
})();
function referido() {
  const r = store.get('colorinche_ref', null);
  if (!r) return '';
  return (Date.now() - r.t < 30 * 864e5) ? r.ref : '';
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

// ===== Productos =====
function renderProductos() {
  $('#products').innerHTML = PRODUCTOS.map(p => `
    <article class="card" data-id="${p.id}">
      <div class="card-img"><img src="${p.img}" alt="Camiseta navideña ${p.nombre}" loading="lazy"><span class="badge">${p.badge}</span></div>
      <div class="card-body">
        <div class="card-title"><h3>${p.nombre}</h3><span class="p">${pesos(CONFIG.precio)}</span></div>
        <p class="card-desc">${p.desc}</p>
        ${Object.entries(TALLAS).map(([grupo, ts]) => `
          <div class="size-group"><small>${grupo}</small>
            <div class="sizes">${ts.map(t => `<button type="button" data-talla="${grupo} ${t}" aria-pressed="false">${t}</button>`).join('')}</div>
          </div>`).join('')}
        <div class="add-row">
          <div class="qty"><button type="button" data-q="-1" aria-label="Menos">−</button><span>1</span><button type="button" data-q="1" aria-label="Más">+</button></div>
          <button type="button" class="btn btn-red" data-add>Agregar</button>
        </div>
      </div>
    </article>`).join('');

  $$('.card').forEach(card => {
    let talla = null, qty = 1;
    card.addEventListener('click', e => {
      const t = e.target.closest('[data-talla]');
      if (t) {
        $$('[data-talla]', card).forEach(b => b.setAttribute('aria-pressed', 'false'));
        t.setAttribute('aria-pressed', 'true'); talla = t.dataset.talla; return;
      }
      const q = e.target.closest('[data-q]');
      if (q) { qty = Math.max(1, Math.min(50, qty + +q.dataset.q)); $('.qty span', card).textContent = qty; return; }
      if (e.target.closest('[data-add]')) {
        if (!talla) { toast('Elige una talla primero 👕'); $('.sizes', card).animate([{ transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'none' }], { duration: 250 }); return; }
        agregar(card.dataset.id, talla, qty);
        qty = 1; $('.qty span', card).textContent = 1;
      }
    });
  });
}

// ===== Carrito =====
let carrito = store.get('colorinche_carrito', []);
function guardar() { store.set('colorinche_carrito', carrito); renderCarrito(); }
function agregar(id, talla, qty) {
  const l = carrito.find(x => x.id === id && x.talla === talla);
  if (l) l.qty += qty; else carrito.push({ id, talla, qty });
  guardar();
  const btn = $('#openCart'); btn.classList.remove('bump'); void btn.offsetWidth; btn.classList.add('bump');
  toast(`Agregado: ${PRODUCTOS.find(p => p.id === id).nombre} · ${talla}`);
}
const totalUnidades = () => carrito.reduce((s, l) => s + l.qty, 0);
const totalPesos = () => totalUnidades() * CONFIG.precio;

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
    const p = PRODUCTOS.find(x => x.id === l.id);
    return `<div class="cart-line">
      <img src="${p.img}" alt="">
      <div><b>${p.nombre}</b><small>Talla ${l.talla} · ${pesos(CONFIG.precio * l.qty)}</small></div>
      <div class="qty"><button type="button" data-line="${i}" data-d="-1" aria-label="Menos">−</button><span>${l.qty}</span><button type="button" data-line="${i}" data-d="1" aria-label="Más">+</button></div>
    </div>`;
  }).join('');
}
$('#cartItems').addEventListener('click', e => {
  const b = e.target.closest('[data-line]'); if (!b) return;
  const l = carrito[+b.dataset.line]; l.qty += +b.dataset.d;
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

  const items = carrito.map(l => ({ producto: PRODUCTOS.find(p => p.id === l.id).nombre, talla: l.talla, cantidad: l.qty, precio: CONFIG.precio }));
  const pedido = { tipo: 'tienda', ...f, items, total: totalPesos(), referido: referido() };

  let numero = '';
  try {
    const r = await fetch('/api/pedido', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(pedido) });
    if (r.ok) numero = (await r.json()).numero || '';
  } catch {}

  const lineas = items.map(i => `• ${i.cantidad} x ${i.producto} – talla ${i.talla}`).join('\n');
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
let fam = 4;
$$('[data-fam]').forEach(b => b.addEventListener('click', () => {
  fam = Math.max(1, Math.min(20, fam + +b.dataset.fam));
  $('#famSize').textContent = fam; $('#famTotal').textContent = pesos(fam * CONFIG.precio);
}));

renderProductos();
renderCarrito();
