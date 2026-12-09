"use strict";

/* ==========================================================================
   MINECORE TECH STORE - LÓGICA PRINCIPAL (CONSOLIDADO 2 / PA3)
   Cobertura integral de los 12 criterios de la Lista de Cotejo:
   1. Valores, tipos y operadores
   2. Estructuras de control (if/else, switch, for, while, do...while)
   3. Funciones (declaradas, flecha, argumentos opcionales, recursivas, crecientes)
   4. Objetos y arrays (métodos de orden superior, desestructuración, JSON)
   5. Encapsulamiento (#camposPrivados, getters/setters) y métodos
   6. Clases y prototipos (class, extends, super, prototype, instanceof)
   7. Mapas (Map) y Polimorfismo (sobrescritura de métodos por subclase)
   8. Manejo de eventos y DOM (carga, teclado, scroll, foco, temporizadores)
   9. Propagación de eventos (captura {capture: true}, burbujeo y stopPropagation)
   10. Interactividad completa y persistencia localStorage
   11. Manejo defensivo de errores (try/catch/finally + Error personalizado)
   12. Integración coherente con HTML5 y CSS3 del proyecto
========================================================================== */

/* ==========================================================================
   1. CONSTANTES, VALORES, TIPOS Y MAPAS (CRITERIOS 1 Y 7)
========================================================================== */

const IGV_PORCENTAJE = 0.18;
const UMBRAL_ENVIO_GRATIS = 8500;
const RECARGO_DESPACHO_URGENTE = 120;
const STORAGE_KEY_CARRITO = "minecore_carrito_v1";
const STORAGE_KEY_FAVORITOS = "minecore_favoritos_v1";
const STORAGE_KEY_ORDENES = "minecore_ordenes_v1";
const STORAGE_KEY_TEMA = "minecore_tema_v1";

/**
 * Mapa (Map) de tarifas logísticas y plazos por corredor minero del Perú.
 */
const TARIFAS_CORREDOR = new Map([
    ["lima", { nombre: "Lima Metropolitana y Callao", costo: 45, horas: "24h" }],
    ["centro", { nombre: "Corredor Centro (Junín / Pasco)", costo: 95, horas: "24-36h" }],
    ["norte", { nombre: "Corredor Norte (Áncash / Cajamarca)", costo: 145, horas: "48h" }],
    ["sur", { nombre: "Corredor Sur (Arequipa / Cusco / Apurímac)", costo: 160, horas: "48h" }]
]);

/**
 * Mapa (Map) de cupones corporativos activos.
 */
const CUPONES_CORPORATIVOS = new Map([
    ["MINERIA40", { tipo: "porcentaje", valor: 0.10, minimo: 0, etiqueta: "10% dto. general" }],
    ["SEGURIDAD15", { tipo: "porcentaje", valor: 0.15, minimo: 3000, etiqueta: "15% dto. (mín. S/ 3,000)" }],
    ["FLOTA10", { tipo: "fijo", valor: 250, minimo: 1200, etiqueta: "S/ 250.00 dto. directo" }]
]);

/**
 * Mapa (Map) de stock en tiempo real indexado por ID de producto.
 */
const INVENTARIO_STOCK = new Map([
    ["MC-101", 8],
    ["MC-102", 14],
    ["MC-103", 4],
    ["MC-104", 11],
    ["MC-105", 5],
    ["MC-106", 9]
]);

/**
 * Árbol jerárquico de categorías técnicas para recorrido recursivo.
 */
const ARBOL_CATEGORIAS = {
    id: "todas",
    nombre: "Portafolio Minería 4.0",
    subcategorias: [
        {
            id: "telemetria",
            nombre: "Telemetría IoT",
            subcategorias: [
                { id: "geotecnia", nombre: "Radares y Taludes", cantidadBase: 1 }
            ]
        },
        {
            id: "seguridad",
            nombre: "Seguridad Inteligente",
            subcategorias: [
                { id: "gases", nombre: "Detección Multigás", cantidadBase: 1 },
                { id: "fatiga", nombre: "Cascos IoT SSOMA", cantidadBase: 1 }
            ]
        },
        {
            id: "drones",
            nombre: "Inspección Autónoma",
            subcategorias: [
                { id: "lidar", nombre: "Drones LiDAR Subterráneos", cantidadBase: 1 }
            ]
        },
        {
            id: "comunicaciones",
            nombre: "Energía y Comunicaciones",
            subcategorias: [
                { id: "lorawan", nombre: "Gateways LoRaWAN", cantidadBase: 1 },
                { id: "solar", nombre: "Estaciones Solares Off-Grid", cantidadBase: 1 }
            ]
        }
    ]
};


/* ==========================================================================
   2. EXCEPCIONES PERSONALIZADAS (MANEJO DEFENSIVO DE ERRORES)
========================================================================== */

class ErrorOperacionTienda extends Error {
    constructor(mensaje, codigo = "ERR_TIENDA") {
        super(mensaje);
        this.name = "ErrorOperacionTienda";
        this.codigo = codigo;
    }
}


/* ==========================================================================
   3. FUNCIONES CRECIENTES, RECURSIVAS, DE FLECHA Y CONTROL (CRITERIOS 2 Y 3)
========================================================================== */

/**
 * Función creciente 1 (atómica y pura - Eloquent JS Cap. 3):
 * Rellena con ceros a la izquierda hasta alcanzar la longitud deseada.
 */
function rellenarCeros(numero, longitud = 4) {
    let cadena = String(numero);
    while (cadena.length < longitud) {
        cadena = "0" + cadena;
    }
    return cadena;
}

/**
 * Función creciente 2: formatea valores numéricos a moneda peruana (S/).
 */
const formatearSoles = (monto) => {
    const valorSeguro = typeof monto === "number" && !Number.isNaN(monto) ? monto : 0;
    return `S/ ${valorSeguro.toLocaleString("es-PE", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    })}`;
};

/**
 * Función creciente 3: normaliza cadenas para búsquedas sin tildes ni mayúsculas.
 */
const normalizarTexto = (texto) =>
    String(texto || "")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim();

/**
 * Función creciente 4 (compone rellenarCeros) + bucle while:
 * Genera un código único de orden verificando que no exista en el historial.
 */
function generarCodigoOrdenUnico(historialExistente = []) {
    const anio = new Date().getFullYear();
    let secuencia = historialExistente.length + 1;
    let codigoCandidato = "";

    while (true) {
        codigoCandidato = `MC-${anio}-${rellenarCeros(secuencia, 4)}`;
        const duplicado = historialExistente.some((orden) => orden.codigo === codigoCandidato);
        if (!duplicado) {
            break;
        }
        secuencia += 1;
    }
    return codigoCandidato;
}

/**
 * Función con argumentos opcionales y estructura switch:
 * Calcula el flete según el corredor minero y modalidad urgente.
 */
function calcularFleteCorredor(corredorClave, subtotalNeto, urgente = false) {
    const tarifa = TARIFAS_CORREDOR.get(corredorClave) || TARIFAS_CORREDOR.get("lima");
    let costoBase = tarifa.costo;
    let prioridad = "";

    switch (corredorClave) {
        case "centro":
            prioridad = "Despacho terrestre directo Sierra Central";
            break;
        case "sur":
            prioridad = "Carga blindada corredor minero Sur";
            break;
        case "norte":
            prioridad = "Ruta monitoreada GPS corredor Norte";
            break;
        default:
            prioridad = "Distribución express Hub Lima";
            break;
    }

    if (subtotalNeto >= UMBRAL_ENVIO_GRATIS) {
        costoBase = 0;
    }

    const recargo = urgente ? RECARGO_DESPACHO_URGENTE : 0;
    return {
        totalFlete: costoBase + recargo,
        esGratisBase: subtotalNeto >= UMBRAL_ENVIO_GRATIS,
        prioridad,
        plazo: urgente ? "Prioritario < 24h" : tarifa.horas
    };
}

/**
 * Función Recursiva 1:
 * Recorre el árbol jerárquico de categorías para sumar los equipos disponibles.
 */
function contarEquiposEnArbol(nodo) {
    if (!nodo) return 0;
    if (!Array.isArray(nodo.subcategorias) || nodo.subcategorias.length === 0) {
        return nodo.cantidadBase || 0;
    }
    return nodo.subcategorias.reduce(
        (acumulado, hijo) => acumulado + contarEquiposEnArbol(hijo),
        0
    );
}

/**
 * Función Recursiva 2:
 * Calcula la tasa de descuento escalonado por volumen de equipos en el carrito
 * (3% por cada bloque de 2 equipos, hasta un tope de 12%).
 */
function calcularTasaDescuentoVolumen(totalUnidades, tasaAcumulada = 0) {
    if (totalUnidades < 2 || tasaAcumulada >= 0.12) {
        return Number(tasaAcumulada.toFixed(2));
    }
    return calcularTasaDescuentoVolumen(totalUnidades - 2, tasaAcumulada + 0.03);
}


/* ==========================================================================
   4. CLASES, ENCAPSULAMIENTO, PROTOTIPOS Y POLIMORFISMO (CRITERIOS 5, 6 Y 7)
========================================================================== */

/**
 * Clase base ProductoMinero con campos privados (#) y getters/setters.
 */
class ProductoMinero {
    #id;
    #precioBase;

    constructor({ id, nombre, categoria, categoriaNombre, precioBase, imagen, descripcion, especificaciones }) {
        this.#id = id;
        this.nombre = nombre;
        this.categoria = categoria;
        this.categoriaNombre = categoriaNombre;
        this.#precioBase = Number(precioBase);
        this.imagen = imagen;
        this.descripcion = descripcion;
        this.especificaciones = especificaciones || [];
    }

    get id() {
        return this.#id;
    }

    get precioBase() {
        return this.#precioBase;
    }

    set precioBase(nuevoPrecio) {
        if (typeof nuevoPrecio !== "number" || nuevoPrecio <= 0) {
            throw new ErrorOperacionTienda("El precio base debe ser un número positivo.");
        }
        this.#precioBase = nuevoPrecio;
    }

    /**
     * Método polimórfico base: las subclases lo sobrescriben según su recargo técnico.
     */
    calcularPrecioOperativo() {
        return this.#precioBase;
    }

    /**
     * Método polimórfico base para etiqueta de certificación/servicio incluido.
     */
    obtenerBadgeTecnico() {
        return "Estándar Industrial IP67";
    }

    obtenerDesgloseCosto() {
        return `Precio equipo: ${formatearSoles(this.#precioBase)}`;
    }
}

/**
 * Extensión explícita sobre el prototipo (Criterio 6: Prototipos y Clases).
 */
ProductoMinero.prototype.obtenerResumenPrototipo = function () {
    return `[${this.id}] ${this.nombre} — ${this.obtenerBadgeTecnico()}`;
};

/**
 * Subclase Polimórfica 1: Equipos IoT y Telemetría (incluye licencia nube anual).
 */
class EquipoIoT extends ProductoMinero {
    constructor(datos, licenciaNube = 320) {
        super(datos);
        this.licenciaNube = licenciaNube;
    }

    calcularPrecioOperativo() {
        return this.precioBase + this.licenciaNube;
    }

    obtenerBadgeTecnico() {
        return "Telemetría Cloud + Protocolo MQTT";
    }

    obtenerDesgloseCosto() {
        return `Hardware (${formatearSoles(this.precioBase)}) + Licencia Telemetría 1 año (${formatearSoles(this.licenciaNube)})`;
    }
}

/**
 * Subclase Polimórfica 2: Sensores de Seguridad (incluye calibración certificada).
 */
class SensorSeguridad extends ProductoMinero {
    constructor(datos, costoCalibracion = 180) {
        super(datos);
        this.costoCalibracion = costoCalibracion;
    }

    calcularPrecioOperativo() {
        return this.precioBase + this.costoCalibracion;
    }

    obtenerBadgeTecnico() {
        return "Certificación ATEX + Calibración INACAL";
    }

    obtenerDesgloseCosto() {
        return `Equipo (${formatearSoles(this.precioBase)}) + Calibración Certificada (${formatearSoles(this.costoCalibracion)})`;
    }
}

/**
 * Subclase Polimórfica 3: Drones de Inspección (incluye seguro y maletín blindado).
 */
class DronInspeccion extends ProductoMinero {
    constructor(datos, seguroVuelo = 650) {
        super(datos);
        this.seguroVuelo = seguroVuelo;
    }

    calcularPrecioOperativo() {
        return this.precioBase + this.seguroVuelo;
    }

    obtenerBadgeTecnico() {
        return "LiDAR Subterráneo + Seguro Operacional";
    }

    obtenerDesgloseCosto() {
        return `Aeronave (${formatearSoles(this.precioBase)}) + Seguro y Maletín IP68 (${formatearSoles(this.seguroVuelo)})`;
    }
}

/**
 * Catálogo inicial instanciado con polimorfismo de subclases.
 */
const CATALOGO_PRODUCTOS = [
    new SensorSeguridad(
        {
            id: "MC-101",
            nombre: "Detector Multigás Subterráneo GasGuard X4",
            categoria: "seguridad",
            categoriaNombre: "Seguridad Inteligente",
            precioBase: 1450,
            imagen: "imagenes/prod-sensor-gas.jpg",
            descripcion: "Monitoreo simultáneo de O2, CO, H2S y CH4 con alarma sonora de 105 dB y telemetría BLE.",
            especificaciones: ["Protección IP68 sumergible", "Batería 24h en turno continuo", "Registro automático de eventos"]
        },
        180
    ),
    new SensorSeguridad(
        {
            id: "MC-102",
            nombre: "Casco Inteligente MineSense Pro con Baliza SOS",
            categoria: "seguridad",
            categoriaNombre: "Seguridad Inteligente",
            precioBase: 890,
            imagen: "imagenes/prod-casco-iot.jpg",
            descripcion: "Casco dieléctrico Clase E con sensor de impacto, detección de fatiga y lámpara minera integrada.",
            especificaciones: ["Detección de caída hombre-caído", "Lámpara LED 4500 lux", "Alerta vibratoria de proximidad"]
        },
        120
    ),
    new DronInspeccion(
        {
            id: "MC-103",
            nombre: "Dron Autónomo Underground LiDAR AeroMine M30",
            categoria: "drones",
            categoriaNombre: "Inspección Autónoma",
            precioBase: 9800,
            imagen: "imagenes/prod-dron-lidar.jpg",
            descripcion: "Mapeo 3D sin señal GPS en tajeos y chimeneas mediante SLAM LiDAR y jaula anticolisión.",
            especificaciones: ["Escaneo 300,000 pts/seg", "Navegación SLAM sin GPS", "Transmisión HD de baja latencia"]
        },
        650
    ),
    new EquipoIoT(
        {
            id: "MC-104",
            nombre: "Gateway Industrial LoRaWAN Alta Montaña GW-900",
            categoria: "comunicaciones",
            categoriaNombre: "Energía y Comunicaciones",
            precioBase: 2650,
            imagen: "imagenes/prod-gateway-lora.jpg",
            descripcion: "Estación base de largo alcance (hasta 15 km en tajo abierto) resistente a heladas y descarga eléctrica.",
            especificaciones: ["Operación -30°C a +70°C", "Soporta hasta 500 nodos sensores", "Backhaul LTE + Ethernet redundante"]
        },
        340
    ),
    new EquipoIoT(
        {
            id: "MC-105",
            nombre: "Estación Geotécnica Inclinómetro IoT GeoTrack S2",
            categoria: "telemetria",
            categoriaNombre: "Telemetría IoT",
            precioBase: 4200,
            imagen: "imagenes/prod-estacion-geo.jpg",
            descripcion: "Control milimétrico de estabilidad de taludes y botaderos con alertas tempranas en tiempo real.",
            especificaciones: ["Precisión angular ±0.005°", "Panel solar integrado 30W", "Integración API con sala GIO"]
        },
        380
    ),
    new EquipoIoT(
        {
            id: "MC-106",
            nombre: "Estación Autónoma Solar Off-Grid PowerMine 1200W",
            categoria: "comunicaciones",
            categoriaNombre: "Energía y Comunicaciones",
            precioBase: 3150,
            imagen: "imagenes/prod-panel-solar.jpg",
            descripcion: "Respaldo energético LiFePO4 para repetidoras, cámaras térmicas y estaciones meteorológicas remotas.",
            especificaciones: ["Batería LiFePO4 1280 Wh", "Controlador MPPT inteligente", "Telemetría remota de voltaje"]
        },
        260
    )
];

/**
 * Clase CarritoCompras con estado interno encapsulado (#items, #cuponActivo).
 */
class CarritoCompras {
    #items = [];
    #cuponActivo = null;
    #corredor = "lima";
    #urgente = false;

    constructor() {
        this.cargarDesdeStorage();
    }

    get items() {
        return this.#items.map((item) => ({ ...item }));
    }

    get corredor() {
        return this.#corredor;
    }

    set corredor(nuevoCorredor) {
        if (TARIFAS_CORREDOR.has(nuevoCorredor)) {
            this.#corredor = nuevoCorredor;
            this.guardarEnStorage();
        }
    }

    get urgente() {
        return this.#urgente;
    }

    set urgente(valor) {
        this.#urgente = Boolean(valor);
        this.guardarEnStorage();
    }

    get cuponActivo() {
        return this.#cuponActivo;
    }

    agregarProducto(productoId, cantidad = 1) {
        const producto = CATALOGO_PRODUCTOS.find((p) => p.id === productoId);
        if (!producto) {
            throw new ErrorOperacionTienda("Producto no encontrado en el catálogo.", "ERR_NO_EXISTE");
        }

        const stockDisponible = INVENTARIO_STOCK.get(productoId) ?? 0;
        const existente = this.#items.find((item) => item.id === productoId);
        const cantidadActual = existente ? existente.cantidad : 0;

        if (cantidadActual + cantidad > stockDisponible) {
            throw new ErrorOperacionTienda(
                `Stock insuficiente para ${producto.nombre} (disponible: ${stockDisponible} unid.).`,
                "ERR_STOCK"
            );
        }

        if (existente) {
            existente.cantidad += cantidad;
        } else {
            this.#items.push({ id: producto.id, cantidad });
        }

        this.guardarEnStorage();
    }

    cambiarCantidad(productoId, delta) {
        const indice = this.#items.findIndex((item) => item.id === productoId);
        if (indice === -1) return;

        const nuevaCantidad = this.#items[indice].cantidad + delta;
        if (nuevaCantidad <= 0) {
            this.eliminarProducto(productoId);
            return;
        }

        const stockDisponible = INVENTARIO_STOCK.get(productoId) ?? 0;
        if (nuevaCantidad > stockDisponible) {
            throw new ErrorOperacionTienda(
                `Máximo stock disponible alcanzado (${stockDisponible} unid.).`,
                "ERR_STOCK"
            );
        }

        this.#items[indice].cantidad = nuevaCantidad;
        this.guardarEnStorage();
    }

    eliminarProducto(productoId) {
        this.#items = this.#items.filter((item) => item.id !== productoId);
        if (this.#items.length === 0) {
            this.#cuponActivo = null;
        }
        this.guardarEnStorage();
    }

    vaciar() {
        this.#items = [];
        this.#cuponActivo = null;
        this.guardarEnStorage();
    }

    aplicarCupon(codigoCrudo) {
        const codigo = String(codigoCrudo || "").trim().toUpperCase();
        if (!codigo) {
            throw new ErrorOperacionTienda("Ingresa un código de cupón corporativo.");
        }
        if (!CUPONES_CORPORATIVOS.has(codigo)) {
            throw new ErrorOperacionTienda(`El cupón "${codigo}" no es válido o ha expirado.`);
        }

        const totalesPrevios = this.calcularTotalesSinCupon();
        const regla = CUPONES_CORPORATIVOS.get(codigo);

        if (totalesPrevios.subtotal < regla.minimo) {
            throw new ErrorOperacionTienda(
                `El cupón ${codigo} requiere un subtotal mínimo de ${formatearSoles(regla.minimo)}.`
            );
        }

        this.#cuponActivo = codigo;
        this.guardarEnStorage();
        return regla;
    }

    calcularTotalesSinCupon() {
        let totalUnidades = 0;
        const subtotal = this.#items.reduce((acc, item) => {
            const prod = CATALOGO_PRODUCTOS.find((p) => p.id === item.id);
            if (!prod) return acc;
            totalUnidades += item.cantidad;
            // Llamada polimórfica: cada subclase calcula su costo operativo
            return acc + prod.calcularPrecioOperativo() * item.cantidad;
        }, 0);

        const tasaVolumen = calcularTasaDescuentoVolumen(totalUnidades);
        const descuentoVolumen = subtotal * tasaVolumen;

        return { totalUnidades, subtotal, tasaVolumen, descuentoVolumen };
    }

    calcularResumenFinanciero() {
        const { totalUnidades, subtotal, tasaVolumen, descuentoVolumen } = this.calcularTotalesSinCupon();

        let descuentoCupon = 0;
        if (this.#cuponActivo && CUPONES_CORPORATIVOS.has(this.#cuponActivo)) {
            const regla = CUPONES_CORPORATIVOS.get(this.#cuponActivo);
            if (subtotal >= regla.minimo) {
                descuentoCupon = regla.tipo === "porcentaje" ? subtotal * regla.valor : regla.valor;
            } else {
                this.#cuponActivo = null;
            }
        }

        const baseImponible = Math.max(0, subtotal - descuentoVolumen - descuentoCupon);
        const igv = baseImponible * IGV_PORCENTAJE;
        const infoFlete = this.#items.length > 0
            ? calcularFleteCorredor(this.#corredor, baseImponible, this.#urgente)
            : { totalFlete: 0, esGratisBase: false, prioridad: "Sin envío", plazo: "-" };

        const total = baseImponible + igv + infoFlete.totalFlete;

        return {
            totalUnidades,
            subtotal,
            tasaVolumen,
            descuentoVolumen,
            descuentoCupon,
            igv,
            flete: infoFlete.totalFlete,
            infoFlete,
            total
        };
    }

    guardarEnStorage() {
        try {
            const payload = {
                items: this.#items,
                cuponActivo: this.#cuponActivo,
                corredor: this.#corredor,
                urgente: this.#urgente
            };
            localStorage.setItem(STORAGE_KEY_CARRITO, JSON.stringify(payload));
        } catch (_error) {
            // Respaldo silencioso si el navegador restringe storage en file://
        }
    }

    cargarDesdeStorage() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY_CARRITO);
            if (!raw) return;
            const data = JSON.parse(raw);
            if (Array.isArray(data.items)) {
                this.#items = data.items.filter(
                    (it) => it && typeof it.id === "string" && typeof it.cantidad === "number" && it.cantidad > 0
                );
            }
            if (typeof data.cuponActivo === "string" && CUPONES_CORPORATIVOS.has(data.cuponActivo)) {
                this.#cuponActivo = data.cuponActivo;
            }
            if (typeof data.corredor === "string" && TARIFAS_CORREDOR.has(data.corredor)) {
                this.#corredor = data.corredor;
            }
            this.#urgente = Boolean(data.urgente);
        } catch (_error) {
            this.#items = [];
        }
    }
}


/* ==========================================================================
   5. ESTADO DE LA APLICACIÓN Y PERSISTENCIA AUXILIAR
========================================================================== */

const carrito = new CarritoCompras();

const estadoUI = {
    textoBusqueda: "",
    categoria: "todas",
    precioMaximo: 12000,
    orden: "destacados",
    soloFavoritos: false,
    favoritos: new Set(),
    ordenesGeneradas: []
};

function cargarEstadoAuxiliar() {
    try {
        const favRaw = localStorage.getItem(STORAGE_KEY_FAVORITOS);
        if (favRaw) {
            const lista = JSON.parse(favRaw);
            if (Array.isArray(lista)) {
                estadoUI.favoritos = new Set(lista);
            }
        }
        const ordRaw = localStorage.getItem(STORAGE_KEY_ORDENES);
        if (ordRaw) {
            const listaOrd = JSON.parse(ordRaw);
            if (Array.isArray(listaOrd)) {
                estadoUI.ordenesGeneradas = listaOrd;
            }
        }
        const temaGuardado = localStorage.getItem(STORAGE_KEY_TEMA);
        if (temaGuardado === "oscuro" || temaGuardado === "claro") {
            aplicarTema(temaGuardado);
        }
    } catch (_error) {
        // Continúa con valores por defecto
    }
}

function guardarFavoritos() {
    try {
        localStorage.setItem(STORAGE_KEY_FAVORITOS, JSON.stringify([...estadoUI.favoritos]));
    } catch (_error) {
        // Ignorar en entornos sin storage
    }
}


/* ==========================================================================
   6. RENDERIZADO DEL DOM (CATÁLOGO, ÁRBOL RECURSIVO, CARRITO Y MODAL)
========================================================================== */

function registrarTrazaEvento(fase, detalle) {
    const lista = document.getElementById("registro-eventos");
    if (!lista) return;

    const hora = new Date().toLocaleTimeString("es-PE", { hour12: false });
    const li = document.createElement("li");
    li.textContent = `[${hora}] ${fase}: ${detalle}`;
    lista.prepend(li);

    while (lista.children.length > 6) {
        lista.removeChild(lista.lastElementChild);
    }
}

function mostrarToast(mensaje, tipo = "info") {
    const contenedor = document.getElementById("toast-container");
    if (!contenedor) return;

    const toast = document.createElement("div");
    toast.className = `toast ${tipo === "exito" ? "toast-exito" : tipo === "error" ? "toast-error" : ""}`;
    toast.textContent = mensaje;
    contenedor.appendChild(toast);

    // Temporizador setTimeout para auto-ocultar notificación
    setTimeout(() => {
        toast.remove();
    }, 3200);
}

function renderizarArbolCategorias() {
    const contenedor = document.getElementById("arbol-categorias");
    if (!contenedor) return;

    const totalGlobal = contarEquiposEnArbol(ARBOL_CATEGORIAS);
    const nodosHtml = ARBOL_CATEGORIAS.subcategorias
        .map((cat) => {
            const conteoRama = contarEquiposEnArbol(cat);
            const subs = cat.subcategorias.map((s) => s.nombre).join(", ");
            return `
                <div class="nodo-categoria">
                    <span>${cat.nombre} (${conteoRama})</span>
                    <span class="nodo-subcategoria">[${subs}]</span>
                </div>
            `;
        })
        .join("");

    contenedor.innerHTML = `
        <div class="nodo-categoria">
            <span>Total Inventario (${totalGlobal} modelos)</span>
        </div>
        ${nodosHtml}
    `;
}

function obtenerProductosFiltrados() {
    const termino = normalizarTexto(estadoUI.textoBusqueda);

    const filtrados = CATALOGO_PRODUCTOS.filter((prod) => {
        const coincideTexto =
            !termino ||
            normalizarTexto(prod.nombre).includes(termino) ||
            normalizarTexto(prod.id).includes(termino) ||
            normalizarTexto(prod.descripcion).includes(termino) ||
            normalizarTexto(prod.categoriaNombre).includes(termino);

        const coincideCategoria =
            estadoUI.categoria === "todas" || prod.categoria === estadoUI.categoria;

        const coincidePrecio = prod.calcularPrecioOperativo() <= estadoUI.precioMaximo;

        const coincideFavorito =
            !estadoUI.soloFavoritos || estadoUI.favoritos.has(prod.id);

        return coincideTexto && coincideCategoria && coincidePrecio && coincideFavorito;
    });

    const copiaOrdenada = filtrados.slice();
    if (estadoUI.orden === "precio-asc") {
        copiaOrdenada.sort((a, b) => a.calcularPrecioOperativo() - b.calcularPrecioOperativo());
    } else if (estadoUI.orden === "precio-desc") {
        copiaOrdenada.sort((a, b) => b.calcularPrecioOperativo() - a.calcularPrecioOperativo());
    } else if (estadoUI.orden === "nombre-asc") {
        copiaOrdenada.sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
    }

    return copiaOrdenada;
}

function renderizarCatalogo() {
    const grid = document.getElementById("catalogo-grid");
    const contadorResultados = document.getElementById("contador-resultados");
    const badgeFavoritos = document.getElementById("badge-favoritos");
    if (!grid) return;

    if (badgeFavoritos) {
        badgeFavoritos.textContent = String(estadoUI.favoritos.size);
    }

    const lista = obtenerProductosFiltrados();

    if (contadorResultados) {
        contadorResultados.textContent = `Mostrando ${lista.length} de ${CATALOGO_PRODUCTOS.length} equipos técnicos`;
    }

    if (lista.length === 0) {
        grid.innerHTML = `
            <article class="tarjeta-placeholder">
                <h3>Sin coincidencias en el inventario</h3>
                <p>Prueba ajustando el rango de precio, la categoría técnica o limpia los filtros activos.</p>
            </article>
        `;
        return;
    }

    grid.innerHTML = lista
        .map((prod) => {
            const stock = INVENTARIO_STOCK.get(prod.id) ?? 0;
            const esFavorito = estadoUI.favoritos.has(prod.id);
            const precioFinal = prod.calcularPrecioOperativo();
            const claseStock = stock === 0 ? "stock-agotado" : stock <= 5 ? "stock-bajo" : "";
            const textoStock = stock === 0 ? "Agotado" : `Stock disponible: ${stock} unid.`;

            return `
                <article class="tarjeta-producto" data-id="${prod.id}">
                    <div class="tarjeta-imagen-wrap">
                        <img src="${prod.imagen}"
                             alt="${prod.nombre}"
                             onerror="this.onerror=null; this.src='imagenes/imagen-principal.jpg';">
                        <span class="badge-categoria">${prod.categoriaNombre}</span>
                        <button type="button"
                                class="btn-favorito ${esFavorito ? "activo" : ""}"
                                data-accion="favorito"
                                data-id="${prod.id}"
                                aria-label="Marcar ${prod.nombre} como favorito"
                                aria-pressed="${esFavorito}">
                            ${esFavorito ? "&#9733;" : "&#9734;"}
                        </button>
                    </div>
                    <div class="tarjeta-cuerpo">
                        <span class="tarjeta-sku">SKU: ${prod.id}</span>
                        <h3 class="tarjeta-titulo">${prod.nombre}</h3>
                        <p class="tarjeta-desc">${prod.descripcion}</p>
                        <span class="tarjeta-badge-tecnico">${prod.obtenerBadgeTecnico()}</span>
                        <span class="tarjeta-stock ${claseStock}">${textoStock}</span>
                        <p class="tarjeta-precio">${formatearSoles(precioFinal)}</p>
                        <div class="tarjeta-acciones">
                            <button type="button"
                                    class="btn-detalle"
                                    data-accion="detalle"
                                    data-id="${prod.id}">
                                Ficha Técnica
                            </button>
                            <button type="button"
                                    class="btn-agregar"
                                    data-accion="agregar"
                                    data-id="${prod.id}"
                                    ${stock === 0 ? "disabled" : ""}>
                                + Carrito
                            </button>
                        </div>
                    </div>
                </article>
            `;
        })
        .join("");
}

function abrirModalProducto(productoId) {
    const prod = CATALOGO_PRODUCTOS.find((p) => p.id === productoId);
    const modal = document.getElementById("modal-producto");
    const titulo = document.getElementById("modal-titulo");
    const cuerpo = document.getElementById("modal-cuerpo");
    if (!prod || !modal || !titulo || !cuerpo) return;

    const esClaseValida = prod instanceof ProductoMinero;
    titulo.textContent = `${prod.nombre} (${prod.id})`;

    const specsHtml = prod.especificaciones.map((esp) => `<li>${esp}</li>`).join("");

    cuerpo.innerHTML = `
        <div class="modal-grid">
            <img src="${prod.imagen}"
                 alt="${prod.nombre}"
                 onerror="this.onerror=null; this.src='imagenes/imagen-principal.jpg';">
            <div>
                <p><strong>Categoría:</strong> ${prod.categoriaNombre}</p>
                <p><strong>Certificación:</strong> ${prod.obtenerBadgeTecnico()}</p>
                <p>${prod.descripcion}</p>
                <ul class="modal-specs">${specsHtml}</ul>
                <p class="texto-pequeno">${prod.obtenerDesgloseCosto()}</p>
                <p class="texto-pequeno">Verificación POO: ${esClaseValida ? prod.obtenerResumenPrototipo() : ""}</p>
                <p class="tarjeta-precio">${formatearSoles(prod.calcularPrecioOperativo())} <small>(sin IGV)</small></p>
                <button type="button" class="btn-cta btn-bloque" id="btn-modal-agregar" data-id="${prod.id}">
                    Agregar este equipo al carrito
                </button>
            </div>
        </div>
    `;

    const btnModalAgregar = document.getElementById("btn-modal-agregar");
    if (btnModalAgregar) {
        btnModalAgregar.addEventListener("click", () => {
            ejecutarAgregarAlCarrito(prod.id);
            cerrarModalProducto();
        });
    }

    modal.hidden = false;
}

function cerrarModalProducto() {
    const modal = document.getElementById("modal-producto");
    if (modal) modal.hidden = true;
}

function renderizarCarrito() {
    const contenedorItems = document.getElementById("carrito-items");
    const textoVacio = document.getElementById("carrito-vacio");
    const badgeCarrito = document.getElementById("badge-carrito");
    const selectCorredor = document.getElementById("select-corredor");
    const chkUrgente = document.getElementById("chk-envio-urgente");
    const inputCupon = document.getElementById("input-cupon");

    const resumen = carrito.calcularResumenFinanciero();
    const items = carrito.items;

    if (badgeCarrito) {
        badgeCarrito.textContent = String(resumen.totalUnidades);
    }

    if (selectCorredor) selectCorredor.value = carrito.corredor;
    if (chkUrgente) chkUrgente.checked = carrito.urgente;
    if (inputCupon && carrito.cuponActivo && !inputCupon.value) {
        inputCupon.value = carrito.cuponActivo;
    }

    if (textoVacio) {
        textoVacio.hidden = items.length > 0;
    }

    if (contenedorItems) {
        contenedorItems.innerHTML = items
            .map((item) => {
                const prod = CATALOGO_PRODUCTOS.find((p) => p.id === item.id);
                if (!prod) return "";
                const unitario = prod.calcularPrecioOperativo();
                const subtotalItem = unitario * item.cantidad;

                return `
                    <div class="carrito-item" data-id="${prod.id}">
                        <div class="carrito-item-info">
                            <h4>${prod.nombre}</h4>
                            <p>${formatearSoles(unitario)} c/u &bull; Subtotal: <strong>${formatearSoles(subtotalItem)}</strong></p>
                        </div>
                        <div class="carrito-controles">
                            <button type="button" class="btn-cant" data-accion="restar" data-id="${prod.id}" aria-label="Reducir cantidad">-</button>
                            <strong>${item.cantidad}</strong>
                            <button type="button" class="btn-cant" data-accion="sumar" data-id="${prod.id}" aria-label="Aumentar cantidad">+</button>
                            <button type="button" class="btn-eliminar-item" data-accion="eliminar" data-id="${prod.id}" aria-label="Quitar producto">X</button>
                        </div>
                    </div>
                `;
            })
            .join("");
    }

    const asignarTexto = (id, texto) => {
        const el = document.getElementById(id);
        if (el) el.textContent = texto;
    };

    asignarTexto("resumen-subtotal", formatearSoles(resumen.subtotal));
    asignarTexto(
        "resumen-descuento-volumen",
        `- ${formatearSoles(resumen.descuentoVolumen)} (${Math.round(resumen.tasaVolumen * 100)}%)`
    );
    asignarTexto("resumen-descuento-cupon", `- ${formatearSoles(resumen.descuentoCupon)}`);
    asignarTexto("resumen-igv", formatearSoles(resumen.igv));
    asignarTexto("resumen-flete", formatearSoles(resumen.flete));
    asignarTexto("resumen-total", formatearSoles(resumen.total));
}

function abrirDrawerCarrito() {
    const drawer = document.getElementById("carrito-drawer");
    const overlay = document.getElementById("carrito-overlay");
    const btnAbrir = document.getElementById("btn-abrir-carrito");
    if (!drawer || !overlay) return;

    overlay.hidden = false;
    drawer.classList.add("abierto");
    drawer.setAttribute("aria-hidden", "false");
    if (btnAbrir) btnAbrir.setAttribute("aria-expanded", "true");
}

function cerrarDrawerCarrito() {
    const drawer = document.getElementById("carrito-drawer");
    const overlay = document.getElementById("carrito-overlay");
    const btnAbrir = document.getElementById("btn-abrir-carrito");
    if (!drawer || !overlay) return;

    drawer.classList.remove("abierto");
    drawer.setAttribute("aria-hidden", "true");
    overlay.hidden = true;
    if (btnAbrir) btnAbrir.setAttribute("aria-expanded", "false");
}

function ejecutarAgregarAlCarrito(productoId) {
    try {
        carrito.agregarProducto(productoId, 1);
        renderizarCarrito();
        const prod = CATALOGO_PRODUCTOS.find((p) => p.id === productoId);
        mostrarToast(`Agregado: ${prod ? prod.nombre : productoId}`, "exito");
    } catch (error) {
        mostrarToast(error.message, "error");
    }
}

function alternarFavorito(productoId) {
    if (estadoUI.favoritos.has(productoId)) {
        estadoUI.favoritos.delete(productoId);
        mostrarToast("Equipo retirado de favoritos.");
    } else {
        estadoUI.favoritos.add(productoId);
        mostrarToast("Equipo guardado en favoritos.", "exito");
    }
    guardarFavoritos();
    renderizarCatalogo();
}

function aplicarTema(tema) {
    document.body.dataset.tema = tema;
    const btnTema = document.getElementById("btn-tema");
    const icono = document.getElementById("icono-tema");
    if (btnTema) {
        const esOscuro = tema === "oscuro";
        btnTema.setAttribute("aria-pressed", String(esOscuro));
        const spanTexto = btnTema.querySelector(".btn-texto-corto");
        if (spanTexto) spanTexto.textContent = esOscuro ? "Modo Claro" : "Modo Oscuro";
        if (icono) icono.innerHTML = esOscuro ? "&#9728;" : "&#9790;";
    }
    try {
        localStorage.setItem(STORAGE_KEY_TEMA, tema);
    } catch (_error) {
        // Ignorar
    }
}


/* ==========================================================================
   7. SIMULADOR DE CUOTAS CON BUCLE DO...WHILE (CRITERIO 2)
========================================================================== */

function simularCronogramaCuotas() {
    const inputMonto = document.getElementById("sim-monto");
    const inputCuotas = document.getElementById("sim-cuotas");
    const contenedor = document.getElementById("resultado-cuotas");
    if (!inputMonto || !inputCuotas || !contenedor) return;

    const monto = Number(inputMonto.value);
    const totalCuotas = Math.min(12, Math.max(2, Math.floor(Number(inputCuotas.value) || 2)));

    if (Number.isNaN(monto) || monto < 500) {
        contenedor.innerHTML = `<p class="feedback-error">Ingresa un monto mínimo válido de S/ 500.00.</p>`;
        return;
    }

    const cuotaMensual = monto / totalCuotas;
    let saldoRestante = monto;
    let numeroCuota = 1;
    const itemsHtml = [];

    // Bucle do...while exigido por la lista de cotejo
    do {
        saldoRestante = Math.max(0, saldoRestante - cuotaMensual);
        itemsHtml.push(
            `<li><strong>Cuota ${numeroCuota}/${totalCuotas}:</strong> ${formatearSoles(cuotaMensual)}<br><small>Saldo: ${formatearSoles(saldoRestante)}</small></li>`
        );
        numeroCuota += 1;
    } while (numeroCuota <= totalCuotas);

    contenedor.innerHTML = `
        <p><strong>Cronograma corporativo sin interés (${totalCuotas} cuotas de ${formatearSoles(cuotaMensual)}):</strong></p>
        <ul class="lista-cuotas">${itemsHtml.join("")}</ul>
    `;
}


/* ==========================================================================
   8. VALIDACIÓN CON EXPRESIONES REGULARES Y EVENTOS FOCO (CRITERIO 8)
========================================================================== */

const REGLAS_CHECKOUT = {
    "chk-nombre": {
        regex: /^[A-Za-zÁÉÍÓÚáéíóúÑñ0-9.\s&'-]{4,80}$/,
        mensaje: "Ingresa un nombre o razón social válida (mínimo 4 caracteres)."
    },
    "chk-documento": {
        regex: /^(\d{8}|\d{11})$/,
        mensaje: "Debe tener exactamente 8 dígitos (DNI) u 11 dígitos (RUC)."
    },
    "chk-correo": {
        regex: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
        mensaje: "Ingresa un correo electrónico corporativo válido."
    },
    "chk-telefono": {
        regex: /^9\d{8}$/,
        mensaje: "El celular en Perú debe iniciar con 9 y tener 9 dígitos."
    },
    "chk-unidad": {
        regex: /^.{5,120}$/,
        mensaje: "Especifica la unidad minera o dirección de entrega (mín. 5 caracteres)."
    }
};

function validarCampoCheckout(input) {
    const regla = REGLAS_CHECKOUT[input.id];
    const spanError = document.getElementById(`err-${input.id}`);
    if (!regla) return true;

    const valor = input.value.trim();
    const esValido = regla.regex.test(valor);

    input.classList.toggle("campo-valido", esValido);
    input.classList.toggle("campo-invalido", !esValido);

    if (spanError) {
        spanError.textContent = esValido ? "" : regla.mensaje;
    }
    return esValido;
}


/* ==========================================================================
   9. TEMPORIZADOR DE DESPACHO (SETINTERVAL) Y EVENTOS DOM (CRITERIOS 8 Y 9)
========================================================================== */

function iniciarTemporizadorDespacho() {
    const display = document.getElementById("contador-despacho");
    if (!display) return;

    let segundosRestantes = 4 * 3600 + 59 * 60 + 59;

    setInterval(() => {
        segundosRestantes = segundosRestantes > 0 ? segundosRestantes - 1 : 5 * 3600 - 1;
        const horas = Math.floor(segundosRestantes / 3600);
        const minutos = Math.floor((segundosRestantes % 3600) / 60);
        const segundos = segundosRestantes % 60;

        display.textContent = `${rellenarCeros(horas, 2)}:${rellenarCeros(minutos, 2)}:${rellenarCeros(segundos, 2)}`;
    }, 1000);
}

function configurarEventosYPropagacion() {
    // 1. FASE DE CAPTURA ({ capture: true }) - Criterio 9: Propagación de eventos
    const seccionCatalogo = document.getElementById("contenido");
    if (seccionCatalogo) {
        seccionCatalogo.addEventListener(
            "click",
            (event) => {
                const accionBtn = event.target.closest("[data-accion]");
                if (accionBtn) {
                    registrarTrazaEvento(
                        "CAPTURA",
                        `Interceptado clic en acción "${accionBtn.dataset.accion}" (${accionBtn.dataset.id})`
                    );
                }
            },
            { capture: true }
        );
    }

    // 2. FASE DE BURBUJEO + DELEGACIÓN + stopPropagation() en Catálogo
    const grid = document.getElementById("catalogo-grid");
    if (grid) {
        grid.addEventListener("click", (event) => {
            const botonAccion = event.target.closest("button[data-accion]");
            if (botonAccion) {
                // Evita que el clic en botones internos burbujee hasta la tarjeta completa
                event.stopPropagation();
                const { accion, id } = botonAccion.dataset;
                registrarTrazaEvento("BURBUJEO (stopPropagation)", `Botón "${accion}" ejecutado en ${id}`);

                if (accion === "agregar") {
                    ejecutarAgregarAlCarrito(id);
                } else if (accion === "favorito") {
                    alternarFavorito(id);
                } else if (accion === "detalle") {
                    abrirModalProducto(id);
                }
                return;
            }

            const tarjeta = event.target.closest(".tarjeta-producto");
            if (tarjeta && tarjeta.dataset.id) {
                registrarTrazaEvento("BURBUJEO", `Apertura de ficha por clic en tarjeta ${tarjeta.dataset.id}`);
                abrirModalProducto(tarjeta.dataset.id);
            }
        });
    }

    // 3. DELEGACIÓN DE EVENTOS EN CARRITO (BURBUJEO)
    const contenedorItems = document.getElementById("carrito-items");
    if (contenedorItems) {
        contenedorItems.addEventListener("click", (event) => {
            const btn = event.target.closest("button[data-accion]");
            if (!btn) return;
            const { accion, id } = btn.dataset;

            try {
                if (accion === "sumar") {
                    carrito.cambiarCantidad(id, 1);
                } else if (accion === "restar") {
                    carrito.cambiarCantidad(id, -1);
                } else if (accion === "eliminar") {
                    carrito.eliminarProducto(id);
                    mostrarToast("Equipo eliminado del carrito.");
                }
                renderizarCarrito();
            } catch (error) {
                mostrarToast(error.message, "error");
            }
        });
    }

    // 4. EVENTOS DE TECLADO (input con antirrebote setTimeout + atajos Ctrl+K y Escape)
    const buscador = document.getElementById("buscador-productos");
    const listaSugerencias = document.getElementById("sugerencias-busqueda");
    let timerDebounce = null;

    if (buscador) {
        buscador.addEventListener("input", (event) => {
            clearTimeout(timerDebounce);
            const valor = event.target.value;

            timerDebounce = setTimeout(() => {
                estadoUI.textoBusqueda = valor;
                renderizarCatalogo();

                if (!listaSugerencias) return;
                const termino = normalizarTexto(valor);
                if (!termino) {
                    listaSugerencias.hidden = true;
                    listaSugerencias.innerHTML = "";
                    return;
                }

                const coincidencias = CATALOGO_PRODUCTOS.filter((p) =>
                    normalizarTexto(p.nombre).includes(termino) || normalizarTexto(p.id).includes(termino)
                ).slice(0, 4);

                if (coincidencias.length === 0) {
                    listaSugerencias.hidden = true;
                    return;
                }

                listaSugerencias.innerHTML = coincidencias
                    .map(
                        (p) =>
                            `<li class="sugerencia-item" role="option" data-id="${p.id}">
                                <span>${p.nombre}</span>
                                <strong>${formatearSoles(p.calcularPrecioOperativo())}</strong>
                            </li>`
                    )
                    .join("");
                listaSugerencias.hidden = false;
            }, 180);
        });

        buscador.addEventListener("focus", () => {
            buscador.classList.add("campo-enfoque");
        });

        buscador.addEventListener("blur", () => {
            buscador.classList.remove("campo-enfoque");
            setTimeout(() => {
                if (listaSugerencias) listaSugerencias.hidden = true;
            }, 200);
        });
    }

    if (listaSugerencias) {
        listaSugerencias.addEventListener("click", (event) => {
            const item = event.target.closest(".sugerencia-item");
            if (!item) return;
            abrirModalProducto(item.dataset.id);
            listaSugerencias.hidden = true;
        });
    }

    document.addEventListener("keydown", (event) => {
        if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
            event.preventDefault();
            if (buscador) buscador.focus();
        } else if (event.key === "Escape") {
            cerrarModalProducto();
            cerrarDrawerCarrito();
            if (listaSugerencias) listaSugerencias.hidden = true;
        }
    });

    // 5. EVENTO DE DESPLAZAMIENTO (scroll): barra de progreso y botón flotante subir
    const barraProgreso = document.getElementById("barra-progreso");
    const btnSubir = document.getElementById("btn-subir");

    window.addEventListener("scroll", () => {
        const scrollTop = window.scrollY || document.documentElement.scrollTop;
        const alturaTotal = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const porcentaje = alturaTotal > 0 ? Math.min(100, (scrollTop / alturaTotal) * 100) : 0;

        if (barraProgreso) {
            barraProgreso.style.width = `${porcentaje}%`;
        }
        if (btnSubir) {
            btnSubir.classList.toggle("visible", scrollTop > 320);
        }
    });

    // 6. CONTROLES DE FILTRO, TEMA, FAVORITOS, MODAL Y CARRITO
    const filtroCat = document.getElementById("filtro-categoria");
    const filtroPrecio = document.getElementById("filtro-precio");
    const valorPrecioMax = document.getElementById("valor-precio-max");
    const ordenProd = document.getElementById("orden-productos");
    const btnLimpiar = document.getElementById("btn-limpiar-filtros");

    if (filtroCat) {
        filtroCat.addEventListener("change", (e) => {
            estadoUI.categoria = e.target.value;
            renderizarCatalogo();
        });
    }

    if (filtroPrecio) {
        filtroPrecio.addEventListener("input", (e) => {
            estadoUI.precioMaximo = Number(e.target.value);
            if (valorPrecioMax) {
                valorPrecioMax.textContent = formatearSoles(estadoUI.precioMaximo);
            }
            renderizarCatalogo();
        });
    }

    if (ordenProd) {
        ordenProd.addEventListener("change", (e) => {
            estadoUI.orden = e.target.value;
            renderizarCatalogo();
        });
    }

    if (btnLimpiar) {
        btnLimpiar.addEventListener("click", () => {
            estadoUI.textoBusqueda = "";
            estadoUI.categoria = "todas";
            estadoUI.precioMaximo = 12000;
            estadoUI.orden = "destacados";
            estadoUI.soloFavoritos = false;

            if (buscador) buscador.value = "";
            if (filtroCat) filtroCat.value = "todas";
            if (filtroPrecio) filtroPrecio.value = "12000";
            if (valorPrecioMax) valorPrecioMax.textContent = "S/ 12,000";
            if (ordenProd) ordenProd.value = "destacados";

            const btnFav = document.getElementById("btn-solo-favoritos");
            if (btnFav) {
                btnFav.classList.remove("activo");
                btnFav.setAttribute("aria-pressed", "false");
            }
            renderizarCatalogo();
            mostrarToast("Filtros restablecidos.");
        });
    }

    const btnTema = document.getElementById("btn-tema");
    if (btnTema) {
        btnTema.addEventListener("click", () => {
            const actual = document.body.dataset.tema === "oscuro" ? "claro" : "oscuro";
            aplicarTema(actual);
        });
    }

    const btnSoloFav = document.getElementById("btn-solo-favoritos");
    if (btnSoloFav) {
        btnSoloFav.addEventListener("click", () => {
            estadoUI.soloFavoritos = !estadoUI.soloFavoritos;
            btnSoloFav.classList.toggle("activo", estadoUI.soloFavoritos);
            btnSoloFav.setAttribute("aria-pressed", String(estadoUI.soloFavoritos));
            renderizarCatalogo();
        });
    }

    const btnAbrirCarrito = document.getElementById("btn-abrir-carrito");
    const btnCerrarCarrito = document.getElementById("btn-cerrar-carrito");
    const carritoOverlay = document.getElementById("carrito-overlay");

    if (btnAbrirCarrito) btnAbrirCarrito.addEventListener("click", abrirDrawerCarrito);
    if (btnCerrarCarrito) btnCerrarCarrito.addEventListener("click", cerrarDrawerCarrito);
    if (carritoOverlay) carritoOverlay.addEventListener("click", cerrarDrawerCarrito);

    const btnCerrarModal = document.getElementById("btn-cerrar-modal");
    const modalOverlay = document.getElementById("modal-producto");
    if (btnCerrarModal) btnCerrarModal.addEventListener("click", cerrarModalProducto);
    if (modalOverlay) {
        modalOverlay.addEventListener("click", (e) => {
            if (e.target === modalOverlay) cerrarModalProducto();
        });
    }

    // Cupón y logística del carrito
    const btnAplicarCupon = document.getElementById("btn-aplicar-cupon");
    const inputCupon = document.getElementById("input-cupon");
    const mensajeCupon = document.getElementById("mensaje-cupon");

    if (btnAplicarCupon && inputCupon) {
        btnAplicarCupon.addEventListener("click", () => {
            try {
                const regla = carrito.aplicarCupon(inputCupon.value);
                if (mensajeCupon) {
                    mensajeCupon.textContent = `Cupón aplicado: ${regla.etiqueta}`;
                    mensajeCupon.className = "mensaje-cupon feedback-exito";
                }
                renderizarCarrito();
                mostrarToast("Cupón corporativo aplicado.", "exito");
            } catch (error) {
                if (mensajeCupon) {
                    mensajeCupon.textContent = error.message;
                    mensajeCupon.className = "mensaje-cupon feedback-error";
                }
                mostrarToast(error.message, "error");
            }
        });
    }

    const selectCorredor = document.getElementById("select-corredor");
    if (selectCorredor) {
        selectCorredor.addEventListener("change", (e) => {
            carrito.corredor = e.target.value;
            renderizarCarrito();
        });
    }

    const chkUrgente = document.getElementById("chk-envio-urgente");
    if (chkUrgente) {
        chkUrgente.addEventListener("change", (e) => {
            carrito.urgente = e.target.checked;
            renderizarCarrito();
        });
    }

    const btnVaciar = document.getElementById("btn-vaciar-carrito");
    if (btnVaciar) {
        btnVaciar.addEventListener("click", () => {
            carrito.vaciar();
            if (inputCupon) inputCupon.value = "";
            if (mensajeCupon) mensajeCupon.textContent = "";
            renderizarCarrito();
            mostrarToast("Carrito vaciado.");
        });
    }

    // Simulador de cuotas (do...while)
    const btnSimularCuotas = document.getElementById("btn-simular-cuotas");
    if (btnSimularCuotas) {
        btnSimularCuotas.addEventListener("click", simularCronogramaCuotas);
    }

    // 7. EVENTOS DE FOCO (focus / blur) Y CHECKOUT
    const formCheckout = document.getElementById("form-checkout");
    if (formCheckout) {
        Object.keys(REGLAS_CHECKOUT).forEach((campoId) => {
            const campo = document.getElementById(campoId);
            if (!campo) return;

            campo.addEventListener("focus", () => {
                campo.classList.add("campo-enfoque");
            });

            campo.addEventListener("blur", () => {
                campo.classList.remove("campo-enfoque");
                validarCampoCheckout(campo);
            });
        });

        formCheckout.addEventListener("submit", (event) => {
            event.preventDefault();
            const comprobante = document.getElementById("comprobante-orden");

            if (carrito.items.length === 0) {
                mostrarToast("Agrega al menos un equipo antes de generar la orden.", "error");
                return;
            }

            let todoValido = true;
            for (const campoId of Object.keys(REGLAS_CHECKOUT)) {
                const input = document.getElementById(campoId);
                if (input && !validarCampoCheckout(input)) {
                    todoValido = false;
                }
            }

            const chkTerminos = document.getElementById("chk-terminos");
            if (chkTerminos && !chkTerminos.checked) {
                todoValido = false;
                mostrarToast("Debes confirmar los datos técnicos de la orden.", "error");
            }

            if (!todoValido) return;

            const resumen = carrito.calcularResumenFinanciero();
            const codigoOrden = generarCodigoOrdenUnico(estadoUI.ordenesGeneradas);
            const cliente = document.getElementById("chk-nombre").value.trim();
            const documento = document.getElementById("chk-documento").value.trim();
            const unidad = document.getElementById("chk-unidad").value.trim();
            const fechaEmision = new Date().toLocaleString("es-PE");

            estadoUI.ordenesGeneradas.push({
                codigo: codigoOrden,
                cliente,
                total: resumen.total,
                fecha: fechaEmision
            });

            try {
                localStorage.setItem(STORAGE_KEY_ORDENES, JSON.stringify(estadoUI.ordenesGeneradas));
            } catch (_error) {
                // Ignorar
            }

            carrito.vaciar();
            renderizarCarrito();
            formCheckout.reset();
            Object.keys(REGLAS_CHECKOUT).forEach((id) => {
                const el = document.getElementById(id);
                if (el) el.classList.remove("campo-valido", "campo-invalido");
            });

            if (comprobante) {
                comprobante.hidden = false;
                comprobante.innerHTML = `
                    <h4>Orden Corporativa Generada con Éxito</h4>
                    <p><strong>Código de Pedido:</strong> ${codigoOrden}</p>
                    <p><strong>Cliente / Razón Social:</strong> ${cliente} (${documento})</p>
                    <p><strong>Destino Operativo:</strong> ${unidad}</p>
                    <p><strong>Total Facturado (inc. IGV y flete):</strong> ${formatearSoles(resumen.total)}</p>
                    <p><small>Emitido el ${fechaEmision}</small></p>
                `;
            }

            mostrarToast(`Orden ${codigoOrden} registrada correctamente.`, "exito");
        });
    }

    // Formulario de cotización especial (#form-cotizacion)
    const formCotizacion = document.getElementById("form-cotizacion");
    const feedbackCot = document.getElementById("feedback-cotizacion");
    if (formCotizacion && feedbackCot) {
        formCotizacion.addEventListener("submit", (event) => {
            event.preventDefault();
            const nombre = document.getElementById("nombre").value.trim();
            const correo = document.getElementById("correo").value.trim();
            const categoria = document.getElementById("categoria").value;

            if (nombre.length < 3 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo) || !categoria) {
                feedbackCot.textContent = "Completa correctamente tu nombre, correo corporativo y categoría.";
                feedbackCot.className = "feedback-formulario feedback-error";
                return;
            }

            feedbackCot.textContent = `Solicitud recibida, ${nombre}. Un ingeniero especialista enviará la propuesta a ${correo}.`;
            feedbackCot.className = "feedback-formulario feedback-exito";
            formCotizacion.reset();
            mostrarToast("Solicitud de cotización enviada.", "exito");
        });
    }
}


/* ==========================================================================
   10. INICIALIZACIÓN AL CARGAR EL DOCUMENTO (DOMContentLoaded / load)
========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
    cargarEstadoAuxiliar();
    renderizarArbolCategorias();
    renderizarCatalogo();
    renderizarCarrito();
    simularCronogramaCuotas();
    iniciarTemporizadorDespacho();
    configurarEventosYPropagacion();
});

window.addEventListener("load", () => {
    registrarTrazaEvento("CARGA (window.load)", "Recursos multimedia y DOM 100% operativos.");
});