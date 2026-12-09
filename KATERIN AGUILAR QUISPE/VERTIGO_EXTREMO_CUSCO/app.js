/* =========================================================================
   VÉRTIGO EXTREMO CUSCO — app.js
   Proyecto 3 · Versión 1.0
   Autora: Katerin Aguilar Quispe
   ========================================================================= */

'use strict';

/* =========================================================================
   VALORES, TIPOS Y OPERADORES
   const / let / var · number / string / boolean · + * - · === >
   ========================================================================= */
const IGV             = 0.18;                       // number
const NOMBRE_TIENDA   = "Vértigo Extremo Cusco";    // string
const TIENDA_ABIERTA = true;                        // boolean
let   contadorAgregados = 0;                        // let
var   versionApp      = "1.0";                      // var

// Operadores aritméticos (+ * -)
const precioEjemplo   = 680;
const cantidadEjemplo = 2;
const totalEjemplo    = precioEjemplo * cantidadEjemplo + IGV - 0;

// Comparación estricta (===, >)
const esCaro   = precioEjemplo > 500;   // true
const esGratis = precioEjemplo === 0;   // false

/* =========================================================================
   OBJETOS Y ARRAYS
   Catálogo como arreglo de objetos, incluyendo la ruta local de cada imagen.
   ========================================================================= */
const CATALOGO_CRUDO = [
  { id: 1, nombre: "Lentes Deportivos con Proyección GPS",
    descripcion: "Dibujan la ruta de regreso en plena neblina.",
    precio: 680, stock: 10, categoria: "TecnologiaSupervivencia",
    imagen: "imagenes/lentes.jpg" },

  { id: 2, nombre: "Mochila Solar Impermeable con Baliza SOS Satelital 45L",
    descripcion: "Envía auxilio sin señal celular.",
    precio: 490, stock: 8, categoria: "TecnologiaSupervivencia",
    imagen: "imagenes/mochila.jpg" },

  { id: 3, nombre: "Reloj Expedición Satelital con Oxímetro y Mapa 3D Offline",
    descripcion: "Mapa 3D offline y medición de oxígeno en altura.",
    precio: 450, stock: 12, categoria: "TecnologiaSupervivencia",
    imagen: "imagenes/reloj.jpg" },

  { id: 4, nombre: "Casaca Inteligente Calefactable con Termorregulación Automática",
    descripcion: "Regula el calor según la temperatura corporal.",
    precio: 380, stock: 15, categoria: "IndumentariaInteligente",
    imagen: "imagenes/casaca.jpg" },

  { id: 5, nombre: "Audífonos de Conducción Ósea con Detección de Caídas y Alerta SOS",
    descripcion: "Detectan caídas y envían alerta SOS.",
    precio: 310, stock: 20, categoria: "IndumentariaInteligente",
    imagen: "imagenes/audifonos.jpg" },

  { id: 6, nombre: "Largavistas Tácticos 10x42 Impermeables",
    descripcion: "Visión de largo alcance bajo la lluvia.",
    precio: 190, stock: 18, categoria: "TecnologiaSupervivencia",
    imagen: "imagenes/largavistas.jpg" },

  { id: 7, nombre: "Linterna Frontal Inteligente LED con Sensor Climático",
    descripcion: "Sensor climático y luz LED de alta potencia.",
    precio: 95, stock: 30, categoria: "TecnologiaSupervivencia",
    imagen: "imagenes/linterna.jpg" },

  { id: 8, nombre: "Cantimplora Térmica de Acero Inoxidable 1L",
    descripcion: "Mantiene la temperatura por 24 horas.",
    precio: 85, stock: 40, categoria: "TecnologiaSupervivencia",
    imagen: "imagenes/cantimplora.jpg" }
];

/* =========================================================================
   ENCAPSULAMIENTO Y MÉTODOS
   CLASES Y PROTOTIPOS
   POLIMORFISMO (extends) y MAP
   ========================================================================= */

class EquipoAventura {
  #id;
  #nombre;
  #precio;
  #stock;
  #categoria;

  constructor({ id, nombre, descripcion, precio, stock, categoria, imagen }) {
    this.#id          = id;
    this.#nombre      = nombre;
    this.#precio      = precio;
    this.#stock       = stock;
    this.#categoria   = categoria;
    this.descripcion  = descripcion;
    this.imagen       = imagen;
  }

  get id()        { return this.#id; }
  get nombre()    { return this.#nombre; }
  get precio()    { return this.#precio; }
  get stock()     { return this.#stock; }
  get categoria() { return this.#categoria; }

  set precio(v) {
    if (typeof v === "number" && v > 0) this.#precio = v;
  }
  set stock(v) {
    this.#stock = Math.max(0, Math.floor(v));
  }

  // Método base que será sobrescrito (polimorfismo)
  calcularPrecioFinal() {
    return this.#precio;
  }
}

//  método agregado por prototype
EquipoAventura.prototype.obtenerFicha = function () {
  return `[${this.categoria}] ${this.nombre} — S/ ${this.precio.toFixed(2)}`;
};

// clase hija 1
class IndumentariaInteligente extends EquipoAventura {
  calcularPrecioFinal() {
    // 5% de descuento si el precio base supera S/ 300
    return this.precio > 300 ? +(this.precio * 0.95).toFixed(2) : this.precio;
  }
}

//  clase hija 2
class TecnologiaSupervivencia extends EquipoAventura {
  calcularPrecioFinal() {
    // +2% de "seguro de aventura" si el precio base supera S/ 400
    return this.precio > 400 ? +(this.precio * 1.02).toFixed(2) : this.precio;
  }
}

// Fábrica que retorna la instancia correcta según la categoría
function crearEquipo(datos) {
  if (datos.categoria === "IndumentariaInteligente") {
    return new IndumentariaInteligente(datos);
  }
  return new TecnologiaSupervivencia(datos);
}

// MAP del catálogo por ID
const catalogoMap = new Map();
CATALOGO_CRUDO.forEach((d) => catalogoMap.set(d.id, crearEquipo(d)));

/* =========================================================================
   FUNCIONES
   Tradicional, flecha, creciente (acumulador) y recursiva.
   ========================================================================= */

// Función tradicional con parámetros, variable local y return
function calcularSubtotal(precio, cantidad) {
  const subtotal = precio * cantidad;
  return subtotal;
}

//  Función flecha para formatear precios
const formatearSoles = (monto) => `S/ ${Number(monto).toFixed(2)}`;

//  Función "creciente" — acumulador progresivo de unidades
function acumuladorProgresivo(items) {
  let acumulado = 0;
  const historial = [];
  for (let i = 0; i < items.length; i++) {
    acumulado += items[i].cantidad;
    historial.push(acumulado);
  }
  return historial;
}

// Función recursiva — descuento escalonado por volumen
//     1 → 0% · 2 → 2% · 3 → 4% · 4 → 6% · ≥5 → 8%
function calcularDescuentoEscalonado(cantidad) {
  if (cantidad <= 1) return 0;
  if (cantidad >= 5) return 0.08;
  return 0.02 + calcularDescuentoEscalonado(cantidad - 1);
}

/* =========================================================================
   ESTADO DEL CARRITO
   ========================================================================= */
let carrito = [];

/* =========================================================================
   ESTRUCTURAS DE CONTROL
   ========================================================================= */

// Condicionales: regalo automático según el monto total
function calcularRegalo(total) {
  if (total > 900) {
    return { nombre: "Largavistas Tácticos 10x42 Impermeables", id: 6 };
  } else if (total > 600) {
    return { nombre: "Linterna Frontal Inteligente LED con Sensor Climático", id: 7 };
  } else if (total > 300) {
    return { nombre: "Cantimplora Térmica de Acero Inoxidable 1L", id: 8 };
  } else {
    return null;
  }
}

// Switch: método de entrega
function textoMetodoEntrega(metodo) {
  switch (metodo) {
    case "tienda":   return "Recojo en tienda Cusco — sin costo";
    case "nacional": return "Envío nacional — S/ 15.00";
    case "express":  return "Envío express Cusco — S/ 25.00";
    default:         return "Método no especificado";
  }
}

/* =========================================================================
   REFERENCIAS DOM
   ========================================================================= */
const cuerpoTabla       = document.getElementById("cuerpoTabla");
const contadorProductos = document.getElementById("contadorProductos");
const inputBuscador     = document.getElementById("buscador");
const contenedorItems   = document.getElementById("itemsCarrito");
const elSubtotal        = document.getElementById("subtotal");
const elDescuento       = document.getElementById("descuento");
const elTotal           = document.getElementById("total");
const elMensajeRegalo   = document.getElementById("mensajeRegalo");
const btnVaciar         = document.getElementById("btnVaciar");
const btnCalcular       = document.getElementById("btnCalcular");
const btnArriba         = document.getElementById("btnArriba");
const formContacto      = document.getElementById("formContacto");
const btnEnviar         = document.getElementById("btnEnviar");
const panelPromo        = document.getElementById("panelPromo");
const btnPromo          = document.getElementById("btnPromo");
const toast             = document.getElementById("toast");

/* =========================================================================
   RENDERIZADO DEL CATÁLOGO
   ========================================================================= */
function renderizarCatalogo(filtro = "") {
  const texto = filtro.trim().toLowerCase();
  cuerpoTabla.innerHTML = "";
  let visibles = 0;

  for (const equipo of catalogoMap.values()) {
    const coincide =
      texto === "" ||
      equipo.nombre.toLowerCase().includes(texto) ||
      equipo.descripcion.toLowerCase().includes(texto) ||
      equipo.categoria.toLowerCase().includes(texto);

    if (!coincide) continue;

    visibles++;

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>
        <img src="${equipo.imagen}"
             alt="${equipo.nombre}"
             class="miniatura">
      </td>
      <td><strong>${equipo.nombre}</strong></td>
      <td>${equipo.descripcion}</td>
      <td>${formatearSoles(equipo.calcularPrecioFinal())}</td>
      <td>
        <input type="number" min="1" max="${equipo.stock}" value="1"
               data-cantidad="${equipo.id}" class="input-cantidad">
      </td>
      <td>
        <button type="button" class="btn-agregar" data-id="${equipo.id}">
          Agregar
        </button>
      </td>
    `;
    cuerpoTabla.appendChild(tr);
  }

  if (contadorProductos) contadorProductos.textContent = visibles;
}

/* =========================================================================
   RENDERIZADO DEL CARRITO
   ========================================================================= */
function renderizarCarrito() {
  contenedorItems.innerHTML = "";

  if (carrito.length === 0) {
    contenedorItems.innerHTML =
      `<p class="vacio">Tu carrito está vacío. ¡Equipa tu próxima aventura!</p>`;
  } else {
    for (let i = 0; i < carrito.length; i++) {
      const item       = carrito[i];
      const equipo     = catalogoMap.get(item.id);
      const precioUnit = equipo.calcularPrecioFinal();
      const subItem    = calcularSubtotal(precioUnit, item.cantidad);

      const div = document.createElement("div");
      div.className = "item-carrito";
      div.innerHTML = `
        <span>${equipo.nombre} × ${item.cantidad}</span>
        <span>${formatearSoles(subItem)}</span>
        <button type="button" class="btn-quitar" data-id="${equipo.id}"
                aria-label="Quitar ${equipo.nombre}">✕</button>
      `;
      contenedorItems.appendChild(div);
    }
  }

  actualizarTotales();
}

/* =========================================================================
   CÁLCULO DE TOTALES + REGALO EN TIEMPO REAL
   ========================================================================= */
function actualizarTotales() {
  const subtotal = carrito.reduce((acc, it) => {
    const eq = catalogoMap.get(it.id);
    return acc + eq.calcularPrecioFinal() * it.cantidad;
  }, 0);

  const totalUnidades       = carrito.reduce((acc, it) => acc + it.cantidad, 0);
  const porcentajeDescuento = calcularDescuentoEscalonado(totalUnidades);
  const descuento           = subtotal * porcentajeDescuento;
  const total               = subtotal - descuento;

  elSubtotal.textContent  = formatearSoles(subtotal);
  elDescuento.textContent = formatearSoles(descuento);
  elTotal.textContent     = formatearSoles(total);

  const regalo = calcularRegalo(total);
  if (regalo) {
    elMensajeRegalo.textContent = `🎁 ¡Regalo desbloqueado! ${regalo.nombre}`;
    elMensajeRegalo.classList.add("regalo-activo");
  } else {
    elMensajeRegalo.textContent = "Agrega más equipos para desbloquear tu regalo.";
    elMensajeRegalo.classList.remove("regalo-activo");
  }

  return { subtotal, descuento, total, regalo, totalUnidades };
}

/* =========================================================================
   ACCIONES DEL CARRITO
   ========================================================================= */
function agregarAlCarrito(id) {
  const equipo = catalogoMap.get(Number(id));
  if (!equipo) return;

  // Demostración del método del prototype (indicador 6)
  console.log("Ficha (prototype):", equipo.obtenerFicha());

  const inputCant = document.querySelector(
    `.input-cantidad[data-cantidad="${equipo.id}"]`
  );
  const cant = inputCant ? Math.max(1, Number(inputCant.value) || 1) : 1;

  const existente = carrito.find((it) => it.id === equipo.id);

  if (existente) {
    existente.cantidad += cant;
  } else {
    carrito.push({ id: equipo.id, cantidad: cant });
  }

  contadorAgregados++;
  renderizarCarrito();

  mostrarToast(`¡Equipo agregado a tu aventura! (${equipo.nombre})`);
}

function quitarDelCarrito(id) {
  carrito = carrito.filter((it) => it.id !== Number(id));
  renderizarCarrito();
}

function vaciarCarrito() {
  carrito = [];
  contadorAgregados = 0;
  renderizarCarrito();
}

/* =========================================================================
   TOAST TEMPORAL (setTimeout)
   ========================================================================= */
let toastTimeoutId = null;
function mostrarToast(mensaje) {
  toast.textContent = mensaje;
  toast.classList.add("visible");
  if (toastTimeoutId) clearTimeout(toastTimeoutId);
  toastTimeoutId = setTimeout(() => {
    toast.classList.remove("visible");
  }, 3000);
}

/* =========================================================================
   CONFIRMAR COMPRA (alert con resumen)
   ========================================================================= */
function confirmarCompra() {
  if (carrito.length === 0) {
    alert("Tu carrito está vacío. ¡Agrega equipos antes de confirmar!");
    return;
  }

  // Bucle while: verificación de stock
  let i = 0;
  while (i < carrito.length) {
    const eq = catalogoMap.get(carrito[i].id);
    if (carrito[i].cantidad > eq.stock) {
      alert(`Stock insuficiente de ${eq.nombre}. Disponible: ${eq.stock}`);
      return;
    }
    i++;
  }

  const { subtotal, descuento, total, regalo, totalUnidades } = actualizarTotales();

  let metodo;
  if (totalUnidades <= 5)       metodo = "tienda";
  else if (totalUnidades <= 10) metodo = "nacional";
  else                          metodo = "express";

  const historialAcumulado = acumuladorProgresivo(carrito);

  const resumen = [
    `🛒 CONFIRMACIÓN — ${NOMBRE_TIENDA}`,
    `----------------------------------------`,
    `Equipos: ${totalUnidades} unidades`,
    `Progresión del carrito: ${historialAcumulado.join(" → ")} unidades`,
    `Subtotal: ${formatearSoles(subtotal)}`,
    `Descuento por volumen: ${formatearSoles(descuento)}`,
    `Total a pagar: ${formatearSoles(total)}`,
    `Método de entrega: ${textoMetodoEntrega(metodo)}`,
    regalo ? `🎁 Regalo: ${regalo.nombre}` : `🎁 Sin regalo`,
    `----------------------------------------`,
    `"Solo para gente decidida. Tú pones el coraje, nosotros equipamos tu aventura."`
  ].join("\n");

  alert(resumen);
}

/* =========================================================================
     PROPAGACIÓN DE EVENTOS
   ========================================================================= */
function configurarPropagacion() {
  const contenedorPromo = document.getElementById("promociones");

  // FASE DE CAPTURA (se ejecuta ANTES del target)
  contenedorPromo.addEventListener("click", () => {
    console.log("📥 Fase CAPTURA en <section id='promociones'>");
  }, { capture: true });

  // BURBUJEO en el panel interno
  panelPromo.addEventListener("click", () => {
    console.log("📤 Fase BURBUJEO en #panelPromo");
  });

  // Botón con stopPropagation — el evento NO sube al padre
  btnPromo.addEventListener("click", (e) => {
    e.stopPropagation();
    console.log("🛑 stopPropagation() — el evento NO llega al section padre");

    const { total } = actualizarTotales();
    const regalo = calcularRegalo(total);
    alert(
      regalo
        ? `Tu regalo actual: ${regalo.nombre}\nTotal: ${formatearSoles(total)}`
        : `Aún no alcanzas el mínimo. Llevas ${formatearSoles(total)}.`
    );
  });

  // BURBUJEO en el section
  contenedorPromo.addEventListener("click", () => {
    console.log("📤 Fase BURBUJEO en <section id='promociones'>");
  });
}

/* =========================================================================
        TODOS LOS LISTENERS DE EVENTOS
   ========================================================================= */
function configurarEventos() {

  // Clic — agregar al carrito (delegación de eventos)
  cuerpoTabla.addEventListener("click", (e) => {
    const boton = e.target.closest(".btn-agregar");
    if (!boton) return;
    agregarAlCarrito(boton.dataset.id);
  });

  // Clic — quitar del carrito (delegación de eventos)
  contenedorItems.addEventListener("click", (e) => {
    const boton = e.target.closest(".btn-quitar");
    if (!boton) return;
    quitarDelCarrito(boton.dataset.id);
  });

  // Clic — vaciar carrito
  btnVaciar.addEventListener("click", vaciarCarrito);

  // Clic — calcular / confirmar
  btnCalcular.addEventListener("click", confirmarCompra);

  // Teclado — buscador en tiempo real
  inputBuscador.addEventListener("keyup", (e) => {
    renderizarCatalogo(e.target.value);
  });

  // Foco / blur — resaltar campos del formulario
  const camposForm = formContacto.querySelectorAll("input, textarea");
  camposForm.forEach((campo) => {
    campo.addEventListener("focus", () => campo.classList.add("enfocado"));
    campo.addEventListener("blur",  () => campo.classList.remove("enfocado"));
  });

  // Desplazamiento — mostrar/ocultar botón "volver arriba"
  window.addEventListener("scroll", () => {
    btnArriba.classList.toggle("visible", window.scrollY > 300);
  });

  // Clic — volver arriba (scroll suave)
  btnArriba.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  // Submit — enviar información con alert
  formContacto.addEventListener("submit", (e) => {
    e.preventDefault();
    const nombre  = document.getElementById("nombre").value.trim();
    const correo  = document.getElementById("correo").value.trim();
    const mensaje = document.getElementById("mensaje").value.trim();

    if (!nombre || !correo) {
      alert("Completa tu nombre y correo antes de enviar.");
      return;
    }

    alert(
      `¡Gracias, ${nombre}!\nHemos recibido tu información.\n` +
      `Correo: ${correo}\nMensaje: ${mensaje || "(sin mensaje)"}\n\n` +
      `Pronto un asesor de ${NOMBRE_TIENDA} te contactará.`
    );
    formContacto.reset();
  });
}

/* =========================================================================
                CARGA (DOMContentLoaded)
   Inicializa catálogo, carrito y mensaje de bienvenida.
   ========================================================================= */
document.addEventListener("DOMContentLoaded", () => {
  elSubtotal.textContent  = formatearSoles(0);
  elDescuento.textContent = formatearSoles(0);
  elTotal.textContent     = formatearSoles(0);

  renderizarCatalogo();
  renderizarCarrito();
  configurarEventos();
  configurarPropagacion();

  // Bienvenida temporal (setTimeout)
  setTimeout(() => {
    mostrarToast(`👋 Bienvenida a ${NOMBRE_TIENDA} — versión ${versionApp}`);
  }, 600);

  console.log(`✅ ${NOMBRE_TIENDA} v${versionApp} inicializado. Tienda abierta: ${TIENDA_ABIERTA}`);
});