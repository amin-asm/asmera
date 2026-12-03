const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const NOM = { arabes: 'Árabes', disenador: 'Diseñador', nicho: 'Nicho', dia: 'Día a día', oficina: 'Oficina', noche: 'Noche', eventos: 'Citas y eventos', calido: 'Clima cálido', frio: 'Clima frío', todo: 'Todo clima', hombre: 'Hombre', mujer: 'Mujer', unisex: 'Unisex', marcas: 'Marcas', descubre: 'Descubre' };
const SUB = { dia: 'Para llevar a diario', oficina: 'Presencia discreta', noche: 'Aromas con intensidad', eventos: 'Para ocasiones especiales', calido: 'Ligeros y frescos', frio: 'Cálidos y profundos' };
const GEN = ['hombre', 'mujer', 'unisex'], CAT = ['arabes', 'disenador', 'nicho'], OCA = ['dia', 'oficina', 'noche', 'eventos'], CLI = ['calido', 'frio'];
const DEP = { chandal: 'Chándal', 'chandal-futbol': 'Chándal de fútbol', botines: 'Botines' };
const uni = a => [...new Set(a)].sort((x, y) => x.localeCompare(y, 'es', { numeric: true }));
const MARCAS = uni(PRODUCTOS.map(p => p.marca)), FAM = uni(PRODUCTOS.flatMap(p => p.familias));
const euro = n => n == null ? 'Precio pendiente' : new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(n);
const RANGOS = { bajo: ['Hasta 50 €', n => n <= 50], medio: ['De 50 a 100 €', n => n > 50 && n <= 100], alto: ['Más de 100 €', n => n > 100] };
// Cada filtro: título, valores de un producto, opciones
const DIM = {
  genero: ['Género', p => [p.genero], GEN],
  categoria: ['Categoría', p => [p.categoria], CAT],
  ocasion: ['Ocasión', p => p.ocasiones, OCA],
  clima: ['Clima', p => p.clima === 'todo' ? ['calido', 'frio', 'todo'] : [p.clima], [...CLI, 'todo']],
  familia: ['Familia olfativa', p => p.familias, FAM],
  marca: ['Marca', p => [p.marca], MARCAS],
  conc: ['Concentración', p => [p.conc], uni(PRODUCTOS.map(p => p.conc).filter(Boolean))],
  ml: ['Tamaño', p => [String(p.ml)], uni(PRODUCTOS.map(p => String(p.ml)))],
  precio: ['Precio', p => p.precio == null ? [] : Object.keys(RANGOS).filter(k => RANGOS[k][1](p.precio)), Object.keys(RANGOS)]
};
const nombre = (k, v) => k === 'precio' ? RANGOS[v][0] : k === 'ml' ? v + ' ml' : NOM[v] || v;
const porGenero = g => PRODUCTOS.filter(p => p.genero === g || (g !== 'unisex' && p.genero === 'unisex'));
const ver = (r, k, v) => `#/${r}?${k}=${encodeURIComponent(v)}`;

let carro = {}, timer, avisoTimer;
try {
  const c = JSON.parse(localStorage.getItem('asmera-carro') || '{}');
  for (const p of PRODUCTOS) if (Number.isInteger(c[p.id]) && c[p.id] > 0) carro[p.id] = Math.min(c[p.id], 10);
} catch { carro = {}; }
function guardar() {
  try { localStorage.setItem('asmera-carro', JSON.stringify(carro)); } catch { /* navegación privada */ }
  const n = Object.values(carro).reduce((a, b) => a + b, 0);
  $('#num').textContent = n;
  $('#carro').setAttribute('aria-label', `Carrito, ${n} productos`);
}
function aviso(t) {
  const a = $('#aviso'); a.textContent = t; a.classList.add('on');
  clearTimeout(avisoTimer); avisoTimer = setTimeout(() => a.classList.remove('on'), 2800);
}

/* Menú */
const lista = (r, k, vs, base) => `<ul>${vs.map(v => `<li><a href="${ver(r, k, v)}"><span>${esc(nombre(k, v))}${SUB[v] ? `<br><small>${SUB[v]}</small>` : ''}</span><small>${base.filter(p => DIM[k][1](p).includes(v)).length}</small></a></li>`).join('')}</ul>`;
const col = (t, c) => `<div><h3>${t}</h3>${c}</div>`;
function menu(n) {
  if (GEN.includes(n)) {
    const b = porGenero(n);
    return col('Categorías', `<ul><li><a href="#/${n}">Todo ${n}<small>${b.length}</small></a></li></ul>` + lista(n, 'categoria', CAT.filter(c => b.some(p => p.categoria === c)), b))
      + col('Marcas', lista(n, 'marca', MARCAS.filter(m => b.some(p => p.marca === m)), b))
      + col('Ocasión', lista(n, 'ocasion', OCA, b)) + col('Clima', lista(n, 'clima', CLI, b))
      + `<a class="promo" href="#/${n}">Perfumes ${n === 'unisex' ? n : 'para ' + n}</a>`;
  }
  if (n === 'marcas') return CAT.map(c => {
    const b = PRODUCTOS.filter(p => p.categoria === c);
    return col(NOM[c], lista('catalogo', 'marca', uni(b.map(p => p.marca)), b));
  }).join('') + col('Todas', '<a href="#/marcas">Ver todas las marcas</a>') + `<a class="promo" href="${ver('catalogo', 'marca', 'Orientica')}">Colección Orientica</a>`;
  return col('Ocasión', lista('catalogo', 'ocasion', OCA, PRODUCTOS)) + col('Clima', lista('catalogo', 'clima', CLI, PRODUCTOS))
    + col('Aromas', lista('catalogo', 'familia', FAM, PRODUCTOS)) + col('Precio', lista('catalogo', 'precio', Object.keys(RANGOS), PRODUCTOS))
    + '<a class="promo" href="#/catalogo">Todo el catálogo</a>';
}
const desp = n => `<li><button data-menu="${n}" aria-expanded="false" aria-controls="m-${n}">${NOM[n]}</button><div class="mega" id="m-${n}"><div class="w cols">${menu(n)}</div></div></li>`;
$('#cab').innerHTML = `<div class="top">
<button class="ic ham" aria-label="Menú" aria-expanded="false"><svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>
<a class="logo" href="#/" aria-label="ASMÉRA, inicio"><img class="e" src="img/emblema.png" alt=""><img class="n" src="img/nombre.png" alt="ASMÉRA, The Art of Fragrance"></a>
<div class="acc"><button class="ic" id="lupa" aria-label="Buscar" aria-expanded="false"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4-4"/></svg></button>
<a class="ic" id="carro" href="#/carrito"><svg viewBox="0 0 24 24"><path d="M3 4h2l2 12h11l2-8H6"/><circle cx="9" cy="20" r="1"/><circle cx="17" cy="20" r="1"/></svg><b id="num"></b></a></div></div>
<div class="bus" hidden><form><input type="search" aria-label="Buscar perfumes" placeholder="Nombre, marca o aroma"><button class="btn o">Buscar</button></form></div>
<nav aria-label="Principal"><ul class="nl"><li><a href="#/catalogo?orden=ventas">Más vendidos</a></li>${GEN.map(desp).join('')}<li><a href="#/catalogo?categoria=arabes">Árabes</a></li>${desp('marcas')}${desp('descubre')}${Object.entries(DEP).map(([k, t]) => `<li><a href="#/${k}">${t}</a></li>`).join('')}</ul></nav>`;
$('#pie').innerHTML = `<div class="w fc"><img class="pl" src="img/logo-original.jpeg" alt="ASMÉRA">
<div><h3>Contacto</h3><ul><li>${CONFIG.whatsapp ? `<a href="https://wa.me/${CONFIG.whatsapp}">WhatsApp</a>` : 'WhatsApp: próximamente'}</li><li>${CONFIG.instagram ? `<a href="https://www.instagram.com/${CONFIG.instagram}">Instagram</a>` : 'Instagram: próximamente'}</li></ul></div>
<div><h3>Información</h3><ul><li><a href="#/nosotros">Nosotros</a></li><li><a href="#/preguntas">Preguntas frecuentes</a></li><li>Maqueta: textos legales pendientes</li></ul></div></div>`;

/* Piezas */
const foto = (p, segunda) => `<div class="foto">${p.foto ? `<img src="${esc(p.foto)}" alt="${esc(p.marca + ' ' + p.nombre)}">${segunda && p.fotos?.[0] ? `<img class="hov" src="${esc(p.fotos[0])}" alt="">` : ''}` : '<svg viewBox="0 0 80 120" aria-hidden="true"><path d="M29 4h22v25H29zM33 29h14v8H33zM17 37h46l8 12v58l-7 9H16l-7-9V49z"/><path d="M20 58h40v36H20z" fill="#efe3d9"/></svg><small>Foto pendiente</small>'}</div>`;
const galeria = p => {
  const f = [p.foto, ...(p.fotos || [])].filter(Boolean);
  return f.length < 2 ? '' : `<div class="mini">${f.map((x, i) => `<button data-foto="${esc(x)}" aria-label="Ver foto ${i + 1} de ${f.length}" aria-pressed="${i === 0}"><img src="${esc(x)}" alt=""></button>`).join('')}</div>`;
};
const formato = p => [p.conc, p.ml && p.ml + ' ml'].filter(Boolean).join(', ');
const card = p => `<article class="card"><a href="#/producto/${p.id}">${foto(p, true)}<small>${esc(p.marca)}</small><h3>${esc(p.nombre)}</h3></a><strong>${euro(p.precio)}</strong><small>${esc(formato(p))}</small><small class="fam">${esc(p.familias.join(', '))}</small><button class="btn" data-add="${p.id}">Añadir al carrito</button></article>`;
const marcas = () => `<div class="mar">${MARCAS.map(m => `<a href="${ver('catalogo', 'marca', m)}">${esc(m)}</a>`).join('')}</div>`;
const faq = () => [
  ['¿Dónde hacéis envíos?', 'Vendemos en España. Los plazos y gastos de envío están por confirmar.'],
  ['¿Cómo se paga?', 'El pago será con tarjeta. En esta maqueta todavía no se puede pagar.'],
  ['¿Los perfumes son originales?', 'Sí, todos nuestros perfumes son originales.'],
  ['¿Podéis ayudarnos a elegir?', 'Sí. El catálogo se puede filtrar por aroma, ocasión y clima. La atención por WhatsApp estará disponible próximamente.']
].map(x => `<details><summary>${x[0]}</summary><p>${x[1]}</p></details>`).join('');
const SL = [
  ['Novedades en ASMÉRA', 'Descubrid las fragancias de nuestra selección.', 'Ver perfumes', '#/catalogo'],
  ['Carácter en cada nota', 'Maderas, especias y frescura.', 'Ver perfumes para hombre', '#/hombre'],
  ['La riqueza del ámbar', 'Una colección cálida y envolvente.', 'Ver Orientica', ver('catalogo', 'marca', 'Orientica')],
  ['El alma de Oriente', 'Oud, ámbar y vainilla de casas árabes.', 'Ver perfumes árabes', '#/catalogo?categoria=arabes'],
  ['Cuando cae la noche', 'Aromas intensos para vuestros planes.', 'Ver perfumes de noche', '#/catalogo?ocasion=noche']
];

/* Páginas */
function home() {
  return `<section class="hero" aria-label="Colecciones destacadas">${SL.map((s, i) => `<div class="sl ${i ? '' : 'on'}"><div class="w"><h2>${s[0]}</h2><p>${s[1]}</p><a class="btn" href="${s[3]}">${s[2]}</a></div></div>`).join('')}
<button class="fl a" aria-label="Anterior">‹</button><button class="fl s" aria-label="Siguiente">›</button><div class="pts">${SL.map((s, i) => `<button class="${i ? '' : 'on'}" aria-label="Ver colección ${i + 1}"></button>`).join('')}</div></section>
<section class="w intro"><h1>El arte de elegir vuestro aroma</h1><p>Perfumes originales para cada estilo y cada momento, con venta en España.</p><a class="btn o" href="#/catalogo">Explorar perfumes</a></section>
<section class="w sec"><h2>Compra por género</h2><div class="gen">${['mujer', 'hombre', 'unisex'].map(g => `<a href="#/${g}"><h3>${NOM[g]}</h3><span>${porGenero(g).length} fragancias</span><b>Ver selección</b></a>`).join('')}</div></section>
<section class="w sec"><div class="cab"><h2>Del catálogo</h2><a href="#/catalogo">Ver todos</a></div><div class="grid">${PRODUCTOS.slice(0, 8).map(card).join('')}</div></section>
<section class="banda"><div class="w dos"><div><h2>¿Para qué momento?</h2><div class="oc">${OCA.map(o => `<a href="${ver('catalogo', 'ocasion', o)}"><b>${NOM[o]}</b>${SUB[o]}</a>`).join('')}</div></div><div class="cl"><h2>Según el clima</h2>${CLI.map(o => `<a href="${ver('catalogo', 'clima', o)}"><b>${NOM[o]}</b>${SUB[o]}</a>`).join('')}</div></div></section>
<section class="w sec"><h2>Moda y deporte</h2><div class="dep">${Object.entries(DEP).map(([k, t]) => `<a href="#/${k}"><h3>${t}</h3><span>Próximamente</span></a>`).join('')}</div></section>
<section class="w sec"><div class="cab"><h2>Marcas</h2><a href="#/marcas">Ver todas</a></div>${marcas()}</section>
<section class="w sec"><div class="mis"><img src="img/logo-original.jpeg" alt=""><div><h2>Nuestra forma de entender el perfume</h2><p>Un aroma acompaña, emociona y deja recuerdo. Reunimos perfumes originales para que cada persona encuentre el suyo.</p><a class="btn" href="#/nosotros">Conocer ASMÉRA</a></div></div></section>
<section class="w sec"><div class="cta"><span>¿Dudas entre varios aromas? Os ayudamos a elegir.</span><button class="btn" data-wa>Escribir por WhatsApp</button></div></section>
<section class="w sec faq"><h2>Preguntas frecuentes</h2>${faq()}</section>`;
}
function catalogo(r, q) {
  const base = GEN.includes(r) ? porGenero(r) : PRODUCTOS, sel = k => (q.get(k) || '').split('|').filter(Boolean), t = (q.get('q') || '').trim(), o = q.get('orden') || '';
  const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const l = base.filter(p => Object.keys(DIM).every(k => !sel(k).length || sel(k).some(v => DIM[k][1](p).includes(v))) && norm([p.marca, p.nombre, ...p.familias].join(' ')).includes(norm(t)));
  if (o === 'nombre') l.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
  if (o === 'asc' || o === 'desc') l.sort((a, b) => a.precio == null ? (b.precio == null ? 0 : 1) : b.precio == null ? -1 : (a.precio - b.precio) * (o === 'asc' ? 1 : -1));
  const orden = [['', 'Recomendados'], ['ventas', 'Más vendidos'], ['asc', 'Precio: menor a mayor'], ['desc', 'Precio: mayor a menor'], ['nombre', 'Nombre: A a Z']];
  const filtros = Object.entries(DIM).filter(([k]) => k !== 'genero' || !GEN.includes(r)).map(([k, d]) => `<fieldset><legend>${d[0]}</legend>${d[2].map(v => `<label><input type="checkbox" data-f="${k}" value="${esc(v)}" ${sel(k).includes(v) ? 'checked' : ''}>${esc(nombre(k, v))}<span>${base.filter(p => d[1](p).includes(v)).length}</span></label>`).join('')}</fieldset>`).join('');
  const vacio = sel('precio').length && PRODUCTOS.every(p => p.precio == null) ? 'Los precios aún están pendientes. Quitad el filtro de precio para ver perfumes.' : 'No hay perfumes con esta selección. Quitad algún filtro.';
  return `<div class="w pag"><div class="cab"><h1>${t ? `Resultados para «${esc(t)}»` : o === 'ventas' ? 'Más vendidos' : NOM[r] || 'Catálogo'}</h1><label>Ordenar <select id="orden">${orden.map(x => `<option value="${x[0]}" ${x[0] === o ? 'selected' : ''}>${x[1]}</option>`).join('')}</select></label></div>
${o === 'ventas' ? '<p>Selección de ejemplo: el orden se ajustará cuando haya ventas reales.</p>' : ''}
<div class="cat"><details class="filt" ${innerWidth > 1000 ? 'open' : ''}><summary>Filtros</summary><p>${l.length} perfumes</p>${filtros}</details>
<div>${l.length ? `<div class="grid">${l.map(card).join('')}</div>` : `<p>${vacio}</p><a class="btn" href="#/catalogo">Ver todo el catálogo</a>`}</div></div></div>`;
}
function producto(id) {
  const p = PRODUCTOS.find(x => x.id === id);
  if (!p) return '<div class="w pag"><h1>Perfume no encontrado</h1><p><a class="btn" href="#/catalogo">Ver catálogo</a></p></div>';
  const datos = [['Género', NOM[p.genero]], ['Categoría', NOM[p.categoria]], ['Aromas', p.familias.join(', ')], ['Ocasión', p.ocasiones.map(x => NOM[x]).join(', ')], ['Clima', NOM[p.clima]], ['Formato', formato(p)], ...Object.entries(p.notas || {}).map(([k, v]) => [(['Salida', 'Corazón', 'Fondo'].includes(k) ? 'Notas de ' : 'Notas ') + k.toLowerCase(), v])];
  return `<div class="w prod"><div>${foto(p)}${galeria(p)}</div><div><a href="${ver('catalogo', 'marca', p.marca)}">${esc(p.marca)}</a><h1>${esc(p.nombre)}</h1><p class="precio">${euro(p.precio)}</p>${p.descripcion ? `<p>${esc(p.descripcion)}</p>` : ''}
<p><button class="btn o" data-add="${p.id}">Añadir al carrito</button> <button class="btn" data-wa="${p.id}">Consultar por WhatsApp</button></p>
<h2>Acerca del perfume</h2><dl>${datos.map(x => [x[0], x[1] || 'Por confirmar']).map(x => `<dt>${x[0]}</dt><dd>${esc(x[1])}</dd>`).join('')}</dl><p>${p.foto ? '' : 'Ficha de ejemplo. '}Ocasión y clima son orientativos.</p></div></div>
<section class="w sec"><div class="cab"><h2>Aromas parecidos</h2></div><div class="grid">${PRODUCTOS.filter(x => x !== p && x.familias.some(f => p.familias.includes(f))).slice(0, 4).map(card).join('')}</div></section>`;
}
function carrito() {
  const l = PRODUCTOS.filter(p => carro[p.id]);
  if (!l.length) return '<div class="w pag"><h1>Carrito</h1><p>Vuestro carrito está vacío.</p><a class="btn o" href="#/catalogo">Explorar perfumes</a></div>';
  const total = l.some(p => p.precio == null) ? 'pendiente' : euro(l.reduce((s, p) => s + p.precio * carro[p.id], 0));
  return `<div class="w pag"><h1>Carrito</h1>${l.map(p => `<div class="lin"><div><b>${esc(p.marca + ' ' + p.nombre)}</b><br>${euro(p.precio)}</div><span class="q"><button data-q="-1" data-id="${p.id}" aria-label="Quitar uno de ${esc(p.nombre)}">−</button>${carro[p.id]}<button data-q="1" data-id="${p.id}" aria-label="Añadir uno de ${esc(p.nombre)}">+</button></span></div>`).join('')}
<p class="precio">Subtotal: ${total}</p><button class="btn o" disabled>Pago con tarjeta: próximamente</button></div>`;
}
const depto = t => `<div class="w pag"><h1>${t}</h1><p>Estamos preparando este apartado. Los productos llegarán próximamente.</p><a class="btn o" href="#/catalogo">Ver perfumes</a></div>`;
const PAG = {
  ...Object.fromEntries(Object.entries(DEP).map(([k, t]) => [k, () => depto(t)])),
  '': home, carrito,
  marcas: () => `<div class="w pag"><div class="cab"><h1>Marcas</h1></div>${marcas()}</div>`,
  preguntas: () => `<div class="w pag faq"><h1>Preguntas frecuentes</h1>${faq()}</div>`,
  nosotros: () => '<div class="w pag"><div class="mis"><img src="img/logo-original.jpeg" alt=""><div><h1>Nosotros</h1><p>ASMÉRA es una selección de perfumes originales con venta en España.</p></div></div></div>'
};
const ruta = () => { const [a, b] = location.hash.replace(/^#\/?/, '').split('?'); return [a, new URLSearchParams(b)]; };

/* Comportamiento */
function cerrar() { $$('.mega').forEach(m => m.classList.remove('on')); $$('[data-menu]').forEach(b => b.setAttribute('aria-expanded', 'false')); }
function cerrarNav() { cerrar(); $('nav').classList.remove('on'); $('.ham').setAttribute('aria-expanded', 'false'); }
function ir(i) { $$('.sl').forEach((x, j) => x.classList.toggle('on', i === j)); $$('.pts button').forEach((x, j) => x.classList.toggle('on', i === j)); }
function mover(n) { const s = $$('.sl'); if (s.length) ir((s.findIndex(x => x.classList.contains('on')) + n + s.length) % s.length); }
function auto() {
  clearInterval(timer);
  if ($('.hero') && !matchMedia('(prefers-reduced-motion:reduce)').matches) timer = setInterval(() => { if (!$('.hero:hover') && !$('.hero :focus-visible')) mover(1); }, 6500);
}
function pintar(subir = true) {
  const [r, q] = ruta();
  $('#main').innerHTML = Object.hasOwn(PAG, r) ? PAG[r]() : ['catalogo', ...GEN].includes(r) ? catalogo(r, q) : r.startsWith('producto/') ? producto(r.slice(9))
    : '<div class="w pag"><h1>Página no encontrada</h1><p><a class="btn" href="#/">Volver al inicio</a></p></div>';
  cerrarNav(); if (subir) scrollTo(0, 0); auto();
}
// Móvil: segunda foto mientras el dedo pasa por encima. No bloquea ni el toque ni el desplazamiento.
let dedoTimer;
function dedo(e) {
  clearTimeout(dedoTimer);
  const t = e.touches[0], c = document.elementFromPoint(t.clientX, t.clientY)?.closest('.card .foto')?.closest('.card');
  $$('.card.ver2').forEach(x => { if (x !== c) x.classList.remove('ver2'); });
  if (c) c.classList.add('ver2');
}
function sueltaDedo() { clearTimeout(dedoTimer); dedoTimer = setTimeout(() => $$('.card.ver2').forEach(x => x.classList.remove('ver2')), 700); }
document.addEventListener('touchstart', dedo, { passive: true });
document.addEventListener('touchmove', dedo, { passive: true });
document.addEventListener('touchend', sueltaDedo);
document.addEventListener('touchcancel', sueltaDedo);
document.addEventListener('click', e => {
  const b = e.target.closest('button,a');
  if (!b) { if (!e.target.closest('.mega')) cerrar(); return; }
  if (b.classList.contains('saltar')) { e.preventDefault(); $('#main').focus(); }
  else if (b.dataset.menu) { const abre = b.getAttribute('aria-expanded') !== 'true'; cerrar(); b.setAttribute('aria-expanded', abre); $('#m-' + b.dataset.menu).classList.toggle('on', abre); }
  else if (b.classList.contains('ham')) b.setAttribute('aria-expanded', $('nav').classList.toggle('on'));
  else if (b.id === 'lupa') { const h = $('.bus'); h.hidden = !h.hidden; b.setAttribute('aria-expanded', !h.hidden); if (!h.hidden) $('input', h).focus(); }
  else if (b.dataset.add) { const id = b.dataset.add, lleno = carro[id] >= 10; if (!lleno) carro[id] = (carro[id] || 0) + 1; guardar(); aviso(lleno ? 'Máximo 10 unidades por perfume' : 'Añadido al carrito'); }
  else if (b.dataset.foto) { $('.prod .foto img').src = b.dataset.foto; $$('.mini button').forEach(x => x.setAttribute('aria-pressed', x === b)); }
  else if (b.dataset.q) { const id = b.dataset.id; carro[id] = Math.min(carro[id] + Number(b.dataset.q), 10); if (carro[id] < 1) delete carro[id]; guardar(); pintar(false); }
  else if ('wa' in b.dataset) {
    const p = PRODUCTOS.find(x => x.id === b.dataset.wa);
    if (CONFIG.whatsapp) open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(p ? `Hola, quiero información de ${p.marca} ${p.nombre}` : 'Hola, quiero ayuda para elegir un perfume')}`, '_blank', 'noopener');
    else aviso('WhatsApp estará disponible próximamente');
  }
  else if (b.matches('.fl')) { mover(b.matches('.s') ? 1 : -1); auto(); }
  else if (b.closest('.pts')) { ir($$('.pts button').indexOf(b)); auto(); }
  else if (b.closest('nav')) cerrarNav();
});
document.addEventListener('change', e => {
  const [r, q] = ruta(), k = e.target.dataset.f;
  if (k) { const v = $$(`[data-f="${k}"]:checked`).map(x => x.value); if (v.length) q.set(k, v.join('|')); else q.delete(k); }
  else if (e.target.id === 'orden') q.set('orden', e.target.value);
  else return;
  const abierto = $('.filt').open;
  history.replaceState(null, '', `#/${r}?${q}`); pintar(false); $('.filt').open = abierto;
});
$('.bus form').addEventListener('submit', e => {
  e.preventDefault(); location.hash = '#/catalogo?q=' + encodeURIComponent($('input', e.target).value);
  $('.bus').hidden = true; $('#lupa').setAttribute('aria-expanded', 'false');
});
addEventListener('keydown', e => { if (e.key === 'Escape') { const b = $('[data-menu][aria-expanded=true]'); cerrar(); b?.focus(); } });
addEventListener('hashchange', () => pintar());
guardar(); pintar();
