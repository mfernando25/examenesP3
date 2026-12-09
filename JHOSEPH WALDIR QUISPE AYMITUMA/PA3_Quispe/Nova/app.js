/* ==========================================================
   Nova - app.js
   Consolidado 2 · Diseño Web · JavaScript

   Organización (cada bloque se puede ampliar o reemplazar
   en el siguiente trabajo sin tocar los demás):
     1. Configuración, valores, tipos y operadores
     2. Funciones (flecha, argumentos, recursivas, crecientes)
     3. Clases, encapsulamiento, herencia y polimorfismo
     4. Prototipos (Cupon)
     5. Datos (catálogo y cupones con Map)
     6. Estado y carrito
     7. Vista (DOM), zonas de envío y mapa
     8. Eventos (teclado, scroll, foco, carga, temporizadores)
     9. Propagación (captura y burbujeo)
  10. Formulario de consulta (validación)
   ========================================================== */
"use strict";

/* ----------------------------------------------------------
   1. VALORES, TIPOS Y OPERADORES
   ---------------------------------------------------------- */
const CONFIG = {
  moneda: "S/",                 // string
  igv: 0.18,                    // number
  envioBase: 10,                // se usa si una zona no tiene costo
  envioGratisDesde: 200,
  maxCantidad: 10,
  duracionOfertaSeg: 10 * 60,
  maxRegistro: 14,              // líneas del registro de propagación
  claveStorage: "nova_carrito_v1",
  mostrarBienvenida: true,      // boolean
  proximoEnvio: null            // null: valor "vacío" explícito
};

// Operadores: aritméticos, comparación estricta, lógicos, ?? y ternario
const esNumeroValido = (n) => typeof n === "number" && !Number.isNaN(n) && n >= 0;
const etiquetaStock = (n) => (n === Infinity ? "Disponible" : n > 5 ? "En stock" : n > 0 ? `¡Quedan ${n}!` : "Agotado");
const envioPorDefecto = CONFIG.proximoEnvio ?? CONFIG.envioBase;

/* ----------------------------------------------------------
   2. FUNCIONES
   ---------------------------------------------------------- */
// Declaración clásica
function formatearPrecio(valor) {
  return `${CONFIG.moneda} ${valor.toFixed(2)}`;
}

// Función de flecha
const redondear = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

// Argumentos: valor por defecto y parámetros rest
function aplicarPorcentaje(precio, porcentaje = 0) {
  return redondear(precio * (1 - porcentaje / 100));
}
const sumar = (...numeros) => numeros.reduce((acum, n) => acum + n, 0);

// Función recursiva: suma el subtotal de una lista de líneas
function sumaRecursiva(lineas, i = 0) {
  if (i >= lineas.length) return 0;                       // caso base
  return lineas[i].subtotal + sumaRecursiva(lineas, i + 1); // caso recursivo
}

// Funciones crecientes: cada función nueva se apoya en las anteriores
const crearGeneradorId = (prefijo) => {
  let n = 0;                                  // estado privado (closure)
  return () => `${prefijo}-${String(++n).padStart(4, "0")}`;
};
const nuevoPedidoId = crearGeneradorId("PED");
const lineaTexto = (nombre, cant, subtotal) => `${nombre} × ${cant} = ${formatearPrecio(subtotal)}`;
const resumenCarrito = (lineas) => lineas.map((l) => lineaTexto(l.producto.nombre, l.cantidad, l.subtotal)).join("\n");

/* ----------------------------------------------------------
   3. CLASES, ENCAPSULAMIENTO, HERENCIA Y POLIMORFISMO
   ---------------------------------------------------------- */
class Producto {
  #precio;                                   // campo privado
  constructor({ id, nombre, categoria, precio, descripcion, icono, imagen = null, ajuste = "contain", oferta = 0 }) {
    this.id = id;
    this.nombre = nombre;
    this.categoria = categoria;
    this.descripcion = descripcion;
    this.icono = icono;                      // emoji de respaldo
    this.imagen = imagen;                    // ruta de la foto (opcional)
    this.ajuste = ajuste;                    // "contain" o "cover"
    this.oferta = oferta;                    // % de descuento
    this.precio = precio;                    // pasa por el setter
  }
  get precio() { return this.#precio; }
  set precio(valor) {
    if (!esNumeroValido(valor)) throw new TypeError(`Precio inválido para ${this.nombre}`);
    this.#precio = valor;
  }
  precioFinal() { return aplicarPorcentaje(this.#precio, this.oferta); }
  // Métodos que las subclases sobrescriben (polimorfismo)
  stock() { return 0; }
  hayStock(cantidad) { return cantidad <= this.stock(); }
  vender() { /* por defecto no hace nada */ }
  requiereEnvio() { return false; }
  detalle() { return "Producto"; }
}

class ProductoFisico extends Producto {
  #stock;
  constructor(datos, stock) { super(datos); this.#stock = stock; }
  stock() { return this.#stock; }
  vender(cantidad) { this.#stock = Math.max(0, this.#stock - cantidad); }
  requiereEnvio() { return true; }
  detalle() { return `📦 ${etiquetaStock(this.#stock)}`; }
}

class ProductoDigital extends Producto {
  stock() { return Infinity; }
  detalle() { return "⚡ Descarga inmediata"; }
}

/* ----------------------------------------------------------
   4. PROTOTIPOS (función constructora + prototype)
   ---------------------------------------------------------- */
function Cupon(codigo, tipo, valor, descripcion) {
  this.codigo = codigo;
  this.tipo = tipo;        // "porcentaje" | "fijo" | "envio"
  this.valor = valor;
  this.descripcion = descripcion;
}
Cupon.prototype.descuentoSobre = function (subtotal) {
  switch (this.tipo) {
    case "porcentaje": return redondear(subtotal * this.valor / 100);
    case "fijo":       return Math.min(this.valor, subtotal);
    default:           return 0;
  }
};
Cupon.prototype.daEnvioGratis = function () { return this.tipo === "envio"; };

/* ----------------------------------------------------------
   5. DATOS  (EXTENSIÓN: luego se puede cargar con fetch() a un JSON)
   ---------------------------------------------------------- */
const catalogo = [
  new ProductoFisico({ id: 1, nombre: "Audífonos Bluetooth", categoria: "Audio", precio: 149.9, descripcion: "Cancelación de ruido y 30 h de batería.", imagen: "imagenes/audifonos-bluetooth.webp", icono: "🎧", oferta: 15 }, 12),
  new ProductoFisico({ id: 2, nombre: "Teclado Mecánico", categoria: "Periféricos", precio: 219, descripcion: "Switches rojos, retroiluminado RGB.", imagen: "imagenes/teclado-mecanico.webp", icono: "⌨️" }, 6),
  new ProductoFisico({ id: 3, nombre: "Mouse Inalámbrico", categoria: "Periféricos", precio: 69.5, descripcion: "Ergonómico, 1600 DPI.", imagen: "imagenes/mouse-inalambrico.webp", icono: "🖱️", oferta: 10 }, 20),
  new ProductoFisico({ id: 4, nombre: "Parlante Portátil", categoria: "Audio", precio: 129, descripcion: "Resistente al agua, sonido 360°.", imagen: "imagenes/parlante-portatil.webp", icono: "🔊" }, 3),
  new ProductoFisico({ id: 5, nombre: "Monitor 24\" Full HD", categoria: "Pantallas", precio: 599, descripcion: "Panel IPS de 75 Hz.", imagen: "imagenes/monitor-24-full-hd.webp", icono: "🖥️", oferta: 5 }, 4),
  new ProductoDigital({ id: 6, nombre: "Curso de JavaScript", categoria: "Cursos", precio: 89, descripcion: "40 lecciones con proyectos reales.", imagen: "imagenes/curso-javascript.webp", ajuste: "cover", icono: "📘", oferta: 20 }),
  new ProductoDigital({ id: 7, nombre: "Plantillas Web Pro", categoria: "Cursos", precio: 49.9, descripcion: "10 plantillas HTML/CSS responsivas.", icono: "🎨" }),
  new ProductoDigital({ id: 8, nombre: "Antivirus 1 año", categoria: "Software", precio: 59, descripcion: "Protección para 3 dispositivos.", imagen: "imagenes/antivirus-1-anio.webp", icono: "🛡️", oferta: 25 })
];

// Map: clave → valor (búsqueda directa por código)
const cupones = new Map([
  ["NOVA10",      new Cupon("NOVA10", "porcentaje", 10, "10% de descuento")],
  ["BIENVENIDO",  new Cupon("BIENVENIDO", "fijo", 20, "S/ 20 de descuento")],
  ["ENVIOGRATIS", new Cupon("ENVIOGRATIS", "envio", 0, "Envío gratis")]
]);
// Zonas de envío (coinciden con las áreas del mapa)
const ZONAS = new Map([
  ["recojo", { id: "recojo", nombre: "Recojo en tienda", ubicacion: "—",                  costo: 0 }],
  ["A",      { id: "A",      nombre: "Zona A",           ubicacion: "Superior izquierda", costo: 8 }],
  ["B",      { id: "B",      nombre: "Zona B",           ubicacion: "Superior derecha",   costo: 10 }],
  ["parque", { id: "parque", nombre: "Zona Parque",      ubicacion: "Inferior izquierda", costo: 6 }],
  ["D",      { id: "D",      nombre: "Zona D",           ubicacion: "Inferior derecha",   costo: 12 }]
]);
const catalogoPorId = new Map(catalogo.map((p) => [p.id, p]));

/* ----------------------------------------------------------
   6. ESTADO Y CARRITO
   ---------------------------------------------------------- */
const estado = { categoria: "Todos", busqueda: "", orden: "nombre", cupon: null, zona: "A" };

class Carrito {
  #items = new Map();                        // id → cantidad (privado)

  agregar(producto, cantidad = 1) {
    const actual = this.#items.get(producto.id) ?? 0;
    const nueva = actual + cantidad;
    if (nueva > CONFIG.maxCantidad) return { ok: false, motivo: `Máximo ${CONFIG.maxCantidad} unidades por producto.` };
    if (!producto.hayStock(nueva)) return { ok: false, motivo: "No hay stock suficiente." };
    this.#items.set(producto.id, nueva);
    return { ok: true };
  }
  cambiar(id, delta) {
    const producto = catalogoPorId.get(id);
    const actual = this.#items.get(id) ?? 0;
    const nueva = actual + delta;
    if (nueva <= 0) { this.quitar(id); return { ok: true }; }
    return this.agregar(producto, delta);
  }
  quitar(id) { this.#items.delete(id); }
  vaciar() { this.#items.clear(); }
  get cantidadTotal() {
    let total = 0;
    for (const cant of this.#items.values()) total += cant;
    return total;
  }
  get vacio() { return this.#items.size === 0; }
  lineas() {
    const resultado = [];
    for (const [id, cantidad] of this.#items) {
      const producto = catalogoPorId.get(id);
      resultado.push({ producto, cantidad, subtotal: redondear(producto.precioFinal() * cantidad) });
    }
    return resultado;
  }
  totales(cupon = null, zona = null) {
    const lineas = this.lineas();
    const subtotal = redondear(sumaRecursiva(lineas));
    const descuento = cupon ? cupon.descuentoSobre(subtotal) : 0;
    const base = redondear(subtotal - descuento);
    const igv = redondear(base * CONFIG.igv);
    const hayFisicos = lineas.some((l) => l.producto.requiereEnvio());
    const gratis = (cupon && cupon.daEnvioGratis()) || subtotal >= CONFIG.envioGratisDesde;
    const envio = hayFisicos && !gratis ? (zona?.costo ?? envioPorDefecto) : 0;
    return { subtotal, descuento, igv, envio, total: redondear(base + igv + envio) };
  }
  // Persistencia (EXTENSIÓN: se puede cambiar por una API)
  guardar() {
    try { localStorage.setItem(CONFIG.claveStorage, JSON.stringify([...this.#items])); } catch (e) { /* sin storage */ }
  }
  restaurar() {
    try {
      const datos = JSON.parse(localStorage.getItem(CONFIG.claveStorage) ?? "[]");
      for (const [id, cant] of datos) if (catalogoPorId.has(id)) this.#items.set(id, cant);
    } catch (e) { /* datos corruptos: se ignoran */ }
  }
}
const carrito = new Carrito();

/* ----------------------------------------------------------
   7. VISTA (manipulación del DOM)
   ---------------------------------------------------------- */
const $ = (selector) => document.querySelector(selector);
const refs = {
  cabecera: $("nav"), buscador: $("#buscador"), ayuda: $("#ayuda-buscador"),
  btnCarrito: $("#btn-carrito"), contador: $("#contador-carrito"),
  filtros: $("#filtros"), orden: $("#orden"), catalogo: $("#catalogo"),
  fondo: $("#fondo"), panel: $("#panel-carrito"), lista: $("#lista-carrito"),
  cupon: $("#cupon"), msgCupon: $("#msg-cupon"), subir: $("#btn-subir"),
  avisos: $("#avisos"), progreso: $("#barra-progreso"), cuenta: $("#cuenta-regresiva"),
  registro: $("#registro-eventos"),
  zona: $("#zona"), tablaZonas: $("#tabla-zonas"), zonaInfo: $("#zona-info"), mapa: $(".mapa__zonas")
};

// Crea un nodo DOM con atributos e hijos
function el(etiqueta, atributos = {}, ...hijos) {
  const nodo = document.createElement(etiqueta);
  for (const [clave, valor] of Object.entries(atributos)) {
    if (clave === "texto") nodo.textContent = valor;
    else if (clave === "data") Object.assign(nodo.dataset, valor);
    else nodo.setAttribute(clave, valor);
  }
  nodo.append(...hijos);
  return nodo;
}

function productosVisibles() {
  const texto = estado.busqueda.trim().toLowerCase();
  const lista = catalogo.filter((p) =>
    (estado.categoria === "Todos" || p.categoria === estado.categoria) &&
    (texto === "" || `${p.nombre} ${p.descripcion}`.toLowerCase().includes(texto)));
  switch (estado.orden) {
    case "precio-asc":  return lista.sort((a, b) => a.precioFinal() - b.precioFinal());
    case "precio-desc": return lista.sort((a, b) => b.precioFinal() - a.precioFinal());
    default:            return lista.sort((a, b) => a.nombre.localeCompare(b.nombre));
  }
}

function renderFiltros() {
  const categorias = ["Todos", ...new Set(catalogo.map((p) => p.categoria))];
  refs.filtros.replaceChildren(...categorias.map((cat) =>
    el("button", { class: `chip${cat === estado.categoria ? " activo" : ""}`, data: { categoria: cat }, texto: cat })));
}

function renderCatalogo() {
  const lista = productosVisibles();
  if (lista.length === 0) {
    refs.catalogo.replaceChildren(el("p", { class: "vacio", texto: "No encontramos productos con ese criterio." }));
    return;
  }
  refs.catalogo.replaceChildren(...lista.map((p) => {
    const precio = el("div", { class: "tarjeta__precio", texto: formatearPrecio(p.precioFinal()) });
    if (p.oferta > 0) precio.append(" ", el("small", { texto: formatearPrecio(p.precio) }));
    const agotado = !p.hayStock(1);
    const boton = el("button", { class: "btn", data: { accion: "agregar", id: p.id }, texto: agotado ? "Agotado" : "Agregar al carrito" });
    if (agotado) boton.disabled = true;
    const imagen = p.imagen
      ? el("div", { class: `tarjeta__img tarjeta__img--${p.ajuste}` }, el("img", { src: p.imagen, alt: p.nombre, loading: "lazy" }))
      : el("div", { class: "tarjeta__img", texto: p.icono });
    return el("article", { class: "tarjeta", data: { id: p.id } },
      imagen,
      el("span", { class: "tarjeta__cat", texto: p.categoria }),
      el("h3", { texto: p.nombre }),
      el("p", { class: "tarjeta__desc", texto: p.descripcion }),
      el("small", { texto: p.detalle() }),
      precio, boton);
  }));
}

function renderCarrito() {
  const lineas = carrito.lineas();
  refs.contador.textContent = carrito.cantidadTotal;
  if (lineas.length === 0) {
    refs.lista.replaceChildren(el("li", { class: "carrito-vacio", texto: "Tu carrito está vacío 🛒" }));
  } else {
    refs.lista.replaceChildren(...lineas.map(({ producto, cantidad, subtotal }) =>
      el("li", { class: "item", data: { id: producto.id } },
        el("span", { class: "item__nombre", texto: `${producto.icono} ${producto.nombre}` }),
        el("strong", { texto: formatearPrecio(subtotal) }),
        el("div", { class: "item__cant" },
          el("button", { data: { accion: "menos" }, "aria-label": "Quitar una unidad", texto: "−" }),
          el("span", { texto: String(cantidad) }),
          el("button", { data: { accion: "mas" }, "aria-label": "Agregar una unidad", texto: "+" }),
          el("button", { class: "quitar", data: { accion: "quitar" }, texto: "Eliminar" })))));
  }
  const t = carrito.totales(estado.cupon, ZONAS.get(estado.zona));
  $("#t-subtotal").textContent = formatearPrecio(t.subtotal);
  $("#t-descuento").textContent = `− ${formatearPrecio(t.descuento)}`;
  $("#t-igv").textContent = formatearPrecio(t.igv);
  $("#t-envio").textContent = t.envio === 0 ? "Gratis" : formatearPrecio(t.envio);
  $("#t-total").textContent = formatearPrecio(t.total);
  carrito.guardar();
}

function mostrarAviso(texto) {
  const aviso = el("div", { class: "aviso-toast", texto });
  refs.avisos.append(aviso);
  setTimeout(() => aviso.remove(), 2600);          // temporizador (setTimeout)
}

function abrirCarrito() { refs.fondo.hidden = false; }
function cerrarCarrito() { refs.fondo.hidden = true; }

function aplicarCupon() {
  const codigo = refs.cupon.value.trim().toUpperCase();
  const cupon = cupones.get(codigo);
  if (!cupon) {
    estado.cupon = null;
    refs.msgCupon.textContent = codigo ? "Cupón no válido." : "Escribe un cupón.";
    refs.msgCupon.className = "msg error";
  } else {
    estado.cupon = cupon;
    refs.msgCupon.textContent = `Cupón aplicado: ${cupon.descripcion}.`;
    refs.msgCupon.className = "msg ok";
  }
  renderCarrito();
}

function finalizarCompra() {
  if (carrito.vacio) return mostrarAviso("Agrega productos antes de pagar.");
  const lineas = carrito.lineas();
  const total = carrito.totales(estado.cupon, ZONAS.get(estado.zona)).total;
  // do...while: genera un código hasta que no esté repetido
  const usados = new Set();
  let codigo;
  do { codigo = nuevoPedidoId(); } while (usados.has(codigo));
  usados.add(codigo);
  console.log(`Pedido ${codigo}\n${resumenCarrito(lineas)}\nTotal: ${formatearPrecio(total)}`);
  for (const { producto, cantidad } of lineas) producto.vender(cantidad);
  carrito.vaciar();
  estado.cupon = null;
  refs.cupon.value = "";
  refs.msgCupon.textContent = "";
  renderCarrito();
  renderCatalogo();
  cerrarCarrito();
  mostrarAviso(`✅ Pedido ${codigo} confirmado por ${formatearPrecio(total)}`);
}

// --- Zonas de envío: tabla, selector y mapa ---
function renderZonas() {
  refs.zona.replaceChildren(...[...ZONAS.values()].map((z) =>
    el("option", { value: z.id, texto: `${z.nombre} – ${z.costo === 0 ? "gratis" : formatearPrecio(z.costo)}` })));
  refs.tablaZonas.replaceChildren(...[...ZONAS.values()].map((z) =>
    el("tr", { data: { zona: z.id } },
      el("td", { texto: z.nombre }), el("td", { texto: z.ubicacion }),
      el("td", { texto: z.costo === 0 ? "Gratis" : formatearPrecio(z.costo) }))));
  $("#envio-gratis").textContent = formatearPrecio(CONFIG.envioGratisDesde);
  seleccionarZona(estado.zona);
}

function seleccionarZona(id) {
  const zona = ZONAS.get(id);
  if (!zona) return;
  estado.zona = id;
  refs.zona.value = id;
  refs.zonaInfo.textContent = `Zona seleccionada: ${zona.nombre} (${zona.costo === 0 ? "sin costo" : formatearPrecio(zona.costo)})`;
  refs.mapa.querySelectorAll("g").forEach((g) => g.classList.toggle("activa", g.dataset.zona === id));
  refs.tablaZonas.querySelectorAll("tr").forEach((tr) => tr.classList.toggle("fila-activa", tr.dataset.zona === id));
  renderCarrito();
}

/* ----------------------------------------------------------
   8. EVENTOS
   ---------------------------------------------------------- */
// --- Clic con delegación de eventos (aprovecha el burbujeo) ---
refs.catalogo.addEventListener("click", (e) => {
  const boton = e.target.closest("[data-accion='agregar']");
  if (!boton) return;
  const producto = catalogoPorId.get(Number(boton.dataset.id));
  const r = carrito.agregar(producto);
  if (!r.ok) return mostrarAviso(`⚠️ ${r.motivo}`);
  renderCarrito();
  refs.btnCarrito.classList.remove("rebote");
  void refs.btnCarrito.offsetWidth;                // reinicia la animación
  refs.btnCarrito.classList.add("rebote");
  mostrarAviso(`${producto.icono} ${producto.nombre} agregado`);
});

refs.filtros.addEventListener("click", (e) => {
  const chip = e.target.closest(".chip");
  if (!chip) return;
  estado.categoria = chip.dataset.categoria;
  renderFiltros();
  renderCatalogo();
});

refs.orden.addEventListener("change", () => { estado.orden = refs.orden.value; renderCatalogo(); });

refs.lista.addEventListener("click", (e) => {
  const boton = e.target.closest("button[data-accion]");
  if (!boton) return;
  const id = Number(boton.closest(".item").dataset.id);
  let r = { ok: true };
  switch (boton.dataset.accion) {
    case "mas":    r = carrito.cambiar(id, 1); break;
    case "menos":  carrito.cambiar(id, -1); break;
    case "quitar": carrito.quitar(id); break;
  }
  if (!r.ok) mostrarAviso(`⚠️ ${r.motivo}`);
  renderCarrito();
});

refs.btnCarrito.addEventListener("click", abrirCarrito);
$("#cerrar-carrito").addEventListener("click", cerrarCarrito);
$("#aplicar-cupon").addEventListener("click", aplicarCupon);
$("#pagar").addEventListener("click", finalizarCompra);
$("#vaciar").addEventListener("click", () => { carrito.vaciar(); renderCarrito(); });
refs.btnCarrito.addEventListener("animationend", () => refs.btnCarrito.classList.remove("rebote"));
refs.subir.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

// --- Mapa de zonas: clic y teclado (Enter/Espacio) ---
refs.mapa.addEventListener("click", (e) => {
  const g = e.target.closest("g[data-zona]");
  if (g) { seleccionarZona(g.dataset.zona); mostrarAviso(`📍 ${ZONAS.get(g.dataset.zona).nombre} seleccionada`); }
});
refs.mapa.addEventListener("keydown", (e) => {
  const g = e.target.closest("g[data-zona]");
  if (g && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); seleccionarZona(g.dataset.zona); }
});
refs.zona.addEventListener("change", () => seleccionarZona(refs.zona.value));

// --- Teclado ---
refs.buscador.addEventListener("keydown", (e) => {
  if (e.key === "Enter") { estado.busqueda = refs.buscador.value; renderCatalogo(); }
  if (e.key === "Escape") { refs.buscador.value = ""; estado.busqueda = ""; renderCatalogo(); }
});
refs.buscador.addEventListener("input", () => {
  refs.ayuda.textContent = refs.buscador.value ? "Enter para buscar · Esc para limpiar" : "Escribe y presiona Enter";
});
refs.cupon.addEventListener("keydown", (e) => { if (e.key === "Enter") aplicarCupon(); });
document.addEventListener("keydown", (e) => {
  const escribiendo = ["INPUT", "SELECT", "TEXTAREA"].includes(e.target.tagName);
  if (e.key === "/" && !escribiendo) { e.preventDefault(); refs.buscador.focus(); }
  if (e.key === "Escape" && !refs.fondo.hidden) cerrarCarrito();
});

// --- Foco ---
refs.buscador.addEventListener("focus", () => refs.buscador.classList.add("enfocado"));
refs.buscador.addEventListener("blur", () => refs.buscador.classList.remove("enfocado"));

// --- Desplazamiento (scroll) ---
window.addEventListener("scroll", () => {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const avance = max > 0 ? (window.scrollY / max) * 100 : 0;
  refs.progreso.style.width = `${avance}%`;
  refs.cabecera.classList.toggle("con-sombra", window.scrollY > 10);
  refs.subir.hidden = window.scrollY < 300;
}, { passive: true });

// --- Temporizador (setInterval) ---
function iniciarCuentaRegresiva(segundos) {
  const pintar = () => {
    const m = String(Math.floor(segundos / 60)).padStart(2, "0");
    const s = String(segundos % 60).padStart(2, "0");
    refs.cuenta.textContent = `${m}:${s}`;
  };
  pintar();
  const id = setInterval(() => {
    segundos--;
    pintar();
    if (segundos <= 0) {
      clearInterval(id);
      refs.cuenta.textContent = "¡finalizó!";
    }
  }, 1000);
}

// --- Carga (load) ---
window.addEventListener("load", () => {
  renderFiltros();
  renderCatalogo();
  renderZonas();
  iniciarFormulario();
  carrito.restaurar();
  renderCarrito();
  iniciarCuentaRegresiva(CONFIG.duracionOfertaSeg);
  if (CONFIG.mostrarBienvenida) setTimeout(() => mostrarAviso("👋 ¡Bienvenido a Nova!"), 800);
});

/* ----------------------------------------------------------
   9. PROPAGACIÓN DE EVENTOS (captura y burbujeo)
   Un clic dentro del catálogo recorre: document (captura) →
   #catalogo (captura) → objetivo → #catalogo (burbujeo) →
   document (burbujeo). El registro visible lo demuestra.
   ---------------------------------------------------------- */
let numeroClic = 0;
function registrar(fase, nodo, e) {
  if (!refs.catalogo.contains(e.target)) return;      // solo clics del catálogo
  const nombre = nodo === document ? "document" : `#${nodo.id}`;
  if (fase === "captura" && nodo === document) numeroClic++;
  const linea = el("li", { class: fase === "captura" ? "cap" : "bur" });
  linea.textContent = `Clic ${numeroClic} · ${fase} en ${nombre} (objetivo: <${e.target.tagName.toLowerCase()}>)`;
  refs.registro.append(linea);
  while (refs.registro.children.length > CONFIG.maxRegistro) refs.registro.firstElementChild.remove();
  refs.registro.scrollTop = refs.registro.scrollHeight;
}
for (const nodo of [document, refs.catalogo]) {
  nodo.addEventListener("click", (e) => registrar("captura", nodo, e), true);   // fase de captura
  nodo.addEventListener("click", (e) => registrar("burbujeo", nodo, e), false); // fase de burbujeo
}
// Detiene la propagación: clic dentro del panel no llega al fondo (que cierra el carrito)
refs.panel.addEventListener("click", (e) => e.stopPropagation());
refs.fondo.addEventListener("click", cerrarCarrito);

/* ----------------------------------------------------------
  10. FORMULARIO DE CONSULTA (validación con eventos)
   ---------------------------------------------------------- */
const reglas = {
  nombre:    (v) => (v.trim().length >= 3 ? "" : "Escribe al menos 3 caracteres."),
  correo:    (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? "" : "Escribe un correo válido."),
  categoria: (v) => (v !== "" ? "" : "Selecciona una categoría.")
};

function validarCampo(nombre) {
  const campo = $(`#${nombre}`);
  const mensaje = reglas[nombre](campo.value);
  $(`#error-${nombre}`).textContent = mensaje;
  campo.classList.toggle("invalido", mensaje !== "");
  return mensaje === "";
}

function iniciarFormulario() {
  const categorias = [...new Set(catalogo.map((p) => p.categoria))];
  $("#categoria").replaceChildren(
    el("option", { value: "", texto: "Seleccionar categoría" }),
    ...categorias.map((c) => el("option", { value: c, texto: c })));

  for (const nombre of Object.keys(reglas)) {
    const campo = $(`#${nombre}`);
    campo.addEventListener("blur", () => validarCampo(nombre));            // foco perdido
    campo.addEventListener("focus", () => campo.classList.remove("invalido")); // foco recibido
  }
  $("#mensaje").addEventListener("keyup", (e) => {                         // teclado
    $("#contador-mensaje").textContent = `${e.target.value.length} / ${e.target.maxLength}`;
  });
  $("#btnConsulta").addEventListener("click", () => {
    const resultado = $("#resultado");
    const validos = Object.keys(reglas).map(validarCampo);                 // valida todos
    if (validos.includes(false)) {
      resultado.textContent = "Faltan datos para preparar la consulta.";
      return;
    }
    const modalidad = document.querySelector("input[name='modalidad']:checked")?.value ?? "sin definir";
    const intereses = [...document.querySelectorAll("input[name='intereses']:checked")].map((c) => c.value);
    resultado.textContent = `Consulta preparada para ${$("#nombre").value.trim()}. ` +
      `Categoría: ${$("#categoria").value}. Modalidad: ${modalidad}. ` +
      `Intereses: ${intereses.length ? intereses.join(", ") : "ninguno"}.`;
    mostrarAviso("Vista previa: no se ha enviado información.");
  });
}

// Punto de extensión para el siguiente trabajo
window.Nova = { CONFIG, catalogo, cupones, ZONAS, carrito, estado, renderCatalogo, renderCarrito };
