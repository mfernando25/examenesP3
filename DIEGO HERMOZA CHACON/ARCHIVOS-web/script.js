'use strict';

/*
  Chaski Market · tienda con carrito de compras
  Trabajo práctico grupal, Consolidado 2 (JavaScript)

  Integrantes: (completar con los nombres del grupo)

  Cómo nos repartimos el trabajo (ajústenlo a como lo hayan hecho de verdad):
    - Maquetado y estilos (HTML/CSS) ............ (integrante 1)
    - Clases, herencia y lógica del carrito ..... (integrante 2)
    - Eventos, DOM y validación del formulario .. (integrante 3)
    - Pruebas, datos del catálogo y revisión .... (integrante 4)

  Sin librerías: todo es JavaScript del navegador.
  El archivo está ordenado por secciones; cada una indica qué tema del curso trabaja.
*/


/* ============================================================
   1. Valores, tipos y operadores
   ============================================================ */

const NOMBRE_TIENDA = 'Chaski Market';   // string
const IGV = 0.18;                        // number (el precio ya lo incluye)
const ENVIO_GRATIS_DESDE = 150;          // number, en soles
const MAX_POR_LINEA = 10;                // tope general por producto

const CLAVES = {
  carrito: 'chaski:carrito',
  favoritos: 'chaski:favoritos',
  pedidos: 'chaski:pedidos',
  busquedas: 'chaski:busquedas',
};

// boolean + fecha límite; la usa el cupón RELAMPAGO y el reloj de la portada
const ofertaRelampago = { activa: true, fin: null };

// null a propósito: "todavía no hay nada". Un undefined sería "nadie lo ha definido".
let temporizadorPago = null;
let ultimoFoco;   // queda undefined hasta que se abre un panel

// Ejemplo rápido de operadores que usamos más abajo:
//   **  -> 10 ** decimales (redondeo)         %   -> parpadeo de estrellas, filas pares
//   ??  -> valores por defecto sin pisar el 0 ?.  -> cupon?.envioGratis
//   ||= -> acumuladores en los Map            === -> siempre comparamos sin conversión


/* ============================================================
   2. Funciones: utilidades
      (declaradas, de flecha, con argumentos, recursivas)
   ============================================================ */

const $ = (selector, raiz = document) => raiz.querySelector(selector);
const $$ = (selector, raiz = document) => [...raiz.querySelectorAll(selector)];

// 10 ** dec en vez de Math.pow; el EPSILON evita que 1.005 se redondee a 1.00
const redondear = (numero, dec = 2) => {
  const factor = 10 ** dec;
  return Math.round((numero + Number.EPSILON) * factor) / factor;
};

// Función con parámetro por defecto y objeto de opciones desestructurado
function formatearSoles(monto, { simbolo = 'S/', decimales = 2 } = {}) {
  const [entera, fraccion] = Math.abs(monto).toFixed(decimales).split('.');
  const conMiles = entera.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const signo = monto < 0 ? '−' : '';
  return `${signo}${simbolo} ${conMiles}${fraccion ? '.' + fraccion : ''}`;
}

// Parámetros rest: sumar(1, 2, 3) -> 6
function sumar(...numeros) {
  return numeros.reduce((acumulado, n) => acumulado + n, 0);
}

// Acá usamos `arguments` a propósito (función clásica, no flecha, porque las
// flechas no tienen su propio `arguments`). Devuelve un filtro que exige todas las condiciones.
function todosCumplen() {
  const condiciones = Array.from(arguments);
  return function (item) {
    return condiciones.every(condicion => condicion(item));
  };
}

const normalizar = texto =>
  String(texto ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

const escaparHTML = texto =>
  String(texto).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Closure: `contador` vive dentro de la función y nadie más lo toca
const nuevoId = (() => {
  let contador = 0;
  return (prefijo = 'id') => `${prefijo}-${++contador}`;
})();

// Debounce: espera a que el usuario deje de escribir antes de ejecutar
function esperar(ms, funcion) {
  let reloj;
  return (...args) => {
    clearTimeout(reloj);
    reloj = setTimeout(() => funcion(...args), ms);
  };
}

/*
  "Funciones crecientes": estas tres las fuimos armando una sobre otra.
  Primero salió rellenarIzquierda (para los ceros de la fecha), después
  fechaCompacta la reutilizó y al final codigoPedido juntó todo. Mejor eso
  que una sola función enorme que haga todo.
*/
function rellenarIzquierda(valor, largo, relleno = '0') {
  return String(valor).padStart(largo, relleno);
}

function fechaCompacta(fecha = new Date()) {
  const mes = rellenarIzquierda(fecha.getMonth() + 1, 2);
  const dia = rellenarIzquierda(fecha.getDate(), 2);
  return `${fecha.getFullYear()}${mes}${dia}`;
}

// do...while: se genera al menos una vez y se repite solo si el código ya existía
function codigoPedido(existentes) {
  let codigo;
  do {
    const azar = Math.floor(Math.random() * 9000) + 1000;
    codigo = `CHK-${fechaCompacta()}-${azar}`;
  } while (existentes.has(codigo));
  return codigo;
}

// Camina por la cadena de prototipos con un while y devuelve algo como
// "ProductoEnOferta › Producto"
function cadenaDeClases(objeto) {
  const nombres = [];
  let proto = Object.getPrototypeOf(objeto);
  while (proto && proto !== Object.prototype) {
    nombres.push(proto.constructor.name);
    proto = Object.getPrototypeOf(proto);
  }
  return nombres.join(' › ');
}

// Persistencia: si el navegador bloquea localStorage (modo privado, por ejemplo) seguimos sin guardar
const almacen = {
  leer(clave, porDefecto) {
    try {
      const crudo = localStorage.getItem(clave);
      return crudo === null ? porDefecto : JSON.parse(crudo);
    } catch (error) {
      return porDefecto;
    }
  },
  guardar(clave, valor) {
    try {
      localStorage.setItem(clave, JSON.stringify(valor));
    } catch (error) {
      /* sin espacio o sin permiso: no pasa nada, la tienda sigue funcionando */
    }
  },
};

// Crea nodos del DOM sin escribir HTML a mano:  h('button', { class: 'x', onclick: fn }, 'Texto')
function h(etiqueta, atributos = {}, ...hijos) {
  const nodo = document.createElement(etiqueta);
  for (const [clave, valor] of Object.entries(atributos)) {
    if (valor === false || valor == null) continue;
    if (clave === 'dataset') Object.assign(nodo.dataset, valor);
    else if (clave.startsWith('on')) nodo.addEventListener(clave.slice(2), valor);
    else nodo.setAttribute(clave, valor === true ? '' : valor);
  }
  nodo.append(...hijos.flat().filter(hijo => hijo != null && hijo !== false));
  return nodo;
}

const icono = nombre => `<svg class="ico" aria-hidden="true"><use href="#i-${nombre}"/></svg>`;


/* ============================================================
   3. Ilustraciones (SVG generado con bucles, sin imágenes externas)
   ============================================================ */

const MOTIVOS = {
  rombos(a, b) {
    let s = '';
    for (let fila = 0; fila < 7; fila++) {
      for (let col = 0; col < 9; col++) {
        const cx = col * 30 + (fila % 2 ? 15 : 0);
        const cy = fila * 26 + 2;
        s += `<path d="M${cx} ${cy - 12}l12 12-12 12-12-12z" fill="${(fila + col) % 2 ? a : b}" opacity=".85"/>`;
      }
    }
    return s;
  },
  escalera(a, b) {
    let s = '';
    for (let i = 0; i < 12; i++) {
      const alto = ((i % 6) + 1) * 28;
      s += `<rect x="${i * 20}" y="${170 - alto}" width="20" height="${alto}" fill="${i % 2 ? a : b}" opacity=".8"/>`;
    }
    return s;
  },
  zigzag(a, b) {
    let s = '';
    for (let fila = 0; fila < 7; fila++) {
      let puntos = '';
      for (let x = 0; x <= 240; x += 20) puntos += `${x},${fila * 26 + ((x / 20) % 2 ? 4 : 22)} `;
      s += `<polyline points="${puntos}" fill="none" stroke="${fila % 2 ? a : b}" stroke-width="5" stroke-linejoin="round"/>`;
    }
    return s;
  },
  chakana(a, b) {
    let s = '';
    for (let fila = 0; fila < 5; fila++) {
      for (let col = 0; col < 7; col++) {
        const x = col * 40 + (fila % 2 ? 20 : 0);
        const y = fila * 38 + 10;
        s += `<path transform="translate(${x} ${y}) scale(.8)" d="M-4-12h8v8h8v8h-8v8h-8v-8h-8v-8h8z" fill="${(fila + col) % 2 ? a : b}" opacity=".9"/>`;
      }
    }
    return s;
  },
  ondas(a, b) {
    let s = '';
    for (let fila = 0; fila < 8; fila++) {
      s += `<path d="M-10 ${fila * 24 + 8}q15-14 30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0" fill="none" stroke="${fila % 2 ? a : b}" stroke-width="5" stroke-linecap="round"/>`;
    }
    return s;
  },
};

// Cada categoría tiene su propio dibujito en el centro
const EMBLEMAS = {
  'Café': (claro, vivo) =>
    `<g transform="rotate(35)"><ellipse rx="15" ry="22" fill="${vivo}"/><path d="M-1-20Q9-4-1 20" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="3"/></g>`,
  'Chocolate': (claro, vivo) =>
    `<rect x="-21" y="-17" width="42" height="34" rx="4" fill="${vivo}"/><path d="M-7-17V17M7-17V17M-21 0H21" stroke="#000" stroke-opacity=".3" stroke-width="2"/>`,
  'Superalimentos': (claro) =>
    `<path d="M0 24V-20" stroke="${claro}" stroke-width="3" stroke-linecap="round"/>` +
    [-16, -4, 8].map(y => `<ellipse cx="-8" cy="${y}" rx="4.500" ry="8" transform="rotate(-35 -8 ${y})" fill="${claro}"/><ellipse cx="8" cy="${y}" rx="4.500" ry="8" transform="rotate(35 8 ${y})" fill="${claro}"/>`).join(''),
  'Textiles': (claro, vivo) =>
    `<path d="M-20 12Q-20-16 0-16Q20-16 20 12z" fill="${vivo}"/><rect x="-23" y="8" width="46" height="9" rx="3" fill="${claro}"/><circle cy="-21" r="5.500" fill="${claro}"/>`,
  'Artesanía': (claro, vivo) =>
    `<path d="M-9-20h18l-2 8c15 6 16 26 0 32h-14c-16-6-15-26 0-32z" fill="${vivo}"/><rect x="-12" y="-24" width="24" height="5" rx="2" fill="${claro}"/>`,
  'Packs': (claro, vivo) =>
    `<rect x="-20" y="-6" width="40" height="26" rx="3" fill="${vivo}"/><rect x="-23" y="-15" width="46" height="10" rx="3" fill="${claro}"/><path d="M0-15V20" stroke="#000" stroke-opacity=".25" stroke-width="5"/><path d="M0-15q-14-14-14-3 0 6 14 3 14 3 14-3 0-11-14 3" fill="none" stroke="${claro}" stroke-width="3"/>`,
};

function crearArte(producto) {
  const [fondo, claro, vivo] = producto.paleta;
  const dibujarMotivo = MOTIVOS[producto.motivo] ?? MOTIVOS.rombos;
  const dibujarEmblema = EMBLEMAS[producto.categoria] ?? EMBLEMAS.Packs;
  return `<svg viewBox="0 0 240 170" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Ilustración de ${escaparHTML(producto.nombre)}">
    <rect width="240" height="170" fill="${fondo}"/>
    ${dibujarMotivo(claro, vivo)}
    <g transform="translate(120 85)">
      <circle r="44" fill="${fondo}"/>
      <circle r="44" fill="none" stroke="${claro}" stroke-width="2.500"/>
      <circle r="38" fill="none" stroke="${vivo}" stroke-width="1" stroke-dasharray="2 4"/>
      ${dibujarEmblema(claro, vivo)}
    </g>
  </svg>`;
}


/* ============================================================
   4. Objetos, clases, herencia, encapsulamiento y polimorfismo
   ============================================================ */

/*
  Producto es la clase base. El stock es un campo PRIVADO (#stock): desde afuera
  solo se puede leer con el getter y modificar con descontarStock(), así nadie
  deja el stock en negativo por accidente.

  Las subclases sobreescriben los mismos getters (precioFinal, etiquetas,
  maxCompra...) y el resto del programa no necesita saber con cuál está
  hablando: eso es el polimorfismo.
*/
class Producto {
  #stock;

  constructor({ id, nombre, categoria, precio, stock, origen, descripcion, valoracion, paleta, motivo }) {
    this.id = id;
    this.nombre = nombre;
    this.categoria = categoria;
    this.precio = precio;
    this.origen = origen;
    this.descripcion = descripcion;
    this.valoracion = valoracion;
    this.paleta = paleta;
    this.motivo = motivo;
    this.#stock = stock;
  }

  get stock() { return this.#stock; }
  get esPack() { return false; }
  get precioFinal() { return this.precio; }
  get precioAntes() { return null; }                       // solo tiene valor si hay oferta
  get etiquetas() { return []; }
  get maxCompra() { return Math.min(this.stock, MAX_POR_LINEA); }

  get ahorroPorcentual() {
    return this.precioAntes ? 1 - this.precioFinal / this.precioAntes : 0;
  }

  descontarStock(cantidad) {
    if (cantidad > this.#stock) {
      throw new RangeError(`Piden ${cantidad} de "${this.nombre}" pero solo quedan ${this.#stock}`);
    }
    this.#stock -= cantidad;
  }

  // Suma lo que hace falta de cada producto "simple" en un Map (id -> unidades).
  // Los packs lo sobreescriben para repartir la demanda entre sus componentes.
  acumularDemanda(mapa, cantidad) {
    mapa.set(this.id, (mapa.get(this.id) ?? 0) + cantidad);
  }
}

class ProductoEnOferta extends Producto {
  constructor(datos) {
    super(datos);
    this.descuento = datos.descuento;   // 0.15 = 15%
  }
  get precioFinal() { return redondear(this.precio * (1 - this.descuento)); }
  get precioAntes() { return this.precio; }
  get etiquetas() { return [{ texto: `-${Math.round(this.descuento * 100)}%`, clase: 'oferta' }]; }
}

// Lo hecho a mano sale en tandas chicas, por eso limitamos las unidades por pedido
class ProductoArtesanal extends Producto {
  get maxCompra() { return Math.min(this.stock, 2); }
  get etiquetas() { return [{ texto: 'Hecho a mano', clase: 'artesanal' }]; }
}

class ProductoPack extends Producto {
  constructor(datos, componentes) {
    // Se calcula antes de llamar a super porque `this` todavía no existe
    const referencia = componentes.reduce((total, c) => total + valorReferencial(c), 0);
    const descuento = datos.descuento ?? 0.1;
    super({ ...datos, categoria: 'Packs', stock: 0, precio: redondear(referencia * (1 - descuento)) });
    this.componentes = componentes;
    this.descuento = descuento;
  }
  get esPack() { return true; }
  get precioAntes() { return redondear(valorReferencial(this)); }
  get etiquetas() {
    return [{ texto: 'Pack', clase: 'pack' }, { texto: `-${Math.round(this.descuento * 100)}%`, clase: 'oferta' }];
  }
  // Un pack se agota cuando se agota su componente más escaso
  get stock() { return Math.min(...this.componentes.map(c => c.stock)); }
  get maxCompra() { return Math.min(this.stock, 5); }
  descontarStock(cantidad) { this.componentes.forEach(c => c.descontarStock(cantidad)); }
  acumularDemanda(mapa, cantidad) { this.componentes.forEach(c => c.acumularDemanda(mapa, cantidad)); }
}

/*
  Recursividad: un pack puede traer otro pack adentro (el pack regalo incluye
  el pack desayuno). Para saber cuánto valen las cosas sueltas hay que bajar
  hasta llegar a productos simples. Caso base: un producto que no es pack.
*/
function valorReferencial(item) {
  if (!item.esPack) return item.precioFinal;
  return item.componentes.reduce((total, hijo) => total + valorReferencial(hijo), 0);
}


/* ---------- Cupones: otra jerarquía con polimorfismo ---------- */

class Cupon {
  constructor(codigo, texto, { minimo = 0, vigente = () => true } = {}) {
    this.codigo = codigo;
    this.texto = texto;
    this.minimo = minimo;
    this.vigente = vigente;
  }
  revisar(subtotal) {
    if (!this.vigente()) return { ok: false, motivo: 'Ese cupón ya venció.' };
    if (subtotal < this.minimo) {
      return { ok: false, motivo: `Este cupón funciona desde ${formatearSoles(this.minimo)} de compra.` };
    }
    return { ok: true };
  }
  descuento() { return 0; }
  get envioGratis() { return false; }
}

class CuponPorcentaje extends Cupon {
  constructor(codigo, texto, porcentaje, opciones) {
    super(codigo, texto, opciones);
    this.porcentaje = porcentaje;
  }
  descuento(subtotal) { return redondear(subtotal * this.porcentaje); }
}

class CuponMonto extends Cupon {
  constructor(codigo, texto, monto, opciones) {
    super(codigo, texto, opciones);
    this.monto = monto;
  }
  descuento(subtotal) { return Math.min(this.monto, subtotal); }
}

class CuponEnvio extends Cupon {
  get envioGratis() { return true; }
}

// Map en vez de un objeto suelto: las claves son los códigos y el orden se respeta
const CUPONES = new Map([
  ['CUSCO10', new CuponPorcentaje('CUSCO10', '10% en toda tu compra', 0.10)],
  ['ANDINO20', new CuponMonto('ANDINO20', 'S/ 20 de descuento', 20, { minimo: 120 })],
  ['CHASKI', new CuponEnvio('CHASKI', 'Envío gratis', { minimo: 60 })],
  ['RELAMPAGO', new CuponPorcentaje('RELAMPAGO', '15% extra solo por hoy', 0.15, { vigente: () => ofertaRelampago.activa })],
]);


/* ---------- Envío por región (switch con casos que caen al siguiente) ---------- */

const REGIONES = [
  { valor: 'recojo', texto: 'Recojo en tienda (Cusco)' },
  { valor: 'cusco', texto: 'Cusco ciudad y valle' },
  { valor: 'lima', texto: 'Lima y Callao' },
  { valor: 'arequipa', texto: 'Arequipa' },
  { valor: 'puno', texto: 'Puno' },
  { valor: 'apurimac', texto: 'Apurímac' },
  { valor: 'otras', texto: 'Otra región del Perú' },
];

function tarifaEnvio(region) {
  switch (region) {
    case 'recojo':
      return 0;
    case 'cusco':
      return 6;
    case 'arequipa':
    case 'puno':
    case 'apurimac':      // sin break a propósito: las tres cuestan lo mismo
      return 14;
    case 'lima':
      return 16;
    default:
      return 22;
  }
}


/* ---------- Carrito ---------- */

class Carrito {
  #lineas = new Map();    // id -> cantidad
  #cupon = null;
  #region = 'cusco';

  constructor(catalogo) {
    this.catalogo = catalogo;
  }

  get cupon() { return this.#cupon; }
  get region() { return this.#region; }
  set region(valor) { if (REGIONES.some(r => r.valor === valor)) this.#region = valor; }
  get vacio() { return this.#lineas.size === 0; }

  get lineas() {
    const lista = [];
    for (const [id, cantidad] of this.#lineas) {
      const producto = this.catalogo.get(id);
      lista.push({ producto, cantidad, importe: redondear(producto.precioFinal * cantidad) });
    }
    return lista;
  }

  get cantidadTotal() { return sumar(...this.#lineas.values()); }
  get subtotal() { return redondear(sumar(...this.lineas.map(l => l.importe))); }

  cantidadDe(id) { return this.#lineas.get(id) ?? 0; }

  agregar(id, unidades = 1) {
    const producto = this.catalogo.get(id);
    if (!producto) return { ok: false, motivo: 'Ese producto ya no está disponible.' };

    const tope = producto.maxCompra;
    const actual = this.cantidadDe(id);
    if (tope === 0) return { ok: false, motivo: `«${producto.nombre}» está agotado por ahora.` };
    if (actual >= tope) return { ok: false, motivo: `Máximo ${tope} de «${producto.nombre}» por pedido.` };

    const nueva = Math.min(actual + unidades, tope);
    this.#lineas.set(id, nueva);
    return { ok: true, cantidad: nueva, recortado: actual + unidades > tope };
  }

  // Deja la línea en `cantidad` exacta (0 o menos la elimina)
  fijar(id, cantidad) {
    const producto = this.catalogo.get(id);
    if (!producto || cantidad <= 0) { this.#lineas.delete(id); return; }
    this.#lineas.set(id, Math.min(cantidad, producto.maxCompra));
  }

  quitar(id) {
    const previa = this.cantidadDe(id);
    this.#lineas.delete(id);
    return previa;
  }

  vaciar() {
    const copia = [...this.#lineas];     // por si el usuario toca "Deshacer"
    this.#lineas.clear();
    return copia;
  }

  restaurar(pares) {
    for (const [id, cantidad] of pares) this.fijar(id, cantidad);
  }

  aplicarCupon(codigo) {
    const cupon = CUPONES.get(codigo.trim().toUpperCase());
    if (!cupon) return { ok: false, motivo: 'No conocemos ese cupón. Revisa que esté bien escrito.' };
    const revision = cupon.revisar(this.subtotal);
    if (!revision.ok) return revision;
    this.#cupon = cupon;
    return { ok: true, cupon };
  }

  quitarCupon() { this.#cupon = null; }

  resumen() {
    const subtotal = this.subtotal;
    // Si el carrito cambió y el cupón ya no cumple, lo dejamos "en pausa" en vez de borrarlo
    const cuponActivo = this.#cupon && this.#cupon.revisar(subtotal).ok ? this.#cupon : null;
    const cuponPausado = Boolean(this.#cupon && !cuponActivo);

    const descuento = cuponActivo ? Math.min(subtotal, redondear(cuponActivo.descuento(subtotal))) : 0;
    const baseEnvio = redondear(subtotal - descuento);
    const gratisPorMonto = baseEnvio >= ENVIO_GRATIS_DESDE;
    const envioGratis = this.vacio || gratisPorMonto || cuponActivo?.envioGratis === true || this.#region === 'recojo';
    const envio = envioGratis ? 0 : tarifaEnvio(this.#region);
    const total = redondear(subtotal - descuento + envio);

    return {
      subtotal, descuento, envio, total,
      igvIncluido: redondear(total - total / (1 + IGV)),
      faltaParaGratis: Math.max(0, redondear(ENVIO_GRATIS_DESDE - baseEnvio)),
      progreso: Math.min(1, baseEnvio / ENVIO_GRATIS_DESDE),
      gratisPorMonto, cuponActivo, cuponPausado,
    };
  }

  // Revisa el carrito contra el stock real. Hay que mirar la demanda por producto
  // simple, porque un pack y su componente suelto compiten por las mismas unidades.
  faltantes() {
    const demanda = new Map();
    for (const [id, cantidad] of this.#lineas) {
      this.catalogo.get(id).acumularDemanda(demanda, cantidad);
    }
    const problemas = [];
    for (const [id, necesarias] of demanda) {
      const producto = this.catalogo.get(id);
      if (necesarias > producto.stock) problemas.push(`${producto.nombre} (quedan ${producto.stock})`);
    }
    return problemas;
  }

  confirmarCompra() {
    for (const [id, cantidad] of this.#lineas) this.catalogo.get(id).descontarStock(cantidad);
    this.#lineas.clear();
    this.#cupon = null;
  }

  exportar() {
    return { lineas: [...this.#lineas], cupon: this.#cupon?.codigo ?? null, region: this.#region };
  }

  importar({ lineas = [], cupon = null, region = 'cusco' } = {}) {
    this.#lineas.clear();
    for (const [id, cantidad] of lineas) {
      if (this.catalogo.has(id)) this.fijar(id, Number(cantidad));
    }
    this.region = region;
    if (cupon && CUPONES.has(cupon)) this.aplicarCupon(cupon);
  }
}


/* ---------- Notificaciones: la hicimos con función constructora + prototype ---------- */

function Notificador(contenedor, limite = 3) {
  this.contenedor = contenedor;
  this.limite = limite;
}

Notificador.prototype.mostrar = function (texto, { tipo = 'info', accion = null, duracion = 3600 } = {}) {
  const aviso = h('div', { class: `toast toast--${tipo}`, role: 'status' }, h('span', {}, texto));

  if (accion) {
    aviso.append(h('button', {
      type: 'button',
      class: 'toast__accion',
      onclick: () => { accion.fn(); this.cerrar(aviso); },
    }, accion.texto));
  }

  this.contenedor.append(aviso);

  // nunca más de `limite` avisos a la vez: se van los más viejos
  while (this.contenedor.children.length > this.limite) {
    this.contenedor.firstElementChild.remove();
  }

  aviso.reloj = setTimeout(() => this.cerrar(aviso), duracion);
  return aviso;
};

Notificador.prototype.cerrar = function (aviso) {
  clearTimeout(aviso.reloj);
  aviso.classList.add('saliendo');
  setTimeout(() => aviso.remove(), 260);
};


/* ============================================================
   5. Datos del catálogo
   ============================================================ */

const DATOS_CATALOGO = [
  { id: 'cafe-quillabamba', tipo: 'normal', nombre: 'Café de Quillabamba', categoria: 'Café', precio: 32, stock: 14,
    origen: 'La Convención, Cusco', valoracion: 4.7, motivo: 'rombos', paleta: ['#3a2622', '#e0b36a', '#b8472a'],
    descripcion: 'Tostado medio con notas a panela y cacao. Bolsa de 250 g, molido para filtro o prensa francesa.' },
  { id: 'cafe-machu-picchu', tipo: 'oferta', descuento: 0.15, nombre: 'Café Machu Picchu Honey', categoria: 'Café', precio: 38, stock: 9,
    origen: 'Santa Teresa, Cusco', valoracion: 4.8, motivo: 'zigzag', paleta: ['#2f2a3f', '#e8c36a', '#8e2650'],
    descripcion: 'Proceso honey, dulce y frutal. Lo secan en camas elevadas a más de 1,800 m. Bolsa de 250 g en grano.' },
  { id: 'chocolate-70', tipo: 'normal', nombre: 'Chocolate de Cusco 70%', categoria: 'Chocolate', precio: 14, stock: 30,
    origen: 'Valle de Quillabamba', valoracion: 4.5, motivo: 'escalera', paleta: ['#40211c', '#d9a05b', '#c4552d'],
    descripcion: 'Barra de 100 g con cacao nativo, poca azúcar y un final largo. Va bien con el café de arriba.' },
  { id: 'nibs-cacao', tipo: 'oferta', descuento: 0.10, nombre: 'Nibs de cacao orgánico', categoria: 'Chocolate', precio: 19, stock: 18,
    origen: 'La Convención, Cusco', valoracion: 4.3, motivo: 'chakana', paleta: ['#2e2420', '#c9b28a', '#7a3b2b'],
    descripcion: 'Trozos de cacao tostado, 200 g. Para el yogur, el avena o directo de la mano.' },
  { id: 'quinua-tricolor', tipo: 'normal', nombre: 'Quinua tricolor', categoria: 'Superalimentos', precio: 12, stock: 40,
    origen: 'Anta, Cusco', valoracion: 4.4, motivo: 'ondas', paleta: ['#1f4f4a', '#f1d9a0', '#c4552d'],
    descripcion: 'Mezcla de quinua blanca, roja y negra, 500 g. Lavada y lista para cocinar en 15 minutos.' },
  { id: 'maca-gelatinizada', tipo: 'normal', nombre: 'Maca gelatinizada', categoria: 'Superalimentos', precio: 28, stock: 12,
    origen: 'Junín', valoracion: 4.2, motivo: 'escalera', paleta: ['#6b4a1f', '#f0d58c', '#a63a50'],
    descripcion: 'Polvo de maca cocida, más suave para el estómago. Frasco de 250 g.' },
  { id: 'kiwicha-pop', tipo: 'normal', nombre: 'Kiwicha pop', categoria: 'Superalimentos', precio: 9, stock: 25,
    origen: 'Calca, Cusco', valoracion: 4.6, motivo: 'rombos', paleta: ['#7a2e48', '#f2d28a', '#2c7a7b'],
    descripcion: 'Kiwicha reventada, crocante y sin azúcar añadida. Bolsa de 150 g.' },
  { id: 'chullo-alpaca', tipo: 'artesanal', nombre: 'Chullo de alpaca', categoria: 'Textiles', precio: 65, stock: 6,
    origen: 'Chinchero, Cusco', valoracion: 4.9, motivo: 'zigzag', paleta: ['#8e2650', '#f2c14e', '#1f7a74'],
    descripcion: 'Tejido a mano con orejeras y guardas de colores. Cada uno es distinto, el diseño depende de la tejedora.' },
  { id: 'manta-chinchero', tipo: 'artesanal', nombre: 'Manta tejida de Chinchero', categoria: 'Textiles', precio: 189, stock: 3,
    origen: 'Chinchero, Cusco', valoracion: 5, motivo: 'chakana', paleta: ['#b8472a', '#f6e7c1', '#2d3e6b'],
    descripcion: 'Teñida con cochinilla y plantas de la zona. Tarda varias semanas en hacerse, por eso salen pocas.' },
  { id: 'chalina-baby-alpaca', tipo: 'oferta', descuento: 0.20, nombre: 'Chalina de baby alpaca', categoria: 'Textiles', precio: 95, stock: 8,
    origen: 'Pisac, Cusco', valoracion: 4.7, motivo: 'ondas', paleta: ['#2d3e6b', '#e8c36a', '#c4552d'],
    descripcion: 'Suave y liviana, de 180 cm de largo. Abriga sin pesar ni picar.' },
  { id: 'toritos-pucara', tipo: 'artesanal', nombre: 'Toritos de Pucará (par)', categoria: 'Artesanía', precio: 48, stock: 7,
    origen: 'Pucará, Puno', valoracion: 4.6, motivo: 'rombos', paleta: ['#a2492c', '#f1dcb5', '#1f4f4a'],
    descripcion: 'La pareja de toritos de cerámica que se pone sobre el techo para la buena suerte. Medida: 14 cm.' },
  { id: 'taza-raqchi', tipo: 'artesanal', nombre: 'Taza de cerámica de Raqchi', categoria: 'Artesanía', precio: 36, stock: 10,
    origen: 'San Pedro, Cusco', valoracion: 4.4, motivo: 'escalera', paleta: ['#1f4f4a', '#e8c36a', '#b8472a'],
    descripcion: 'Torneada y pintada a mano, apta para bebidas calientes. 300 ml.' },
];

// Los packs se definen aparte porque dependen de productos que ya existen
const DATOS_PACKS = [
  { id: 'pack-desayuno', tipo: 'pack', nombre: 'Pack Desayuno Andino', motivo: 'zigzag', paleta: ['#261c2c', '#d99a2b', '#1f7a74'],
    origen: 'Armado en Cusco', valoracion: 4.8, descuento: 0.10,
    ids: ['cafe-quillabamba', 'chocolate-70', 'kiwicha-pop'],
    descripcion: 'Lo básico para empezar bien el día: café, chocolate y kiwicha, con un descuento por llevarlos juntos.' },
  { id: 'pack-regalo', tipo: 'pack', nombre: 'Pack Regalo Cusqueño', motivo: 'chakana', paleta: ['#261c2c', '#d99a2b', '#b8472a'],
    origen: 'Armado en Cusco', valoracion: 4.9, descuento: 0.08,
    ids: ['pack-desayuno', 'chullo-alpaca', 'taza-raqchi'],
    descripcion: 'Para regalar: el pack desayuno completo, un chullo de alpaca y una taza de Raqchi.' },
];

function crearProducto(datos, buscar) {
  switch (datos.tipo) {
    case 'oferta':
      return new ProductoEnOferta(datos);
    case 'artesanal':
      return new ProductoArtesanal(datos);
    case 'pack': {
      const componentes = datos.ids.map(id => {
        const hijo = buscar(id);
        if (!hijo) throw new Error(`El pack "${datos.id}" menciona "${id}", que no existe`);
        return hijo;
      });
      return new ProductoPack(datos, componentes);
    }
    default:
      return new Producto(datos);
  }
}

// Map id -> producto. Los packs van al final porque necesitan a sus componentes ya creados.
const catalogo = new Map();
for (const datos of [...DATOS_CATALOGO, ...DATOS_PACKS]) {
  catalogo.set(datos.id, crearProducto(datos, id => catalogo.get(id)));
}

const PRECIO_TOPE = Math.ceil(Math.max(...[...catalogo.values()].map(p => p.precioFinal)) / 10) * 10;
const CATEGORIAS = ['Todo', ...new Set([...catalogo.values()].map(p => p.categoria))];


/* ============================================================
   6. Estado de la interfaz y referencias al DOM
   ============================================================ */

const carrito = new Carrito(catalogo);
const favoritos = new Set(almacen.leer(CLAVES.favoritos, []).filter(id => catalogo.has(id)));

const estado = {
  texto: '',
  categoria: 'Todo',
  orden: 'relevancia',
  precioMax: PRECIO_TOPE,
  soloOfertas: false,
  soloFavs: false,
};

const refs = {};
const IDS = [
  'pantallaCarga', 'progresoScroll', 'cabecera', 'formBuscar', 'buscar', 'sugerencias', 'btnCarrito', 'badge',
  'arteHero', 'relampago', 'relampagoDetalle', 'reloj', 'relH', 'relM', 'relS', 'copiarRelampago',
  'catalogo', 'resultados', 'chips', 'orden', 'precioMax', 'salidaPrecio', 'soloOfertas', 'soloFavs', 'contFavs',
  'grid', 'vacio', 'vacioDetalle', 'limpiarFiltros',
  'carrito', 'panelCarrito', 'cerrarCarrito', 'cantCarrito', 'carritoVacio', 'lineas', 'envioProg', 'envioTexto', 'envioBarra',
  'formCupon', 'codigoCupon', 'msgCupon', 'region',
  'resSubtotal', 'filaDescuento', 'resDescuentoNombre', 'resDescuento', 'resEnvio', 'resTotal', 'resIgv',
  'vaciarCarrito', 'irPagar',
  'dlgDetalle', 'detCuerpo', 'dlgPago', 'formPago', 'pagoContenido', 'pagoOk', 'pagoLineas', 'pagoTotales',
  'ayudaMetodo', 'metodoContra', 'btnPagar', 'okMensaje', 'okCodigo',
  'toasts', 'subir', 'verPropagacion', 'bitacora', 'bitacoraLista', 'limpiarBitacora',
];

let avisos;   // se crea en iniciar(), cuando ya existe #toasts


/* ============================================================
   7. Pintar la interfaz (DOM)
   ============================================================ */

// for: 5 estrellas, cada una llena, a medias o vacía
function estrellas(valoracion) {
  let html = '';
  for (let i = 1; i <= 5; i++) {
    if (valoracion >= i - 0.25) html += '<span class="est est--llena">★</span>';
    else if (valoracion >= i - 0.75) html += '<span class="est est--media">★</span>';
    else html += '<span class="est">★</span>';
  }
  return `<span class="estrellas" aria-hidden="true">${html}</span>`;
}

function tarjetaProducto(p, posicion) {
  const agotado = p.maxCompra === 0;
  const etiquetas = [...p.etiquetas];
  if (agotado) etiquetas.push({ texto: 'Agotado', clase: 'agotado' });

  const esFav = favoritos.has(p.id);
  const aviso = !agotado && p.stock <= 5 ? `Quedan ${p.stock}` : '';

  const tarjeta = h('article', { class: `tarjeta${agotado ? ' agotado' : ''}`, dataset: { id: p.id }, style: `--orden:${Math.min(posicion, 12)}` });
  tarjeta.innerHTML = `
    <button type="button" class="tarjeta__arte" data-accion="detalle" aria-label="Ver detalle de ${escaparHTML(p.nombre)}">
      ${crearArte(p)}
    </button>
    <div class="etiquetas">${etiquetas.map(e => `<span class="etiqueta etiqueta--${e.clase}">${e.texto}</span>`).join('')}</div>
    <button type="button" class="fav" data-accion="fav" aria-pressed="${esFav}" aria-label="${esFav ? 'Quitar de' : 'Guardar en'} favoritos: ${escaparHTML(p.nombre)}">
      ${icono('corazon')}
    </button>
    <div class="tarjeta__cuerpo">
      <p class="tarjeta__origen">${escaparHTML(p.origen)}</p>
      <h3 class="tarjeta__nombre"><button type="button" data-accion="detalle">${escaparHTML(p.nombre)}</button></h3>
      <p class="valoracion">${estrellas(p.valoracion)} <span>${p.valoracion.toFixed(1)}</span></p>
      <p class="precio">
        <span class="precio__ahora">${formatearSoles(p.precioFinal)}</span>
        ${p.precioAntes ? `<s class="precio__antes">${formatearSoles(p.precioAntes)}</s>` : ''}
      </p>
      <p class="stock-aviso">${aviso}</p>
      <div class="tarjeta__acciones">
        <button type="button" class="btn btn--primario" data-accion="agregar" ${agotado ? 'disabled' : ''}>
          ${agotado ? 'Sin stock' : 'Agregar'}
        </button>
      </div>
    </div>`;
  return tarjeta;
}

// Aplica los filtros del estado y devuelve la lista ya ordenada
function productosVisibles() {
  const pasaTexto = p => !estado.texto || normalizar(`${p.nombre} ${p.origen} ${p.categoria} ${p.descripcion}`).includes(estado.texto);
  const pasaCategoria = p => estado.categoria === 'Todo' || p.categoria === estado.categoria;
  const pasaPrecio = p => p.precioFinal <= estado.precioMax;
  const pasaOferta = p => !estado.soloOfertas || p.precioAntes !== null;
  const pasaFav = p => !estado.soloFavs || favoritos.has(p.id);

  const lista = [...catalogo.values()].filter(todosCumplen(pasaTexto, pasaCategoria, pasaPrecio, pasaOferta, pasaFav));

  switch (estado.orden) {
    case 'precio-asc':
      lista.sort((a, b) => a.precioFinal - b.precioFinal);
      break;
    case 'precio-desc':
      lista.sort((a, b) => b.precioFinal - a.precioFinal);
      break;
    case 'nombre':
      lista.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
      break;
    case 'oferta':
      lista.sort((a, b) => b.ahorroPorcentual - a.ahorroPorcentual || b.valoracion - a.valoracion);
      break;
    default:
      break;   // "relevancia": el orden en el que los cargamos
  }
  return lista;
}

function renderCatalogo() {
  const lista = productosVisibles();
  refs.grid.replaceChildren(...lista.map((p, i) => tarjetaProducto(p, i)));

  const hayResultados = lista.length > 0;
  refs.vacio.hidden = hayResultados;
  refs.grid.hidden = !hayResultados;

  const total = catalogo.size;
  refs.resultados.textContent = hayResultados
    ? `${lista.length} de ${total} productos`
    : 'Sin resultados';

  if (!hayResultados) {
    refs.vacioDetalle.textContent = estado.texto
      ? `No hay coincidencias para «${refs.buscar.value.trim()}».`
      : estado.soloFavs ? 'Todavía no guardaste favoritos con ese filtro.' : 'Prueba con otra categoría o sube el precio máximo.';
  }
}

function renderChips() {
  const conteo = new Map();
  for (const p of catalogo.values()) conteo.set(p.categoria, (conteo.get(p.categoria) ?? 0) + 1);

  refs.chips.replaceChildren(...CATEGORIAS.map(nombre => {
    const cantidad = nombre === 'Todo' ? catalogo.size : conteo.get(nombre);
    return h('button', {
      type: 'button', class: 'chip', 'aria-pressed': String(estado.categoria === nombre), dataset: { categoria: nombre },
    }, nombre, h('small', {}, String(cantidad)));
  }));
}

function renderFavoritos() {
  refs.contFavs.textContent = favoritos.size;
  refs.soloFavs.setAttribute('aria-pressed', String(estado.soloFavs));
}

// ---------- Carrito ----------

function lineaCarrito({ producto: p, cantidad, importe }) {
  const li = h('li', { class: 'linea', dataset: { id: p.id } });
  li.innerHTML = `
    <div class="linea__arte">${crearArte(p)}</div>
    <div>
      <p class="linea__nombre">${escaparHTML(p.nombre)}</p>
      <p class="linea__precio">${formatearSoles(p.precioFinal)} c/u</p>
      <div class="cantidad" role="group" aria-label="Cantidad de ${escaparHTML(p.nombre)}">
        <button type="button" data-accion="menos" aria-label="Quitar una unidad">${icono('menos')}</button>
        <output aria-live="polite">${cantidad}</output>
        <button type="button" data-accion="mas" aria-label="Agregar una unidad" ${cantidad >= p.maxCompra ? 'disabled' : ''}>${icono('mas')}</button>
      </div>
    </div>
    <div class="linea__lado">
      <strong>${formatearSoles(importe)}</strong>
      <button type="button" class="enlace" data-accion="quitar">Quitar</button>
    </div>`;
  return li;
}

function renderCarrito() {
  const lineas = carrito.lineas;
  const cantidad = carrito.cantidadTotal;
  const r = carrito.resumen();

  refs.lineas.replaceChildren(...lineas.map(lineaCarrito));
  refs.carritoVacio.hidden = !carrito.vacio;
  refs.cantCarrito.textContent = cantidad ? `(${cantidad})` : '';
  refs.vaciarCarrito.disabled = carrito.vacio;
  refs.irPagar.disabled = carrito.vacio;

  // Insignia del botón + título de la pestaña
  refs.badge.textContent = cantidad;
  refs.badge.dataset.vacio = String(cantidad === 0);
  document.title = `${cantidad ? `(${cantidad}) ` : ''}Chaski Market · Sabores y tejidos del Cusco`;

  // Barra de envío gratis
  refs.envioProg.hidden = carrito.vacio || carrito.region === 'recojo';
  if (!refs.envioProg.hidden) {
    refs.envioProg.classList.toggle('completo', r.gratisPorMonto);
    refs.envioBarra.style.width = `${Math.round(r.progreso * 100)}%`;
    refs.envioTexto.textContent = r.gratisPorMonto
      ? 'Tu pedido ya tiene envío gratis.'
      : `Te faltan ${formatearSoles(r.faltaParaGratis)} para el envío gratis.`;
  }

  // Resumen de importes
  refs.resSubtotal.textContent = formatearSoles(r.subtotal);
  refs.filaDescuento.hidden = r.descuento === 0;
  refs.filaDescuento.classList.toggle('descuento', r.descuento > 0);
  if (r.cuponActivo) refs.resDescuentoNombre.textContent = `Cupón ${r.cuponActivo.codigo}`;
  refs.resDescuento.textContent = formatearSoles(-r.descuento);
  refs.resEnvio.textContent = r.envio === 0 ? (carrito.vacio ? '—' : 'Gratis') : formatearSoles(r.envio);
  refs.resTotal.textContent = formatearSoles(r.total);
  refs.resIgv.textContent = carrito.vacio ? '' : `Incluye IGV: ${formatearSoles(r.igvIncluido)}`;

  // Mensaje del cupón
  if (r.cuponActivo) {
    refs.msgCupon.className = 'cupon__msg ok';
    refs.msgCupon.textContent = `${r.cuponActivo.codigo}: ${r.cuponActivo.texto}`;
  } else if (r.cuponPausado) {
    refs.msgCupon.className = 'cupon__msg mal';
    refs.msgCupon.textContent = `${carrito.cupon.codigo} está en pausa: ${carrito.cupon.revisar(r.subtotal).motivo}`;
  } else if (refs.msgCupon.classList.contains('ok')) {
    // quedó el mensaje de un cupón que ya no está aplicado
    refs.msgCupon.className = 'cupon__msg';
    refs.msgCupon.textContent = '';
  }

  guardarCarrito();
}

const guardarCarrito = () => almacen.guardar(CLAVES.carrito, carrito.exportar());

function llenarRegiones() {
  for (const select of $$('select[data-region]')) {
    select.replaceChildren(...REGIONES.map(r => h('option', { value: r.valor }, r.texto)));
    select.value = carrito.region;
  }
}

// ---------- Detalle de producto ----------

// Recursividad otra vez: si un componente es otro pack, se vuelve a llamar a sí misma
function listarContenido(pack) {
  return h('ul', { class: 'contenido' }, pack.componentes.map(hijo =>
    h('li', {}, hijo.nombre, hijo.esPack ? listarContenido(hijo) : null)
  ));
}

function abrirDetalle(id) {
  const p = catalogo.get(id);
  if (!p) return;

  const agotado = p.maxCompra === 0;
  const cuerpo = h('div', { class: 'detalle' });
  cuerpo.innerHTML = `
    <div class="detalle__arte">${crearArte(p)}</div>
    <div class="detalle__info">
      <p class="tarjeta__origen">${escaparHTML(p.origen)} · ${escaparHTML(p.categoria)}</p>
      <h2 id="detTitulo">${escaparHTML(p.nombre)}</h2>
      <p class="valoracion">${estrellas(p.valoracion)} <span>${p.valoracion.toFixed(1)}</span></p>
      <p class="precio">
        <span class="precio__ahora">${formatearSoles(p.precioFinal)}</span>
        ${p.precioAntes ? `<s class="precio__antes">${formatearSoles(p.precioAntes)}</s>` : ''}
      </p>
      ${p.precioAntes ? `<p class="ahorro">Ahorras ${formatearSoles(redondear(p.precioAntes - p.precioFinal))}</p>` : ''}
      <p class="detalle__desc">${escaparHTML(p.descripcion)}</p>
      <div class="ficha" id="fichaDetalle"></div>
      <div class="detalle__compra"></div>
    </div>
    <button type="button" class="icono-btn dialogo__cerrar" data-cerrar-dialogo aria-label="Cerrar">${icono('cerrar')}</button>`;

  const ficha = $('#fichaDetalle', cuerpo);
  ficha.append(
    h('p', {}, h('strong', {}, 'Disponibles: '), agotado ? 'agotado' : `${p.stock}`),
    h('p', {}, h('strong', {}, 'Máximo por pedido: '), `${p.maxCompra}`),
    h('p', {}, h('strong', {}, 'Modelo en el código: '), `${cadenaDeClases(p)}`),
  );
  if (p.esPack) {
    ficha.prepend(h('p', {}, h('strong', {}, 'Incluye:')), listarContenido(p));
  }

  const compra = $('.detalle__compra', cuerpo);
  const entrada = h('input', {
    type: 'number', min: '1', max: String(Math.max(p.maxCompra, 1)), value: '1', id: 'cantDetalle',
    'aria-label': 'Cantidad', disabled: agotado,
  });
  // si escriben un número fuera de rango lo corregimos apenas sueltan el campo
  entrada.addEventListener('change', () => {
    const n = Math.round(Number(entrada.value)) || 1;
    entrada.value = Math.min(Math.max(n, 1), Math.max(p.maxCompra, 1));
  });
  const boton = h('button', {
    type: 'button', class: 'btn btn--primario', disabled: agotado,
    onclick: () => {
      agregarAlCarrito(p.id, Number(entrada.value));
      refs.dlgDetalle.close();
    },
  }, agotado ? 'Sin stock' : 'Agregar al carrito');
  compra.append(entrada, boton);

  refs.detCuerpo.replaceChildren(cuerpo);
  refs.dlgDetalle.showModal();
}


/* ============================================================
   8. Acciones (lo que pasa cuando el usuario hace algo)
   ============================================================ */

function agregarAlCarrito(id, unidades = 1) {
  const resultado = carrito.agregar(id, unidades);
  const producto = catalogo.get(id);

  if (!resultado.ok) {
    avisos.mostrar(resultado.motivo, { tipo: 'aviso' });
    return;
  }

  refs.badge.classList.add('salta');
  renderCarrito();
  avisos.mostrar(
    resultado.recortado
      ? `Dejamos ${resultado.cantidad} de «${producto.nombre}» (es el máximo por pedido).`
      : `«${producto.nombre}» está en tu carrito.`,
    { tipo: 'ok', accion: { texto: 'Ver', fn: abrirCarrito }, duracion: 2800 },
  );
}

function alternarFavorito(id) {
  if (favoritos.has(id)) favoritos.delete(id);
  else favoritos.add(id);
  almacen.guardar(CLAVES.favoritos, [...favoritos]);
  renderFavoritos();
  if (estado.soloFavs) renderCatalogo();   // si estamos filtrando por favoritos, la tarjeta debe salir
}

function quitarLinea(id) {
  const producto = catalogo.get(id);
  const cantidad = carrito.quitar(id);
  renderCarrito();
  avisos.mostrar(`Quitaste «${producto.nombre}».`, {
    accion: { texto: 'Deshacer', fn: () => { carrito.fijar(id, cantidad); renderCarrito(); } },
    duracion: 5000,
  });
}

function vaciarTodo() {
  const copia = carrito.vaciar();
  renderCarrito();
  avisos.mostrar('Vaciaste el carrito.', {
    accion: { texto: 'Deshacer', fn: () => { carrito.restaurar(copia); renderCarrito(); } },
    duracion: 6000,
  });
}

function intentarCupon(codigo) {
  if (!codigo.trim()) {
    refs.msgCupon.className = 'cupon__msg mal';
    refs.msgCupon.textContent = 'Escribe el código del cupón.';
    return;
  }
  const resultado = carrito.aplicarCupon(codigo);
  if (!resultado.ok) {
    refs.msgCupon.className = 'cupon__msg mal';
    refs.msgCupon.textContent = resultado.motivo;
    return;
  }
  refs.codigoCupon.value = '';
  renderCarrito();
  avisos.mostrar(`Cupón ${resultado.cupon.codigo} aplicado.`, { tipo: 'ok' });
}

function abrirCarrito() {
  ultimoFoco = document.activeElement;
  refs.carrito.inert = false;
  refs.carrito.setAttribute('aria-hidden', 'false');
  refs.carrito.classList.add('abierto');
  document.body.classList.add('sin-scroll');
  refs.cerrarCarrito.focus();
}

function cerrarCarrito() {
  refs.carrito.classList.remove('abierto');
  refs.carrito.setAttribute('aria-hidden', 'true');
  refs.carrito.inert = true;
  document.body.classList.remove('sin-scroll');
  if (ultimoFoco instanceof HTMLElement) ultimoFoco.focus();
}

const carritoAbierto = () => refs.carrito.classList.contains('abierto');

function alternarCarrito() {
  if (carritoAbierto()) cerrarCarrito();
  else abrirCarrito();
}


/* ---------- Búsqueda y sugerencias ---------- */

function renderSugerencias() {
  const texto = normalizar(refs.buscar.value);
  const caja = refs.sugerencias;
  caja.replaceChildren();

  let titulo;
  let items;

  if (!texto) {
    const recientes = almacen.leer(CLAVES.busquedas, []);
    titulo = recientes.length ? 'Búsquedas recientes' : 'Lo que más buscan';
    items = (recientes.length ? recientes : ['café', 'alpaca', 'quinua', 'chocolate'])
      .map(valor => ({ valor, detalle: '' }));
  } else {
    titulo = 'Productos';
    items = [...catalogo.values()]
      .filter(p => normalizar(p.nombre).includes(texto))
      .slice(0, 5)
      .map(p => ({ valor: p.nombre, detalle: formatearSoles(p.precioFinal) }));
  }

  if (!items.length) {
    caja.append(h('p', { class: 'sugerencias__titulo' }, 'Sin coincidencias por ahora'));
    return;
  }
  caja.append(
    h('p', { class: 'sugerencias__titulo' }, titulo),
    ...items.map(({ valor, detalle }) =>
      h('button', { type: 'button', class: 'sugerencia', dataset: { valor } }, h('span', {}, valor), h('small', {}, detalle))),
  );
}

function recordarBusqueda(texto) {
  const limpio = texto.trim();
  if (limpio.length < 2) return;
  const previas = almacen.leer(CLAVES.busquedas, []).filter(t => normalizar(t) !== normalizar(limpio));
  almacen.guardar(CLAVES.busquedas, [limpio, ...previas].slice(0, 4));
}

function aplicarBusqueda(texto) {
  refs.buscar.value = texto;
  estado.texto = normalizar(texto);
  renderCatalogo();
}


/* ---------- Oferta relámpago (setInterval) ---------- */

function iniciarRelampago() {
  ofertaRelampago.activa = true;
  ofertaRelampago.fin = new Date();
  ofertaRelampago.fin.setHours(23, 59, 59, 999);   // vence hoy a medianoche
  refs.relampago.classList.remove('terminada');
  refs.relampagoDetalle.textContent = '15% extra en tu compra. Termina en';

  const pintar = () => {
    let restante = Math.max(0, ofertaRelampago.fin - Date.now());
    const horas = Math.floor(restante / 3.6e6);
    restante -= horas * 3.6e6;
    const minutos = Math.floor(restante / 6e4);
    restante -= minutos * 6e4;
    const segundos = Math.floor(restante / 1000);

    refs.relH.textContent = rellenarIzquierda(horas, 2);
    refs.relM.textContent = rellenarIzquierda(minutos, 2);
    refs.relS.textContent = rellenarIzquierda(segundos, 2);

    if (ofertaRelampago.fin - Date.now() <= 0) {
      clearInterval(reloj);
      ofertaRelampago.activa = false;
      refs.relampago.classList.add('terminada');
      refs.relampagoDetalle.textContent = 'Terminó por hoy. Vuelve mañana.';
      renderCarrito();                       // por si estaba aplicado, que se pause
      setTimeout(iniciarRelampago, 5000);    // y arrancamos el del día siguiente
    }
  };

  const reloj = setInterval(pintar, 1000);
  pintar();
}


/* ---------- Checkout ---------- */

const reglas = {
  nombre: valor => (valor.trim().split(/\s+/).filter(Boolean).length >= 2 ? '' : 'Escribe tu nombre y al menos un apellido.'),
  dni: valor => (/^\d{8}$/.test(valor) ? '' : 'El DNI tiene 8 números.'),
  telefono: valor => (/^9\d{8}$/.test(valor) ? '' : 'Un celular de 9 dígitos que empiece con 9.'),
  email: valor => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(valor.trim()) ? '' : 'Ese correo no parece válido.'),
  direccion: valor => (valor.trim().length >= 8 ? '' : 'Danos una dirección un poco más completa.'),
};

const LARGOS_NUMERICOS = { dni: 8, telefono: 9 };

function validarCampo(campo) {
  const regla = reglas[campo.name];
  if (!regla) return true;
  const mensaje = regla(campo.value);
  $(`#err-${campo.name}`).textContent = mensaje;
  campo.classList.toggle('invalido', Boolean(mensaje));
  campo.setAttribute('aria-invalid', String(Boolean(mensaje)));
  return !mensaje;
}

function metodoElegido() {
  return refs.formPago.elements.metodo.value;
}

function actualizarMetodos() {
  const enCusco = carrito.region === 'cusco' || carrito.region === 'recojo';
  const radioContra = $('input', refs.metodoContra);
  radioContra.disabled = !enCusco;
  if (!enCusco && radioContra.checked) refs.formPago.elements.metodo.value = 'yape';

  switch (metodoElegido()) {
    case 'yape':
      refs.ayudaMetodo.textContent = 'Al confirmar te mandamos el número para yapear y la constancia por correo.';
      break;
    case 'tarjeta':
      refs.ayudaMetodo.textContent = 'Te llevaremos a la pasarela segura del banco (en este proyecto es una simulación).';
      break;
    case 'contraentrega':
      refs.ayudaMetodo.textContent = 'Pagas en efectivo al recibir. Solo disponible para Cusco.';
      break;
    default:
      refs.ayudaMetodo.textContent = '';
  }
  if (!enCusco) {
    refs.ayudaMetodo.textContent += ' Contra entrega solo está disponible para Cusco.';
  }
}

function renderResumenPago() {
  const r = carrito.resumen();
  refs.pagoLineas.replaceChildren(...carrito.lineas.map(({ producto, cantidad, importe }) =>
    h('li', {}, h('span', {}, `${cantidad} × ${producto.nombre}`), h('span', {}, formatearSoles(importe)))));

  const fila = (etiqueta, valor, clase = '') =>
    h('div', { class: clase }, h('dt', {}, etiqueta), h('dd', {}, valor));

  refs.pagoTotales.replaceChildren(
    fila('Subtotal', formatearSoles(r.subtotal)),
    r.descuento > 0 ? fila(`Cupón ${r.cuponActivo.codigo}`, formatearSoles(-r.descuento), 'descuento') : null,
    fila('Envío', r.envio === 0 ? 'Gratis' : formatearSoles(r.envio)),
    fila('Total', formatearSoles(r.total), 'resumen__total'),
  );
}

function reiniciarPago() {
  refs.pagoContenido.hidden = false;
  refs.pagoOk.hidden = true;
  refs.btnPagar.disabled = false;
  refs.btnPagar.dataset.cargando = 'false';
  refs.btnPagar.textContent = 'Confirmar pedido';
  refs.formPago.reset();
  $$('.error', refs.formPago).forEach(e => { e.textContent = ''; });
  $$('input', refs.formPago).forEach(i => { i.classList.remove('invalido'); i.removeAttribute('aria-invalid'); });
  $$('select[data-region]').forEach(s => { s.value = carrito.region; });
}

function abrirPago() {
  if (carrito.vacio) {
    avisos.mostrar('Tu carrito está vacío.', { tipo: 'aviso' });
    return;
  }
  cerrarCarrito();
  reiniciarPago();
  renderResumenPago();
  actualizarMetodos();
  refs.dlgPago.showModal();
}

function validarFormulario() {
  const campos = $$('input[name]', refs.formPago).filter(c => reglas[c.name]);
  // Se validan todos (no se corta en el primero) para marcar todos los errores de una vez
  const resultados = campos.map(c => ({ campo: c, ok: validarCampo(c) }));
  const terminos = refs.formPago.elements.terminos;
  $('#err-terminos').textContent = terminos.checked ? '' : 'Necesitamos que aceptes las condiciones para seguir.';

  const primerError = resultados.find(r => !r.ok)?.campo ?? (terminos.checked ? null : terminos);
  return primerError;
}

function enviarPedido(evento) {
  evento.preventDefault();

  const primerError = validarFormulario();
  if (primerError) {
    primerError.focus();
    avisos.mostrar('Revisa los campos marcados en rojo.', { tipo: 'error' });
    return;
  }

  const faltantes = carrito.faltantes();
  if (faltantes.length) {
    avisos.mostrar(`No alcanza el stock de: ${faltantes.join(', ')}. Ajusta tu carrito.`, { tipo: 'error', duracion: 6000 });
    return;
  }

  // Simulamos el tiempo que tardaría la pasarela
  refs.btnPagar.disabled = true;
  refs.btnPagar.dataset.cargando = 'true';
  refs.btnPagar.textContent = 'Procesando…';
  temporizadorPago = setTimeout(() => terminarPedido(new FormData(refs.formPago)), 1800);
}

function terminarPedido(datos) {
  temporizadorPago = null;
  const pedidos = almacen.leer(CLAVES.pedidos, []);
  const codigo = codigoPedido(new Set(pedidos.map(p => p.codigo)));
  const resumen = carrito.resumen();

  pedidos.push({
    codigo,
    fecha: new Date().toISOString(),
    cliente: { nombre: datos.get('nombre').trim(), email: datos.get('email').trim(), telefono: datos.get('telefono') },
    region: carrito.region,
    metodo: datos.get('metodo'),
    lineas: carrito.lineas.map(({ producto, cantidad }) => ({ id: producto.id, nombre: producto.nombre, cantidad, precio: producto.precioFinal })),
    total: resumen.total,
  });
  almacen.guardar(CLAVES.pedidos, pedidos);

  const primerNombre = datos.get('nombre').trim().split(/\s+/)[0];
  const total = resumen.total;
  const metodo = datos.get('metodo');

  carrito.confirmarCompra();
  renderCarrito();
  renderCatalogo();      // el stock cambió

  refs.okMensaje.textContent = metodo === 'contraentrega'
    ? `Gracias, ${primerNombre}. Prepara ${formatearSoles(total)} en efectivo para cuando llegue tu pedido.`
    : `Gracias, ${primerNombre}. Recibimos tu pedido por ${formatearSoles(total)} y te escribimos al correo con los pasos para el pago.`;
  refs.okCodigo.textContent = codigo;
  refs.pagoContenido.hidden = true;
  refs.pagoOk.hidden = false;
}


/* ============================================================
   9. Propagación de eventos (captura y burbujeo) con bitácora visible
   ============================================================ */

const bitacora = { activa: false, maximo: 14 };

function nombreDeNodo(nodo) {
  if (nodo === document) return 'document';
  if (!(nodo instanceof Element)) return String(nodo);
  const id = nodo.id ? `#${nodo.id}` : '';
  const clase = typeof nodo.className === 'string' && nodo.className.trim() ? '.' + nodo.className.trim().split(/\s+/)[0] : '';
  return `${nodo.localName}${id}${clase}`;
}

function anotar(fase, texto, extra = '') {
  const lista = refs.bitacoraLista;
  lista.append(h('li', { class: extra }, h('span', { class: `fase fase--${fase}` }, fase), h('span', {}, texto)));
  while (lista.children.length > bitacora.maximo) lista.firstElementChild.remove();
  refs.bitacora.scrollTop = refs.bitacora.scrollHeight;
}

function registrarFase(evento) {
  if (!bitacora.activa) return;
  if (refs.bitacora.contains(evento.target)) return;   // no anotar los clics de la propia bitácora

  // eventPhase: 1 = captura, 2 = en el objetivo, 3 = burbujeo
  const fase = evento.eventPhase === Event.CAPTURING_PHASE ? 'captura'
    : evento.eventPhase === Event.AT_TARGET ? 'objetivo' : 'burbuja';

  if (evento.currentTarget === document && fase === 'captura') {
    anotar('objetivo', `clic en ${nombreDeNodo(evento.target)}`, 'clic');
  }
  anotar(fase, nombreDeNodo(evento.currentTarget));
}

function conectarBitacora() {
  // El mismo manejador escucha en captura (true) y en burbujeo (false)
  const puntos = [document, refs.catalogo, refs.grid, refs.carrito, refs.panelCarrito];
  for (const nodo of puntos) {
    nodo.addEventListener('click', registrarFase, true);
    nodo.addEventListener('click', registrarFase, false);
  }

  refs.verPropagacion.addEventListener('change', () => {
    bitacora.activa = refs.verPropagacion.checked;
    refs.bitacora.hidden = !bitacora.activa;
    if (bitacora.activa) {
      refs.bitacoraLista.replaceChildren();
      anotar('objetivo', 'Haz clic en un producto o dentro del carrito', 'clic');
    }
  });
  refs.limpiarBitacora.addEventListener('click', () => refs.bitacoraLista.replaceChildren());
}


/* ============================================================
   10. Eventos
   ============================================================ */

function conectarEventos() {

  // --- Delegación: UN solo listener en el contenedor para todas las tarjetas. ---
  // El clic nace en el botón y "burbujea" hasta #grid, donde lo atendemos.
  refs.grid.addEventListener('click', evento => {
    const boton = evento.target.closest('[data-accion]');
    if (!boton) return;
    const id = boton.closest('[data-id]').dataset.id;

    switch (boton.dataset.accion) {
      case 'agregar':
        agregarAlCarrito(id);
        break;
      case 'detalle':
        abrirDetalle(id);
        break;
      case 'fav': {
        alternarFavorito(id);
        const activo = favoritos.has(id);
        boton.setAttribute('aria-pressed', String(activo));
        boton.setAttribute('aria-label', `${activo ? 'Quitar de' : 'Guardar en'} favoritos: ${catalogo.get(id).nombre}`);
        break;
      }
    }
  });

  // Líneas del carrito: también delegado
  refs.lineas.addEventListener('click', evento => {
    const boton = evento.target.closest('[data-accion]');
    if (!boton || boton.disabled) return;
    const id = boton.closest('[data-id]').dataset.id;
    const actual = carrito.cantidadDe(id);

    switch (boton.dataset.accion) {
      case 'mas':
        agregarAlCarrito(id);
        break;
      case 'menos':
        if (actual <= 1) quitarLinea(id);
        else { carrito.fijar(id, actual - 1); renderCarrito(); }
        break;
      case 'quitar':
        quitarLinea(id);
        break;
    }
  });

  // --- Carrito: abrir y cerrar ---
  refs.btnCarrito.addEventListener('click', abrirCarrito);
  refs.cerrarCarrito.addEventListener('click', cerrarCarrito);
  // Si el clic llega al fondo oscuro, cerramos...
  refs.carrito.addEventListener('click', cerrarCarrito);
  // ...pero un clic DENTRO del panel no debe subir hasta el fondo, así que lo frenamos acá.
  // (Los botones del panel igual funcionan: sus listeners están más abajo en el árbol.)
  refs.panelCarrito.addEventListener('click', evento => evento.stopPropagation());

  refs.formCupon.addEventListener('submit', evento => {
    evento.preventDefault();
    intentarCupon(refs.codigoCupon.value);
  });
  refs.codigoCupon.addEventListener('input', () => {
    refs.codigoCupon.value = refs.codigoCupon.value.toUpperCase();
  });
  refs.vaciarCarrito.addEventListener('click', vaciarTodo);
  refs.irPagar.addEventListener('click', abrirPago);

  // La región vive en dos selects (carrito y checkout); cualquiera cambia a los dos
  for (const select of $$('select[data-region]')) {
    select.addEventListener('change', () => {
      carrito.region = select.value;
      $$('select[data-region]').forEach(s => { s.value = carrito.region; });
      renderCarrito();
      if (refs.dlgPago.open) { renderResumenPago(); actualizarMetodos(); }
    });
  }

  // --- Filtros del catálogo ---
  refs.chips.addEventListener('click', evento => {
    const chip = evento.target.closest('.chip');
    if (!chip) return;
    estado.categoria = chip.dataset.categoria;
    $$('.chip', refs.chips).forEach(c => c.setAttribute('aria-pressed', String(c === chip)));
    renderCatalogo();
  });
  refs.orden.addEventListener('change', () => { estado.orden = refs.orden.value; renderCatalogo(); });
  refs.precioMax.addEventListener('input', () => {
    estado.precioMax = Number(refs.precioMax.value);
    refs.salidaPrecio.textContent = formatearSoles(estado.precioMax, { decimales: 0 });
    renderCatalogo();
  });
  refs.soloOfertas.addEventListener('change', () => { estado.soloOfertas = refs.soloOfertas.checked; renderCatalogo(); });
  refs.soloFavs.addEventListener('click', () => {
    estado.soloFavs = !estado.soloFavs;
    renderFavoritos();
    renderCatalogo();
  });
  refs.limpiarFiltros.addEventListener('click', () => {
    Object.assign(estado, { texto: '', categoria: 'Todo', orden: 'relevancia', precioMax: PRECIO_TOPE, soloOfertas: false, soloFavs: false });
    refs.buscar.value = '';
    refs.orden.value = 'relevancia';
    refs.precioMax.value = PRECIO_TOPE;
    refs.salidaPrecio.textContent = formatearSoles(PRECIO_TOPE, { decimales: 0 });
    refs.soloOfertas.checked = false;
    renderChips();
    renderFavoritos();
    renderCatalogo();
  });

  // --- Búsqueda: teclado, foco y sugerencias ---
  const buscarConRetraso = esperar(220, texto => {
    estado.texto = normalizar(texto);
    renderCatalogo();
  });

  // keyup + input: buscamos mientras escribe, pero sin disparar un render por cada tecla
  refs.buscar.addEventListener('input', () => {
    buscarConRetraso(refs.buscar.value);
    renderSugerencias();
  });

  // focusin/focusout (a diferencia de focus/blur) burbujean, así que basta un listener en el <form>
  refs.formBuscar.addEventListener('focusin', evento => {
    refs.formBuscar.classList.add('enfocado');
    // si el foco cayó en una sugerencia no la repintamos, o se destruiría el botón que tiene el foco
    if (evento.target === refs.buscar) renderSugerencias();
    refs.sugerencias.hidden = false;
  });
  refs.formBuscar.addEventListener('focusout', evento => {
    // si el foco se va a un elemento de adentro (una sugerencia), no cerramos
    if (refs.formBuscar.contains(evento.relatedTarget)) return;
    refs.formBuscar.classList.remove('enfocado');
    refs.sugerencias.hidden = true;
  });

  // mousedown con preventDefault: el input no pierde el foco al clicar una sugerencia
  refs.sugerencias.addEventListener('mousedown', evento => evento.preventDefault());
  refs.sugerencias.addEventListener('click', evento => {
    const item = evento.target.closest('.sugerencia');
    if (!item) return;
    aplicarBusqueda(item.dataset.valor);
    recordarBusqueda(item.dataset.valor);
    refs.sugerencias.hidden = true;
    refs.catalogo.scrollIntoView({ behavior: 'smooth' });
  });

  refs.formBuscar.addEventListener('submit', evento => {
    evento.preventDefault();
    aplicarBusqueda(refs.buscar.value);
    recordarBusqueda(refs.buscar.value);
    refs.sugerencias.hidden = true;
    refs.buscar.blur();
    refs.catalogo.scrollIntoView({ behavior: 'smooth' });
  });

  // Flechas para moverse entre sugerencias
  refs.formBuscar.addEventListener('keydown', evento => {
    if (evento.key !== 'ArrowDown' && evento.key !== 'ArrowUp') return;
    const items = $$('.sugerencia', refs.sugerencias);
    if (!items.length) return;
    evento.preventDefault();
    const actual = items.indexOf(document.activeElement);
    let siguiente = evento.key === 'ArrowDown' ? actual + 1 : actual - 1;
    if (siguiente >= items.length) siguiente = 0;
    if (siguiente < 0) { refs.buscar.focus(); return; }
    items[siguiente].focus();
  });

  // --- Teclado global ---
  document.addEventListener('keydown', evento => {
    const escribiendo = evento.target.matches('input, textarea, select');
    const conModificador = evento.ctrlKey || evento.metaKey || evento.altKey;

    switch (evento.key) {
      case '/':
        if (!escribiendo) { evento.preventDefault(); refs.buscar.focus(); }
        break;
      case 'c':
      case 'C':
        if (!escribiendo && !conModificador && !document.querySelector('dialog[open]')) alternarCarrito();
        break;
      case 'Escape':
        // los <dialog> ya se cierran solos con Esc; esto cubre el carrito y el buscador
        if (carritoAbierto()) cerrarCarrito();
        else if (document.activeElement === refs.buscar) refs.buscar.blur();
        break;
    }
  });

  // --- Scroll: barra de progreso, cabecera compacta y botón de subir ---
  // requestAnimationFrame para no hacer cuentas más veces que cuadros pintados
  let esperandoFrame = false;
  window.addEventListener('scroll', () => {
    if (esperandoFrame) return;
    esperandoFrame = true;
    requestAnimationFrame(() => {
      const recorrido = window.scrollY;
      const total = document.documentElement.scrollHeight - window.innerHeight;
      refs.progresoScroll.style.transform = `scaleX(${total > 0 ? recorrido / total : 0})`;
      refs.cabecera.classList.toggle('compacta', recorrido > 40);
      refs.subir.hidden = recorrido < 700;
      esperandoFrame = false;
    });
  }, { passive: true });

  refs.subir.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  // animationend: apenas termina el saltito del contador, le quitamos la clase
  refs.badge.addEventListener('animationend', () => refs.badge.classList.remove('salta'));

  // --- Diálogos ---
  for (const dialogo of [refs.dlgDetalle, refs.dlgPago]) {
    // clic en el fondo (el propio <dialog>) cierra; los hijos ocupan todo el cuadro, así que no se confunde
    dialogo.addEventListener('click', evento => {
      if (evento.target === dialogo) dialogo.close();
    });
    dialogo.addEventListener('click', evento => {
      if (evento.target.closest('[data-cerrar-dialogo]')) dialogo.close();
    });
  }
  refs.dlgPago.addEventListener('close', () => {
    if (temporizadorPago !== null) { clearTimeout(temporizadorPago); temporizadorPago = null; }
  });

  // --- Formulario de pago ---
  refs.formPago.addEventListener('submit', enviarPedido);

  // blur de cada campo (focusout burbujea): validamos al salir, no mientras escribe
  refs.formPago.addEventListener('focusout', evento => {
    if (evento.target.matches('input[name]')) validarCampo(evento.target);
  });
  // y apenas se vuelve a escribir en un campo con error, se limpia
  refs.formPago.addEventListener('input', evento => {
    const campo = evento.target;
    if (campo.name in LARGOS_NUMERICOS) {
      // solo dígitos y con tope; lo hacemos a mano (y no con maxlength) para que un pegado con letras no se corte raro
      campo.value = campo.value.replace(/\D/g, '').slice(0, LARGOS_NUMERICOS[campo.name]);
    }
    if (campo.classList.contains('invalido')) validarCampo(campo);
    if (campo.name === 'terminos' && campo.checked) $('#err-terminos').textContent = '';
  });
  refs.formPago.addEventListener('change', evento => {
    if (evento.target.name === 'metodo') actualizarMetodos();
  });

  // --- Cupón del día ---
  refs.copiarRelampago.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText('RELAMPAGO');
      avisos.mostrar('Copiamos RELAMPAGO. Pégalo en tu carrito.', { tipo: 'ok' });
    } catch (error) {
      avisos.mostrar('Tu cupón es RELAMPAGO (cópialo a mano).', { tipo: 'aviso' });
    }
  });
}


/* ============================================================
   11. Arranque (eventos de carga)
   ============================================================ */

// DOMContentLoaded: el HTML ya está listo, armamos todo
document.addEventListener('DOMContentLoaded', () => {
  for (const id of IDS) refs[id] = document.getElementById(id);
  avisos = new Notificador(refs.toasts);

  // restauramos lo que dejó la persona en su visita anterior
  carrito.importar(almacen.leer(CLAVES.carrito, {}));

  refs.precioMax.max = PRECIO_TOPE;
  refs.precioMax.value = PRECIO_TOPE;
  refs.salidaPrecio.textContent = formatearSoles(PRECIO_TOPE, { decimales: 0 });

  // la ilustración grande de la portada reutiliza el generador de arte
  refs.arteHero.innerHTML = crearArte({
    nombre: 'Guarda andina', categoria: 'Packs', motivo: 'chakana', paleta: ['#b8472a', '#f6e7c1', '#1f7a74'],
  });

  llenarRegiones();
  renderChips();
  renderFavoritos();
  renderCatalogo();
  renderCarrito();
  conectarEventos();
  conectarBitacora();
  iniciarRelampago();

  // para los curiosos que abran la consola
  window.chaski = { catalogo, carrito, CUPONES };
});

// load: esperamos a que terminen de cargar estilos e imágenes para sacar la pantalla de carga
window.addEventListener('load', () => {
  setTimeout(() => {
    refs.pantallaCarga.classList.add('oculta');
    const guardados = carrito.cantidadTotal;
    avisos.mostrar(
      guardados
        ? `Qué bueno verte de nuevo. Tu carrito sigue con ${guardados} ${guardados === 1 ? 'producto' : 'productos'}.`
        : `Bienvenido a ${NOMBRE_TIENDA}. Prueba el cupón CUSCO10.`,
      { tipo: 'info', duracion: 4200 },
    );
  }, 650);
});
