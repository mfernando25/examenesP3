/* =====================================
   CONSTRUMARKET
   Consolidado 2 - Comercio electrónico con carrito de compras
   HTML + CSS + JavaScript
   Integrante: Torres Mejia Braulio
===================================== */

"use strict";


/* =====================================
   1. VALORES, TIPOS Y OPERADORES
===================================== */

const NOMBRE_TIENDA = "ConstruMarket";   // string
const IGV = 0.18;                        // number
const ENVIO_GRATIS_DESDE = 500;          // number
const COSTO_ENVIO = 25;                  // number
const LIMITE_POR_PRODUCTO = 20;          // number

let cuponActivo = null;                  // null: todavía no hay cupón
let ultimoPedido;                        // undefined: todavía no hay pedido

// typeof permite comprobar el tipo de un valor
const esNumero = valor => typeof valor === "number" && !Number.isNaN(valor);


/* =====================================
   2. FUNCIONES
===================================== */

/* Función de flecha */
const formatearSoles = monto => `S/ ${monto.toFixed(2)}`;

/* Argumentos: el objeto arguments recibe todos los valores enviados */
function sumarTodo() {

    let total = 0;

    for (let i = 0; i < arguments.length; i++) {
        total += arguments[i];
    }

    return total;
}

/* Función recursiva: suma el precio de cada línea del carrito */
function sumarLineas(lineas, posicion = 0) {

    if (posicion >= lineas.length) {
        return 0;
    }

    const linea = lineas[posicion];

    return linea.producto.precioFinal(linea.cantidad) +
           sumarLineas(lineas, posicion + 1);
}

/* Funciones crecientes: se parte de una función pequeña
   y se construyen otras más completas encima de ella */
function rellenarCeros(numero, ancho) {

    let texto = String(numero);

    while (texto.length < ancho) {
        texto = "0" + texto;
    }

    return texto;
}

const codigoPedido = numero => `PED-${rellenarCeros(numero, 4)}`;

const calcularEnvio = subtotal =>
    (subtotal === 0 || subtotal >= ENVIO_GRATIS_DESDE) ? 0 : COSTO_ENVIO;

function calcularTotales(subtotal, porcentajeCupon = 0) {

    const descuento = subtotal * porcentajeCupon;
    const base = subtotal - descuento;
    const envio = calcularEnvio(base);
    const total = base + envio;
    const igv = base - base / (1 + IGV);

    return { descuento, envio, total, igv };
}

/* Generar un número de pedido que no se repita */
const numerosUsados = new Set();

function generarNumeroPedido() {

    let numero;

    do {
        numero = Math.floor(Math.random() * 9000) + 1000;
    } while (numerosUsados.has(numero));

    numerosUsados.add(numero);

    return numero;
}

/* Quita tildes y mayúsculas para comparar textos */
const normalizar = texto =>
    texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();


/* =====================================
   3. CLASES, ENCAPSULAMIENTO Y POLIMORFISMO
===================================== */

class Producto {

    // Campo privado (encapsulamiento)
    #precio;

    constructor(id, nombre, categoria, precio, presentacion) {
        this.id = id;
        this.nombre = nombre;
        this.categoria = categoria;
        this.presentacion = presentacion;
        this.#precio = precio;
    }

    get precio() {
        return this.#precio;
    }

    set precio(valor) {
        if (esNumero(valor) && valor > 0) {
            this.#precio = valor;
        }
    }

    // Método que cada subclase redefine (polimorfismo)
    descuento(cantidad) {
        return 0;
    }

    precioFinal(cantidad) {
        const bruto = this.#precio * cantidad;
        return bruto - bruto * this.descuento(cantidad);
    }

    detalle() {
        return this.presentacion;
    }
}

class Material extends Producto {

    descuento(cantidad) {
        return cantidad >= 10 ? 0.05 : 0;
    }

    detalle() {
        return `${this.presentacion} · -5 % desde 10 unid.`;
    }
}

class Acero extends Producto {

    descuento(cantidad) {

        if (cantidad >= 20) {
            return 0.08;
        } else if (cantidad >= 10) {
            return 0.04;
        } else {
            return 0;
        }
    }

    detalle() {
        return `${this.presentacion} · -4 % desde 10, -8 % desde 20`;
    }
}

class Herramienta extends Producto {

    descuento(cantidad) {
        return cantidad >= 3 ? 0.03 : 0;
    }

    detalle() {
        return `${this.presentacion} · -3 % desde 3 unid.`;
    }
}


/* =====================================
   4. PROTOTIPOS
===================================== */

// Función constructora con método en su prototipo
function Cliente(nombre, correo) {
    this.nombre = nombre;
    this.correo = correo;
}

Cliente.prototype.saludo = function () {
    return `Hola, ${this.nombre} (${this.correo})`;
};

// Método agregado al prototipo de una clase existente
Producto.prototype.etiquetaPrecio = function () {
    return formatearSoles(this.precio);
};


/* =====================================
   5. OBJETOS, ARRAYS Y MAPAS
===================================== */

// Mapa: código de cupón -> porcentaje de descuento
const cupones = new Map([
    ["CONSTRU10", 0.10],
    ["OBRA5", 0.05]
]);

// Array de objetos (instancias de las clases)
const catalogo = [
    new Material("cem-01", "Cemento Portland Tipo I", "cemento", 29.90, "Bolsa 42.5 kg"),
    new Material("lad-01", "Ladrillo King Kong 18 huecos", "cemento", 1.20, "Unidad"),
    new Material("are-01", "Arena fina", "cemento", 65.00, "Metro cúbico"),
    new Acero("fie-01", "Fierro corrugado de 3/8\"", "fierro", 21.50, "Varilla 9 m"),
    new Acero("fie-02", "Fierro corrugado de 1/2\"", "fierro", 38.90, "Varilla 9 m"),
    new Acero("ala-01", "Alambre negro N.º 16", "fierro", 5.50, "Kilogramo"),
    new Herramienta("her-01", "Taladro percutor 650 W", "herramientas", 189.00, "Unidad"),
    new Herramienta("her-02", "Nivel de burbuja 60 cm", "herramientas", 32.00, "Unidad"),
    new Herramienta("her-03", "Casco de seguridad", "herramientas", 24.90, "Unidad")
];

// Mapa: id -> producto
const indice = new Map(catalogo.map(producto => [producto.id, producto]));

// Clase con estado privado: guarda id -> cantidad en un Map
class Carrito {

    #items = new Map();

    agregar(id, cantidad = 1) {

        const actual = this.#items.get(id) ?? 0;
        const nueva = Math.min(actual + cantidad, LIMITE_POR_PRODUCTO);

        if (nueva <= 0) {
            this.#items.delete(id);
        } else {
            this.#items.set(id, nueva);
        }

        return nueva;
    }

    quitar(id) {
        this.#items.delete(id);
    }

    vaciar() {
        this.#items.clear();
    }

    get totalUnidades() {
        return sumarTodo(...this.#items.values());
    }

    get lineas() {
        return [...this.#items].map(([id, cantidad]) => ({
            producto: indice.get(id),
            cantidad: cantidad
        }));
    }

    get subtotal() {
        return sumarLineas(this.lineas);
    }
}

const carrito = new Carrito();


/* =====================================
   6. ELEMENTOS DEL DOM
===================================== */

const buscador = document.querySelector("#buscador");
const sinResultados = document.querySelector("#sin-resultados");
const contenido = document.querySelector("#contenido");
const cuerpoCarrito = document.querySelector("#cuerpo-carrito");
const contador = document.querySelector("#contador");
const inputCupon = document.querySelector("#cupon");
const mensajeCarrito = document.querySelector("#mensaje-carrito");
const listaEventos = document.querySelector("#registro-eventos");
const mensajeEmergente = document.querySelector("#toast");
const botonSubir = document.querySelector("#btnSubir");
const textoPromo = document.querySelector("#promo");
const ayudaCampo = document.querySelector("#ayuda-campo");


/* =====================================
   7. MENSAJE EMERGENTE (temporizador)
===================================== */

let temporizadorMensaje;

function mostrarMensaje(texto) {

    mensajeEmergente.textContent = texto;
    mensajeEmergente.classList.add("visible");

    clearTimeout(temporizadorMensaje);

    temporizadorMensaje = setTimeout(() => {
        mensajeEmergente.classList.remove("visible");
    }, 2500);
}


/* =====================================
   8. CATÁLOGO (manipulación del DOM)
===================================== */

function crearBoton(texto, accion, id) {

    const boton = document.createElement("button");

    boton.type = "button";
    boton.className = "boton-chico";
    boton.textContent = texto;
    boton.dataset.accion = accion;
    boton.dataset.id = id;

    return boton;
}

function renderCatalogo() {

    document.querySelectorAll(".lista-productos").forEach(contenedor => {

        const categoria = contenedor.dataset.categoria;
        const productos = catalogo.filter(p => p.categoria === categoria);

        for (const producto of productos) {

            const fila = document.createElement("div");
            fila.className = "producto";
            fila.dataset.nombre = normalizar(producto.nombre);

            const info = document.createElement("div");

            const nombre = document.createElement("strong");
            nombre.textContent = producto.nombre;

            const detalle = document.createElement("small");
            detalle.textContent = producto.detalle();

            info.append(nombre, detalle);

            const precio = document.createElement("span");
            precio.className = "precio";
            precio.textContent = producto.etiquetaPrecio();

            const boton = crearBoton("Agregar", "agregar", producto.id);

            // Evento en el objetivo (fase de destino)
            boton.addEventListener("click", () => {
                registrarEvento("Objetivo", `botón «Agregar» de ${producto.nombre}`);
                agregarAlCarrito(producto.id);
            });

            fila.append(info, precio, boton);
            contenedor.append(fila);
        }
    });
}

function filtrarCatalogo() {

    const texto = normalizar(buscador.value.trim());
    let visibles = 0;

    document.querySelectorAll(".producto").forEach(fila => {

        const coincide = fila.dataset.nombre.includes(texto);

        fila.hidden = !coincide;

        if (coincide) {
            visibles++;
        }
    });

    // Se oculta la tarjeta completa si ninguno de sus productos coincide
    document.querySelectorAll(".catalogo article").forEach(articulo => {
        articulo.hidden = !articulo.querySelector(".producto:not([hidden])");
    });

    sinResultados.hidden = visibles !== 0;
}


/* =====================================
   9. CARRITO (manipulación del DOM)
===================================== */

function agregarAlCarrito(id) {

    const producto = indice.get(id);
    const cantidad = carrito.agregar(id);

    renderCarrito();

    if (cantidad === LIMITE_POR_PRODUCTO) {
        mostrarMensaje(`Límite de ${LIMITE_POR_PRODUCTO} unidades de ${producto.nombre}`);
    } else {
        mostrarMensaje(`${producto.nombre} agregado al carrito`);
    }
}

function renderCarrito() {

    const lineas = carrito.lineas;

    cuerpoCarrito.replaceChildren();

    if (lineas.length === 0) {

        const filaVacia = cuerpoCarrito.insertRow();
        const celdaVacia = filaVacia.insertCell();

        celdaVacia.colSpan = 5;
        celdaVacia.textContent = "Tu carrito está vacío. Agrega productos del catálogo.";
    }

    for (let i = 0; i < lineas.length; i++) {

        const { producto, cantidad } = lineas[i];
        const fila = cuerpoCarrito.insertRow();

        fila.insertCell().textContent = producto.nombre;

        const numero = document.createElement("span");
        numero.className = "cantidad";
        numero.textContent = cantidad;

        fila.insertCell().append(
            crearBoton("−", "menos", producto.id),
            numero,
            crearBoton("+", "mas", producto.id)
        );

        fila.insertCell().textContent = producto.etiquetaPrecio();
        fila.insertCell().textContent = formatearSoles(producto.precioFinal(cantidad));
        fila.insertCell().append(crearBoton("Quitar", "quitar", producto.id));
    }

    const subtotal = carrito.subtotal;
    const porcentaje = cuponActivo ? cuponActivo.porcentaje : 0;
    const { descuento, envio, total, igv } = calcularTotales(subtotal, porcentaje);

    document.querySelector("#subtotal").textContent = formatearSoles(subtotal);
    document.querySelector("#descuento").textContent = "- " + formatearSoles(descuento);
    document.querySelector("#envio").textContent = envio === 0 ? "Gratis" : formatearSoles(envio);
    document.querySelector("#total").textContent = formatearSoles(total);
    document.querySelector("#igv").textContent = formatearSoles(igv);

    contador.textContent = carrito.totalUnidades;
}

function aplicarCupon() {

    const codigo = inputCupon.value.trim().toUpperCase();
    const porcentaje = cupones.get(codigo);

    if (porcentaje === undefined) {

        cuponActivo = null;
        mostrarMensaje("El cupón no es válido");

    } else {

        cuponActivo = { codigo, porcentaje };
        mostrarMensaje(`Cupón ${codigo} aplicado: ${Math.round(porcentaje * 100)} % de descuento`);
    }

    renderCarrito();
}

function finalizarCompra() {

    if (carrito.totalUnidades === 0) {

        mensajeCarrito.textContent =
            `El carrito está vacío. Último pedido: ${ultimoPedido ?? "ninguno"}.`;
        return;
    }

    const porcentaje = cuponActivo ? cuponActivo.porcentaje : 0;
    const { total } = calcularTotales(carrito.subtotal, porcentaje);

    ultimoPedido = codigoPedido(generarNumeroPedido());

    mensajeCarrito.textContent =
        `Pedido ${ultimoPedido} registrado por ${formatearSoles(total)}. ` +
        `Gracias por comprar en ${NOMBRE_TIENDA}. (Vista previa: no se envió información)`;

    carrito.vaciar();
    cuponActivo = null;
    inputCupon.value = "";

    renderCarrito();
}

function vaciarCarrito() {

    carrito.vaciar();
    cuponActivo = null;
    mensajeCarrito.textContent = "";

    renderCarrito();
    mostrarMensaje("Carrito vaciado");
}


/* =====================================
   10. EVENTOS DEL CARRITO
===================================== */

// Delegación de eventos: un solo listener para todos los botones de la tabla
cuerpoCarrito.addEventListener("click", evento => {

    const boton = evento.target.closest("button[data-accion]");

    if (!boton) {
        return;
    }

    const { accion, id } = boton.dataset;

    switch (accion) {

        case "mas":
            agregarAlCarrito(id);
            break;

        case "menos":
            carrito.agregar(id, -1);
            renderCarrito();
            break;

        case "quitar":
            carrito.quitar(id);
            renderCarrito();
            mostrarMensaje("Producto quitado del carrito");
            break;

        default:
            break;
    }
});

document.querySelector("#btnCupon").addEventListener("click", aplicarCupon);
document.querySelector("#btnFinalizar").addEventListener("click", finalizarCompra);
document.querySelector("#btnVaciar").addEventListener("click", vaciarCarrito);


/* =====================================
   11. EVENTOS DE TECLADO
===================================== */

// keyup: filtra los productos mientras se escribe
buscador.addEventListener("keyup", filtrarCatalogo);

// keydown: atajos de teclado
document.addEventListener("keydown", evento => {

    const campos = ["INPUT", "TEXTAREA", "SELECT"];
    const escribiendo = campos.includes(document.activeElement.tagName);

    if (evento.key === "/" && !escribiendo) {
        evento.preventDefault();
        buscador.focus();
    }

    if (evento.key === "Escape" && document.activeElement === buscador) {
        buscador.value = "";
        filtrarCatalogo();
        buscador.blur();
    }

    if (evento.key === "Enter" && document.activeElement === inputCupon) {
        aplicarCupon();
    }
});


/* =====================================
   12. EVENTOS DE DESPLAZAMIENTO (scroll)
===================================== */

window.addEventListener("scroll", () => {
    botonSubir.hidden = window.scrollY < 300;
});

botonSubir.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
});


/* =====================================
   13. EVENTOS DE ENFOQUE (focus y blur)
===================================== */

document.querySelectorAll("#formulario input, #formulario select, #formulario textarea")
    .forEach(campo => {

        campo.addEventListener("focus", () => {

            const etiqueta = document.querySelector(`label[for="${campo.id}"]`);
            const nombreCampo = etiqueta
                ? etiqueta.textContent.replace(/\s+/g, " ").replace(":", "").trim()
                : campo.id;

            campo.classList.add("enfocado");
            ayudaCampo.textContent = `Campo activo: ${nombreCampo}`;
        });

        campo.addEventListener("blur", () => {
            campo.classList.remove("enfocado");
            ayudaCampo.textContent = "";
        });
    });


/* =====================================
   14. TEMPORIZADORES (setInterval y setTimeout)
===================================== */

const promociones = [
    "Envío gratis en compras desde S/ 500",
    "Usa el cupón CONSTRU10 y obtén 10 % de descuento",
    "Descuentos por cantidad en cemento, fierro y herramientas"
];

let posicionPromo = 0;

setInterval(() => {
    posicionPromo = (posicionPromo + 1) % promociones.length;
    textoPromo.textContent = promociones[posicionPromo];
}, 4000);


/* =====================================
   15. PROPAGACIÓN DE EVENTOS
   Captura -> objetivo -> burbujeo
===================================== */

function registrarEvento(fase, lugar) {

    // Se quita el texto inicial la primera vez
    if (listaEventos.dataset.limpio !== "no") {
        listaEventos.replaceChildren();
        listaEventos.dataset.limpio = "no";
    }

    const item = document.createElement("li");
    item.textContent = `${fase}: ${lugar}`;
    listaEventos.append(item);
}

// Fase de captura (tercer argumento true): baja desde la sección hasta el botón
contenido.addEventListener("click", () => {
    listaEventos.replaceChildren();
    registrarEvento("Captura", "sección #contenido");
}, true);

// Fase de burbujeo: sube desde el botón hacia los contenedores
document.querySelectorAll(".catalogo article").forEach(articulo => {
    articulo.addEventListener("click", () => {
        registrarEvento("Burbujeo", `tarjeta #${articulo.id}`);
    });
});

contenido.addEventListener("click", () => {
    registrarEvento("Burbujeo", "sección #contenido");
});


/* =====================================
   16. FORMULARIO DE CONSULTA
===================================== */

const botonConsulta = document.querySelector("#btnConsulta");

botonConsulta.addEventListener("click", () => {

    const nombre = document.querySelector("#nombre").value;
    const correo = document.querySelector("#correo").value;
    const categoria = document.querySelector("#categoria").value;
    const resultado = document.querySelector("#resultado");

    if (nombre === "" || correo === "" || categoria === "") {

        alert("Completa el nombre, el correo y la categoría del producto.");
        resultado.textContent = "Faltan datos para preparar la consulta.";

    } else {

        const cliente = new Cliente(nombre, correo);

        resultado.textContent = cliente.saludo() +
            ". Consulta preparada sobre: " + categoria + ".";

        alert("Se muestra una vista previa. No se ha enviado información.");
    }
});


/* =====================================
   17. RESUMEN DEL CATÁLOGO
   Arrays, objetos, forEach, DOM, reduce, includes y encapsulamiento
===================================== */

// Función auxiliar para mostrar resultados en la página
function mostrar(id, resultado) {
    document.getElementById(id).textContent = resultado;

    // También mostramos el resultado en la consola
    console.log(resultado);
}


// ======================================
// 17.1 ARRAYS
// ======================================

const categorias = ["Cemento y albañilería", "Fierro y acero", "Herramientas"];

const categoriasIniciales = [...categorias];

categorias[2] = "Herramientas y equipamiento";
categorias.push("Seguridad");

const eliminada = categorias.pop();

mostrar(
    "salida-arrays",
    `Array inicial: ${categoriasIniciales}
Elemento en posición 0: ${categoriasIniciales[0]}
Cantidad de elementos: ${categorias.length}
Elemento eliminado: ${eliminada}
Array final: ${JSON.stringify(categorias)}`
);


// ======================================
// 17.2 OBJETOS
// ======================================

const tienda = {
    nombre: NOMBRE_TIENDA,
    totalProductos: catalogo.length,
    ventaOnline: true
};

mostrar(
    "salida-objetos",
    `Tienda: ${tienda.nombre}
Productos en catálogo: ${tienda["totalProductos"]}
Venta online: ${tienda.ventaOnline}

Primer producto del array: ${catalogo[0].nombre}`
);


// ======================================
// 17.3 FOREACH() Y DOM
// ======================================

const listaCategorias = document.querySelector("#listaCategorias");

categorias.forEach((categoria, posicion) => {

    const item = document.createElement("li");

    item.textContent = `${posicion + 1}. ${categoria}`;

    listaCategorias.appendChild(item);
});


// ======================================
// 17.4 REDUCE()
// ======================================

const precios = catalogo.map(producto => producto.precio);

const sumaPrecios = precios.reduce(
    (acumulador, precio) => acumulador + precio,
    0
);

const promedioPrecios = sumaPrecios / precios.length;

mostrar(
    "salida-reduce",
    `Cantidad de productos: ${precios.length}
Suma de precios: ${formatearSoles(sumaPrecios)}
Precio promedio: ${formatearSoles(promedioPrecios)}`
);


// ======================================
// 17.5 INCLUDES()
// ======================================

const nombresProductos = catalogo.map(producto => producto.nombre);

mostrar(
    "salida-includes",
    `¿Existe "Casco de seguridad"? ${nombresProductos.includes("Casco de seguridad")}
¿Existe "Cemento"? ${nombresProductos.includes("Cemento")}
¿Existe "casco de seguridad"? ${nombresProductos.includes("casco de seguridad")}`
);


// ======================================
// 17.6 ENCAPSULAMIENTO
// ======================================

const productoPrueba = new Material("prueba", "Producto de prueba", "cemento", 10, "Unidad");

productoPrueba.precio = -5;   // se rechaza: el setter solo acepta valores positivos
productoPrueba.precio = 12;   // se acepta

mostrar(
    "salida-encapsulamiento",
    `Precio inicial: 10
Intento de asignar un precio negativo: -5 (rechazado)
Precio actual: ${productoPrueba.precio}`
);


/* =====================================
   18. FUNCIONES DE EJEMPLO Y CALCULADORAS
   Funciones con parámetros, flecha y crecientes
===================================== */

// FUNCIÓN CON PARÁMETROS Y RETORNO
function calcularSubtotal(precio, cantidad) {
    // declaración de variables locales
    var subtotal;

    // instrucciones
    subtotal = precio * cantidad;

    return subtotal;
}

// SINTAXIS BÁSICA (el resultado se muestra en la consola con F12)
function mostrarEnConsola(p1, p2) {
    console.log("Parámetros recibidos:", p1, p2);
}

// FUNCIONES SIN PARÁMETROS
function mostrarFecha() {
    const fecha = new Date();
    return "Hoy es: " + fecha.toLocaleDateString();
}

// FUNCIÓN CON PARÁMETRO QUE MODIFICA LA PÁGINA
function cambiarColorFondo(color) {
    document.body.style.backgroundColor = color;
}

// FUNCIONES FLECHA
const saludarFlecha = nombre => `Hola, ${nombre}. Bienvenido a ConstruMarket.`;

const sumarFlecha = (a, b) => a + b;

// FUNCIÓN CRECIENTE: se apoya en otra función más pequeña
function cuadrado(n) {
    return n * n;
}

function areaConMerma(lado, merma) {
    // el área se calcula con cuadrado() y se le suma el porcentaje de merma
    return sumarFlecha(cuadrado(lado), cuadrado(lado) * merma);
}


// Eventos para ejecutar los ejemplos desde los botones
let fondoCambiado = false;

document.querySelector("#btnSubtotal").addEventListener("click", () => {
    const precio = Number(document.querySelector("#precioCalc").value);
    const cantidad = Number(document.querySelector("#cantidadCalc").value);

    mostrarEnConsola(precio, cantidad);

    document.querySelector("#resultadoSubtotal").textContent =
        "Subtotal: S/ " + calcularSubtotal(precio, cantidad).toFixed(2);
});

document.querySelector("#btnCuadrado").addEventListener("click", () => {
    const lado = Number(document.querySelector("#ladoCalc").value);

    document.querySelector("#resultadoCuadrado").textContent =
        "Área: " + cuadrado(lado).toFixed(2) + " m² · con 5 % de merma: " +
        areaConMerma(lado, 0.05).toFixed(2) + " m²";
});

document.querySelector("#btnFecha").addEventListener("click", () => {
    document.querySelector("#resultadoFecha").textContent = mostrarFecha();
});

document.querySelector("#btnSaludo").addEventListener("click", () => {
    document.querySelector("#resultadoFecha").textContent = saludarFlecha("cliente");
});

document.querySelector("#btnFondo").addEventListener("click", () => {
    fondoCambiado = !fondoCambiado;
    cambiarColorFondo(fondoCambiado ? "#e9efe7" : "");
});


/* =====================================
   19. EVENTO DE CARGA (load) E INICIO
===================================== */

renderCatalogo();
renderCarrito();

window.addEventListener("load", () => {
    mostrarMensaje(`Bienvenido a ${NOMBRE_TIENDA}`);
});
