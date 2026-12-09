// VALORES, TIPOS y OPERADORES
const MONEDA = "S/";
let categoriaActual = "Todos";
let tiendaActiva = true;

// CLASE BASE Y ENCAPSULAMIENTO
class PublicacionEtica {
    #precio;

    constructor(id, titulo, categoria, precio, descripcion) {
        this.id = id;
        this.titulo = titulo;
        this.categoria = categoria;
        this.#precio = precio;
        this.descripcion = descripcion;
    }

    obtenerPrecio() {
        return this.#precio;
    }

    obtenerModalidad() {
        return "Recurso Académico";
    }
}

// uso de POLIMORFISMo
class LibroCritico extends PublicacionEtica {
    constructor(id, titulo, categoria, precio, descripcion, paginas) {
        super(id, titulo, categoria, precio, descripcion);
        this.paginas = paginas;
    }

    obtenerModalidad() {
        return `Libro Digital (${this.paginas} págs.)`;
    }
}

class SeminarioLukacs extends PublicacionEtica {
    constructor(id, titulo, categoria, precio, descripcion, horas) {
        super(id, titulo, categoria, precio, descripcion);
        this.horas = horas;
    }

    obtenerModalidad() {
        return `Seminario Crítico (${this.horas} horas)`;
    }
}

// USO de PROTOTIPO
PublicacionEtica.prototype.mostrarFicha = function () {
    return `${this.titulo} - ${MONEDA} ${this.obtenerPrecio().toFixed(2)}`;
};

// USO de ARRAY DE OBJETOS, etc
const catalogo = [
    new LibroCritico(
        1,
        "El Neo-ente y los Límites del Transhumanismo",
        "Transhumanismo y Neo-ente",
        38.00,
        "Análisis sobre la convergencia entre IA, edición genética y pérdida de la esencia humana.",
        190
    ),
    new SeminarioLukacs(
        2,
        "Seminario: Progreso Técnico sin Progreso Moral",
        "Transhumanismo y Neo-ente",
        55.00,
        "Debate basado en las tesis de Miklos Lukacs sobre la falsa neutralidad tecnológica.",
        6
    ),
    new LibroCritico(
        3,
        "Algoritmos de Caja Negra y Delegación Cognitiva",
        "Caja Negra y Transparencia",
        32.00,
        "Estudio sobre la opacidad en sistemas de IA y el riesgo de tratar a las personas como recursos.",
        145
    ),
    new SeminarioLukacs(
        4,
        "Auditoría Ética frente a Sesgos Algorítmicos",
        "Sesgos y Control Social",
        48.00,
        "Herramientas críticas para evitar discriminaciones automatizadas en ingeniería de software.",
        8
    )
];

const carritoMap = new Map();

// USO de FUNCIÓN CRECIENTE
function calcularDescuentoCreciente(cantidad) {
    if (cantidad < 3) {
        return 0;
    }
    const porcentaje = cantidad * 3;
    return porcentaje > 20 ? 20 : porcentaje;
}

// USO de FUNCIÓN RECURSIVA
function calcularSubtotalRecursivo(items, indice = 0) {
    if (indice >= items.length) {
        return 0;
    }
    const actual = items[indice].producto.obtenerPrecio() * items[indice].cantidad;
    return actual + calcularSubtotalRecursivo(items, indice + 1);
}

// USO de FUNCIÓN FLECHA
const formatearMonto = (numero) => numero.toFixed(2);

// ESTRUCTURAS DE CONTROL, DOM
function renderizarProductos(filtroTexto = "") {
    const contenedor = document.querySelector("#contenedor-productos");
    contenedor.innerHTML = "";

    const texto = filtroTexto.toLowerCase().trim();
    let encontrados = 0;

    catalogo.forEach((prod) => {
        const pasaCategoria = (categoriaActual === "Todos") || (prod.categoria === categoriaActual);
        const pasaTexto =
            prod.titulo.toLowerCase().includes(texto) ||
            prod.descripcion.toLowerCase().includes(texto);

        if (pasaCategoria && pasaTexto) {
            encontrados++;
            const tarjeta = document.createElement("div");
            tarjeta.className = "tarjeta-producto";
            tarjeta.innerHTML = `
                <div>
                    <span class="etiqueta-formato">${prod.obtenerModalidad()}</span>
                    <h4>${prod.titulo}</h4>
                    <p><strong>Eje:</strong> ${prod.categoria}</p>
                    <p>${prod.descripcion}</p>
                </div>
                <div>
                    <p class="precio-item">${MONEDA} ${formatearMonto(prod.obtenerPrecio())}</p>
                    <button type="button" class="btn-agregar" data-id="${prod.id}">Agregar al carrito</button>
                </div>
            `;
            contenedor.appendChild(tarjeta);
        }
    });

    if (encontrados === 0) {
        contenedor.innerHTML = `<p>No se encontraron recursos para "${filtroTexto}".</p>`;
    }
}

function actualizarCarrito() {
    const lista = document.querySelector("#lista-carrito");
    const contador = document.querySelector("#contador-carrito");
    const subtotalEl = document.querySelector("#subtotal");
    const descuentoEl = document.querySelector("#descuento");
    const totalEl = document.querySelector("#total");

    lista.innerHTML = "";
    const listaItems = Array.from(carritoMap.values());

    if (listaItems.length === 0) {
        lista.innerHTML = "<p>Tu carrito está vacío. Selecciona un recurso del catálogo.</p>";
        contador.textContent = "0";
        subtotalEl.textContent = "0.00";
        descuentoEl.textContent = "0.00";
        totalEl.textContent = "0.00";
        return;
    }

    const unidades = listaItems.reduce((acc, item) => acc + item.cantidad, 0);

    for (const [id, item] of carritoMap) {
        const fila = document.createElement("div");
        fila.className = "item-carrito";
        fila.innerHTML = `
            <div>
                <strong>${item.producto.titulo}</strong><br>
                <span>${item.cantidad} x ${MONEDA} ${formatearMonto(item.producto.obtenerPrecio())}</span>
            </div>
            <button type="button" class="btn-eliminar" data-id="${id}">Quitar</button>
        `;
        lista.appendChild(fila);
    }

    const subtotal = calcularSubtotalRecursivo(listaItems);
    const porcentajeDesc = calcularDescuentoCreciente(unidades);
    const descuento = subtotal * (porcentajeDesc / 100);
    const total = subtotal - descuento;

    contador.textContent = unidades;
    subtotalEl.textContent = formatearMonto(subtotal);
    descuentoEl.textContent = `${formatearMonto(descuento)} (${porcentajeDesc}%)`;
    totalEl.textContent = formatearMonto(total);
}

// EVENTO DE CARGA
window.addEventListener("load", () => {
    renderizarProductos();
    actualizarCarrito();
});

// EVENTO DE TECLADO
const buscador = document.querySelector("#buscador");
buscador.addEventListener("keyup", (e) => {
    renderizarProductos(e.target.value);
});

// EVENTOS DE FOCO
const campos = document.querySelectorAll("input[type='text'], input[type='email'], textarea");
campos.forEach((campo) => {
    campo.addEventListener("focus", () => campo.classList.add("campo-enfocado"));
    campo.addEventListener("blur", () => campo.classList.remove("campo-enfocado"));
});

// EVENTO DE DESPLAZAMIENTO
window.addEventListener("scroll", () => {
    const scrollActual = window.scrollY;
    const alturaTotal = document.documentElement.scrollHeight - window.innerHeight;
    const porcentaje = alturaTotal > 0 ? Math.round((scrollActual / alturaTotal) * 100) : 0;
    document.querySelector("#estado-scroll").textContent = `Progreso de lectura: ${porcentaje}%`;
});

// PROPAGACIÓN DE EVENTOS (CAPTURA Y BURBUJEO)
const contenedorProductos = document.querySelector("#contenedor-productos");

contenedorProductos.addEventListener("click", (e) => {
    if (e.target.classList.contains("btn-agregar")) {
        console.log("CAPTURA:", e.target.textContent);
    }
}, true);

contenedorProductos.addEventListener("click", (e) => {
    if (e.target.classList.contains("btn-agregar")) {
        e.stopPropagation();
        const id = parseInt(e.target.getAttribute("data-id"));
        const encontrado = catalogo.find((p) => p.id === id);

        if (encontrado && tiendaActiva) {
            if (carritoMap.has(id)) {
                carritoMap.get(id).cantidad++;
            } else {
                carritoMap.set(id, { producto: encontrado, cantidad: 1 });
            }
            console.log(encontrado.mostrarFicha());
            actualizarCarrito();
        }
    }
});

document.querySelector("#lista-carrito").addEventListener("click", (e) => {
    if (e.target.classList.contains("btn-eliminar")) {
        const id = parseInt(e.target.getAttribute("data-id"));
        if (carritoMap.has(id)) {
            const registro = carritoMap.get(id);
            if (registro.cantidad > 1) {
                registro.cantidad--;
            } else {
                carritoMap.delete(id);
            }
            actualizarCarrito();
        }
    }
});

// BUCLE WHILE EN FILTROS
const botonesFiltro = document.querySelectorAll(".btn-filtro");
let i = 0;
while (i < botonesFiltro.length) {
    botonesFiltro[i].addEventListener("click", function () {
        botonesFiltro.forEach((b) => b.classList.remove("activo"));
        this.classList.add("activo");
        categoriaActual = this.getAttribute("data-categoria");
        renderizarProductos(buscador.value);
    });
    i++;
}

document.querySelector("#btn-vaciar").addEventListener("click", () => {
    carritoMap.clear();
    actualizarCarrito();
});

// TEMPORIZADORES
const mensajes = [
    "Beneficio académico: lleva 3 o más recursos y obtén descuento creciente.",
    "La IA debe ser una herramienta complementaria, nunca un sustituto moral.",
    "Seminarios con análisis crítico sobre algoritmos de caja negra."
];
let indiceMsg = 0;

setInterval(() => {
    indiceMsg = (indiceMsg + 1) % mensajes.length;
    document.querySelector("#mensaje-temporizador").textContent = mensajes[indiceMsg];
}, 5000);

document.querySelector("#btn-comprar").addEventListener("click", () => {
    const avisoCompra = document.querySelector("#notificacion-compra");
    if (carritoMap.size === 0) {
        avisoCompra.style.color = "#c0392b";
        avisoCompra.textContent = "Selecciona al menos un recurso antes de confirmar.";
    } else {
        avisoCompra.style.color = "#27ae60";
        avisoCompra.textContent = "Inscripción y pedido confirmados.";
        carritoMap.clear();
        actualizarCarrito();
    }

    setTimeout(() => {
        avisoCompra.textContent = "";
    }, 4000);
});

document.querySelector("#form-debate").addEventListener("submit", (e) => {
    e.preventDefault();
    const nombre = document.querySelector("#nombre").value.trim();
    const respuesta = document.querySelector("#respuesta-formulario");
    respuesta.style.color = "#27ae60";
    respuesta.style.fontWeight = "bold";
    respuesta.textContent = `Gracias, ${nombre}. Tu reflexión crítica ha sido registrada.`;
    e.target.reset();
});