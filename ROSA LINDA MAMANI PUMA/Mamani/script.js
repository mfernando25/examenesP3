/* ==========================================================================
   1. VALORES, TIPOS Y OPERADORES
========================================================================== */
const MONEDA = "S/";
const IGV_INCLUIDO = true;
const CODIGO_PROMO_VALIDO = "VALLE10";
const PORCENTAJE_CUPON = 0.10; // 10% de descuento
let segundosRestantes = 300;   // 5 minutos para el temporizador


/* ==========================================================================
   2. PROTOTIPOS, CLASES, ENCAPSULAMIENTO Y POLIMORFISMO
========================================================================== */

// Función constructora y Prototipo clásico
function ServicioBase(id, nombre, precioBase) {
    this.id = id;
    this.nombre = nombre;
    this.precioBase = precioBase;
}

ServicioBase.prototype.obtenerCodigoReferencia = function () {
    return `URU-00${this.id}`;
};

// Clase Padre (ES6)
class Tour extends ServicioBase {
    constructor(id, nombre, precioBase, duracion, descripcion) {
        super(id, nombre, precioBase);
        this.duracion = duracion;
        this.descripcion = descripcion;
        this.tipo = "General";
    }

    // Método base que será sobrescrito (Polimorfismo)
    calcularPrecioFinal() {
        return this.precioBase;
    }

    obtenerResumen() {
        return `${this.nombre} (${this.duracion})`;
    }
}

// Subclase 1: Polimorfismo aplicado al Turismo de Aventura (+15% seguro de riesgo)
class TourAventura extends Tour {
    constructor(id, nombre, precioBase, duracion, descripcion, nivelRiesgo) {
        super(id, nombre, precioBase, duracion, descripcion);
        this.tipo = "Aventura";
        this.nivelRiesgo = nivelRiesgo;
    }

    calcularPrecioFinal() {
        const seguroRiesgo = this.precioBase * 0.15;
        return this.precioBase + seguroRiesgo;
    }
}

// Subclase 2: Polimorfismo aplicado al Turismo Cultural (+ S/ 15 guía bilingüe)
class TourCultural extends Tour {
    constructor(id, nombre, precioBase, duracion, descripcion, idiomaGuia) {
        super(id, nombre, precioBase, duracion, descripcion);
        this.tipo = "Cultural";
        this.idiomaGuia = idiomaGuia;
    }

    calcularPrecioFinal() {
        const tarifaGuia = 15;
        return this.precioBase + tarifaGuia;
    }
}

// Clase Carrito con ENCAPSULAMIENTO (#items y #descuentoActivos privados)
class CarritoCompras {
    #items;
    #cuponAplicado;

    constructor() {
        this.#items = [];
        this.#cuponAplicado = false;
    }

    agregarTour(tourObj) {
        // Búsqueda en array de objetos
        const existente = this.#items.find(item => item.tour.id === tourObj.id);
        if (existente) {
            existente.cantidad += 1;
        } else {
            this.#items.push({ tour: tourObj, cantidad: 1 });
        }
    }

    eliminarTour(idTour) {
        this.#items = this.#items.filter(item => item.tour.id !== idTour);
    }

    vaciar() {
        this.#items = [];
        this.#cuponAplicado = false;
    }

    activarCupon(codigo) {
        if (codigo.trim().toUpperCase() === CODIGO_PROMO_VALIDO) {
            this.#cuponAplicado = true;
            return true;
        }
        return false;
    }

    obtenerItems() {
        // Retorna una copia para proteger el encapsulamiento
        return [...this.#items];
    }

    obtenerCantidadTotal() {
        let total = 0;
        // Estructura de control: bucle for...of
        for (const item of this.#items) {
            total += item.cantidad;
        }
        return total;
    }

    calcularSubtotal() {
        return this.#items.reduce((acum, item) => {
            // Uso de polimorfismo: cada subclase calcula su propio precio final
            return acum + (item.tour.calcularPrecioFinal() * item.cantidad);
        }, 0);
    }

    tieneCupon() {
        return this.#cuponAplicado;
    }
}


/* ==========================================================================
   3. ARRAYS DE OBJETOS Y MAPAS (Map)
========================================================================== */

const catalogoTours = [
    new TourCultural(1, "Salineras de Maras y Moray", 80, "Medio día", "Recorrido guiado por los pozos de sal preincas y andenes circulares.", "Español / Inglés"),
    new TourAventura(2, "Kayak en Laguna de Piuray", 120, "4 horas", "Travesía en kayak con equipo completo y vista a los nevados.", "Moderado"),
    new TourCultural(3, "Chinchero Textil y Arqueológico", 75, "Medio día", "Taller demostrativo de teñido natural y visita al parque arqueológico.", "Español / Quechua"),
    new TourAventura(4, "Ciclismo de Montaña Maras - Urubamba", 140, "Full day", "Descenso en bicicleta por rutas panorámicas del Valle Sagrado.", "Alto")
];

// Uso de estructura de datos Map para control de cupos disponibles
const mapaCuposDisponibles = new Map();
catalogoTours.forEach(tour => {
    mapaCuposDisponibles.set(tour.id, 8); // 8 cupos iniciales por tour
});

const miCarrito = new CarritoCompras();


/* ==========================================================================
   4. FUNCIONES (Flecha, Argumentos, Recursivas y Crecientes)
========================================================================== */

// Función flecha con argumentos por defecto
const formatearMoneda = (monto, simbolo = MONEDA) => `${simbolo} ${monto.toFixed(2)}`;

// Función creciente (se construye escalonadamente agregando reglas de negocio)
function crearCalculadorDescuento(porcentajeBase) {
    return function (subtotal, cantidadItems) {
        let descuento = subtotal * porcentajeBase;
        // Regla creciente: si lleva 3 o más paquetes, suma S/ 25 extra de bono grupal
        if (cantidadItems >= 3) {
            descuento += 25;
        }
        return descuento;
    };
}

// Función recursiva: calcula el desglose de pago en N cuotas sin intereses
function generarDetalleCuotasRecursivo(montoRestante, cuotasRestantes, listaCuotas = []) {
    // Caso base
    if (cuotasRestantes <= 0 || montoRestante <= 0) {
        return listaCuotas;
    }
    const valorCuota = montoRestante / cuotasRestantes;
    listaCuotas.push(valorCuota);
    // Llamada recursiva
    return generarDetalleCuotasRecursivo(montoRestante - valorCuota, cuotasRestantes - 1, listaCuotas);
}


/* ==========================================================================
   5. MANIPULACIÓN DEL DOM Y ESTRUCTURAS DE CONTROL
========================================================================== */

const renderizarCatalogo = (listaFiltrada) => {
    const contenedor = document.getElementById("contenedor-catalogo");
    contenedor.innerHTML = "";

    // Estructura condicional if / else
    if (listaFiltrada.length === 0) {
        contenedor.innerHTML = "<p>No se encontraron tours con ese criterio de búsqueda.</p>";
        return;
    }

    listaFiltrada.forEach(tour => {
        const cupos = mapaCuposDisponibles.get(tour.id);
        const precioFinal = tour.calcularPrecioFinal(); // Polimorfismo en acción

        const card = document.createElement("article");
        card.className = "tarjeta-tour";
        card.innerHTML = `
            <div>
                <span class="etiqueta-tipo">${tour.tipo} | Cód: ${tour.obtenerCodigoReferencia()}</span>
                <h3>${tour.nombre}</h3>
                <p>${tour.descripcion}</p>
                <p><small>Duración: ${tour.duracion} | Cupos disponibles: <strong>${cupos}</strong></small></p>
            </div>
            <div>
                <p class="precio-tour">${formatearMoneda(precioFinal)}</p>
                <button type="button" class="btn-agregar" data-id="${tour.id}" ${cupos === 0 ? "disabled" : ""}>
                    ${cupos > 0 ? "Agregar al carrito" : "Agotado"}
                </button>
            </div>
        `;
        contenedor.appendChild(card);
    });
};

const actualizarVistaCarrito = () => {
    const contenedorLista = document.getElementById("lista-carrito");
    const items = miCarrito.obtenerItems();
    const cantidadTotal = miCarrito.obtenerCantidadTotal();

    document.getElementById("contador-carrito").textContent = cantidadTotal;

    if (items.length === 0) {
        contenedorLista.innerHTML = "<p>Tu carrito de reservas está vacío.</p>";
    } else {
        contenedorLista.innerHTML = "";
        let i = 0;
        // Estructura de control: bucle while
        while (i < items.length) {
            const { tour, cantidad } = items[i];
            const subtotalItem = tour.calcularPrecioFinal() * cantidad;

            const fila = document.createElement("div");
            fila.className = "item-carrito";
            fila.innerHTML = `
                <div>
                    <strong>${tour.nombre}</strong> (${tour.tipo})<br>
                    <small>Cantidad: ${cantidad} x ${formatearMoneda(tour.calcularPrecioFinal())}</small>
                </div>
                <div>
                    <strong>${formatearMoneda(subtotalItem)}</strong>
                    <button type="button" class="btn-eliminar" data-id="${tour.id}">Quitar</button>
                </div>
            `;
            contenedorLista.appendChild(fila);
            i++;
        }
    }

    // Cálculo de totales
    const subtotal = miCarrito.calcularSubtotal();
    const porcentaje = miCarrito.tieneCupon() ? PORCENTAJE_CUPON : 0;
    const calcularDescuento = crearCalculadorDescuento(porcentaje);
    const descuento = calcularDescuento(subtotal, cantidadTotal);
    const totalFinal = Math.max(0, subtotal - descuento);

    document.getElementById("subtotal-carrito").textContent = subtotal.toFixed(2);
    document.getElementById("descuento-carrito").textContent = descuento.toFixed(2);
    document.getElementById("total-carrito").textContent = totalFinal.toFixed(2);

    // Uso de función recursiva para mostrar opción de pago en 3 cuotas
    const detalleCuotasEl = document.getElementById("detalle-cuotas");
    if (totalFinal > 0) {
        const cuotas = generarDetalleCuotasRecursivo(totalFinal, 3);
        detalleCuotasEl.textContent = `O págalo en 3 cuotas sin intereses de ${formatearMoneda(cuotas[0])} c/u.`;
    } else {
        detalleCuotasEl.textContent = "";
    }
};

const filtrarTours = () => {
    const texto = document.getElementById("buscador-tours").value.toLowerCase();
    const categoria = document.getElementById("filtro-tipo").value;

    const filtrados = catalogoTours.filter(tour => {
        const coincideTexto = tour.nombre.toLowerCase().includes(texto) ||
                              tour.descripcion.toLowerCase().includes(texto);

        // Estructura de control: switch
        let coincideCategoria = false;
        switch (categoria) {
            case "todos":
                coincideCategoria = true;
                break;
            case "Aventura":
            case "Cultural":
                coincideCategoria = (tour.tipo === categoria);
                break;
            default:
                coincideCategoria = true;
        }
        return coincideTexto && coincideCategoria;
    });

    renderizarCatalogo(filtrados);
};


/* ==========================================================================
   6. EVENTOS (Carga, Teclado, Foco, Desplazamiento, Temporizador, Propagación)
========================================================================== */

// 1. Evento de CARGA (DOMContentLoaded)
document.addEventListener("DOMContentLoaded", () => {
    renderizarCatalogo(catalogoTours);
    actualizarVistaCarrito();

    // 2. Evento de TEMPORIZADOR (setInterval)
    const spanTemporizador = document.getElementById("temporizador");
    const intervaloOferta = setInterval(() => {
        if (segundosRestantes <= 0) {
            clearInterval(intervaloOferta);
            spanTemporizador.textContent = "¡Oferta finalizada!";
            return;
        }
        segundosRestantes--;
        const minutos = String(Math.floor(segundosRestantes / 60)).padStart(2, "0");
        const segundos = String(segundosRestantes % 60).padStart(2, "0");
        spanTemporizador.textContent = `${minutos}:${segundos}`;
    }, 1000);

    // 3. Eventos de TECLADO (keyup) y cambio en filtro
    document.getElementById("buscador-tours").addEventListener("keyup", filtrarTours);
    document.getElementById("filtro-tipo").addEventListener("change", filtrarTours);

    // 4. PROPAGACIÓN DE EVENTOS: Fase de CAPTURA (capture: true) y BURBUJEO (stopPropagation)
    const contenedorCatalogo = document.getElementById("contenedor-catalogo");

    // Captura: se ejecuta antes de llegar al botón hijo
    contenedorCatalogo.addEventListener("click", (evento) => {
        console.log("[Fase de Captura] Interacción detectada en el catálogo:", evento.target.tagName);
    }, { capture: true });

    // Burbujeo controlado en delegación de eventos
    contenedorCatalogo.addEventListener("click", (evento) => {
        if (evento.target.classList.contains("btn-agregar")) {
            evento.stopPropagation(); // Detiene la propagación hacia elementos padres (section, body)
            const idTour = Number(evento.target.dataset.id);
            const tourSeleccionado = catalogoTours.find(t => t.id === idTour);
            const cuposActuales = mapaCuposDisponibles.get(idTour);

            if (tourSeleccionado && cuposActuales > 0) {
                miCarrito.agregarTour(tourSeleccionado);
                mapaCuposDisponibles.set(idTour, cuposActuales - 1);
                filtrarTours();
                actualizarVistaCarrito();
            }
        }
    });

    // Evento para quitar elementos del carrito
    document.getElementById("lista-carrito").addEventListener("click", (evento) => {
        if (evento.target.classList.contains("btn-eliminar")) {
            const idTour = Number(evento.target.dataset.id);
            const itemEnCarrito = miCarrito.obtenerItems().find(i => i.tour.id === idTour);
            if (itemEnCarrito) {
                // Devolver cupos al Map
                const cuposActuales = mapaCuposDisponibles.get(idTour);
                mapaCuposDisponibles.set(idTour, cuposActuales + itemEnCarrito.cantidad);
            }
            miCarrito.eliminarTour(idTour);
            filtrarTours();
            actualizarVistaCarrito();
        }
    });

    // Eventos de botones del resumen del carrito
    document.getElementById("btn-aplicar-cupon").addEventListener("click", () => {
        const codigo = document.getElementById("input-cupon").value;
        if (miCarrito.activarCupon(codigo)) {
            alert("¡Cupón VALLE10 aplicado con éxito!");
            actualizarVistaCarrito();
        } else {
            alert("Código inválido. Prueba con VALLE10");
        }
    });

    document.getElementById("btn-vaciar-carrito").addEventListener("click", () => {
        // Restaurar todos los cupos en el Map
        miCarrito.obtenerItems().forEach(item => {
            const actual = mapaCuposDisponibles.get(item.tour.id);
            mapaCuposDisponibles.set(item.tour.id, actual + item.cantidad);
        });
        miCarrito.vaciar();
        filtrarTours();
        actualizarVistaCarrito();
    });

    document.getElementById("btn-confirmar-compra").addEventListener("click", () => {
        if (miCarrito.obtenerCantidadTotal() === 0) {
            alert("Agrega al menos un tour antes de confirmar tu reserva.");
            return;
        }
        alert(`¡Reserva confirmada por ${formatearMoneda(Number(document.getElementById("total-carrito").textContent))}! Nos vemos en Urubamba.`);
        miCarrito.vaciar();
        actualizarVistaCarrito();
    });

    // 5. Eventos de FOCO (focus y blur) en todos los campos de entrada
    const inputs = document.querySelectorAll("input, textarea");
    inputs.forEach(campo => {
        campo.addEventListener("focus", (e) => e.target.classList.add("campo-enfocado"));
        campo.addEventListener("blur", (e) => e.target.classList.remove("campo-enfocado"));
    });

    // Validación de envío de formulario
    document.getElementById("form-contacto").addEventListener("submit", (e) => {
        e.preventDefault();
        alert("Gracias por tu consulta. Un asesor turístico de Urubamba te responderá pronto.");
        e.target.reset();
    });
});

// 6. Evento de DESPLAZAMIENTO (scroll)
window.addEventListener("scroll", () => {
    const btnSubir = document.getElementById("btn-subir");
    if (window.scrollY > 250) {
        btnSubir.style.display = "block";
    } else {
        btnSubir.style.display = "none";
    }
});

document.getElementById("btn-subir").addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
});