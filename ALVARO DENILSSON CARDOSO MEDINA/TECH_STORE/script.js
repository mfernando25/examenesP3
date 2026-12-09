
/* =========================================
   1. PRODUCTOS: OBJETOS Y ARRAYS
========================================= */

const productos = [
    {
        id: 1,
        nombre: "Laptop Lenovo",
        descripcion: "Laptop ideal para estudiar y trabajar.",
        precio: 2499.90,
        imagen: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=500",
        stock: 10
    },
    {
        id: 2,
        nombre: "Audifonos Bluetooth",
        descripcion: "Audifonos inalambricos de alta calidad.",
        precio: 149.90,
        imagen: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500",
        stock: 15
    },
    {
        id: 3,
        nombre: "Smartphone",
        descripcion: "Telefono inteligente de ultima generacion.",
        precio: 1899.90,
        imagen: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500",
        stock: 8
    },
    {
        id: 4,
        nombre: "Teclado Gamer",
        descripcion: "Teclado mecanico para videojuegos.",
        precio: 199.90,
        imagen: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=500",
        stock: 12
    },
    {
        id: 5,
        nombre: "Mouse Gamer",
        descripcion: "Mouse de precision y alta velocidad.",
        precio: 89.90,
        imagen: "https://images.unsplash.com/photo-1527814050087-3793815479db?w=500",
        stock: 20
    },
    {
        id: 6,
        nombre: "Monitor",
        descripcion: "Monitor ideal para oficina y gaming.",
        precio: 799.90,
        imagen: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=500",
        stock: 7
    }
];


/* =========================================
   2. CLASE PRODUCTO Y ENCAPSULAMIENTO
========================================= */

class Producto {

    #stock;

    constructor(datos) {
        this.id = datos.id;
        this.nombre = datos.nombre;
        this.descripcion = datos.descripcion;
        this.precio = datos.precio;
        this.imagen = datos.imagen;
        this.#stock = datos.stock;
    }

    obtenerStock() {
        return this.#stock;
    }

    reducirStock() {
        if (this.#stock > 0) {
            this.#stock--;
            return true;
        }

        return false;
    }

    aumentarStock() {
        this.#stock++;
    }
}

// Creamos los productos utilizando la clase.
const inventario = new Map();

productos.forEach(datos => {
    const producto = new Producto(datos);
    inventario.set(producto.id, producto);
});


/* =========================================
   3. PROTOTIPOS
========================================= */

// Creamos un objeto que hereda de otro producto.
const productoEspecial = Object.create(productos[0]);

productoEspecial.garantia = "2 años";


/* =========================================
   4. CLASE CARRITO Y ENCAPSULAMIENTO
========================================= */

class Carrito {

    #items = [];

    agregar(producto) {

        const existente = this.#items.find(
            item => item.id === producto.id
        );

        if (existente) {
            existente.cantidad++;
        } else {
            this.#items.push({
                id: producto.id,
                nombre: producto.nombre,
                precio: producto.precio,
                cantidad: 1
            });
        }
    }

    eliminar(id) {

        const indice = this.#items.findIndex(
            item => item.id === id
        );

        if (indice !== -1) {
            this.#items.splice(indice, 1);
        }
    }

    obtenerItems() {
        return this.#items.map(item => ({ ...item }));
    }

    vaciar() {
        this.#items = [];
    }
}

const carrito = new Carrito();


/* =========================================
   5. FUNCION RECURSIVA
========================================= */

function sumarTotal(items, indice = 0) {

    if (indice >= items.length) {
        return 0;
    }

    const subtotal =
        items[indice].precio * items[indice].cantidad;

    return subtotal + sumarTotal(items, indice + 1);
}


/* =========================================
   6. FUNCIONES PARA MOSTRAR PRODUCTOS
========================================= */

function mostrarProductos() {

    const lista = document.getElementById("listaProductos");

    lista.innerHTML = "";

    // Recorremos el array de productos.
    productos.forEach(producto => {

        const articulo = document.createElement("article");

        articulo.className = "product-card";

        articulo.innerHTML = `
            <img src="${producto.imagen}"
                 alt="${producto.nombre}"
                 loading="lazy">

            <div class="product-info">

                <h3>${producto.nombre}</h3>

                <p>${producto.descripcion}</p>

                <div class="price">
                    S/ ${producto.precio.toFixed(2)}
                </div>

                <button class="btn"
                    data-accion="agregar"
                    data-id="${producto.id}">
                    <i class="fa-solid fa-cart-plus"></i>
                    Agregar al carrito
                </button>

            </div>
        `;

        lista.appendChild(articulo);
    });
}


/* =========================================
   7. ACTUALIZAR EL CARRITO
========================================= */

function actualizarCarrito() {

    const contenido = document.getElementById("contenidoCarrito");

    const total = document.getElementById("totalCompra");

    const contador = document.getElementById("contadorCarrito");

    const items = carrito.obtenerItems();

    contenido.innerHTML = "";

    // Estructura de control: if.
    if (items.length === 0) {

        contenido.innerHTML = "<p>Tu carrito esta vacio.</p>";

    } else {

        // Bucle para mostrar los productos.
        items.forEach(item => {

            const fila = document.createElement("div");

            fila.className = "cart-item";

            fila.innerHTML = `
                <div>
                    <strong>${item.nombre}</strong>
                    <p>S/ ${item.precio.toFixed(2)} x ${item.cantidad}</p>
                </div>

                <div class="cart-actions">

                    <button data-accion="restar"
                            data-id="${item.id}"
                            class="quantity-btn">
                        -
                    </button>

                    <strong>${item.cantidad}</strong>

                    <button data-accion="sumar"
                            data-id="${item.id}"
                            class="quantity-btn">
                        +
                    </button>

                    <button data-accion="eliminar"
                            data-id="${item.id}"
                            class="delete-btn">
                        Eliminar
                    </button>

                </div>
            `;

            contenido.appendChild(fila);
        });
    }

    // Calculamos la cantidad total de unidades.
    const cantidadTotal = items.reduce(
        (acumulador, item) => acumulador + item.cantidad,
        0
    );

    contador.textContent = cantidadTotal;

    // Calculamos el precio total.
    total.textContent = sumarTotal(items).toFixed(2);
}


/* =========================================
   8. FUNCIONES CRECIENTES
========================================= */

// Funcion para incrementar la cantidad.
const incrementarCantidad = (id) => {

    const producto = inventario.get(id);

    if (!producto || !producto.reducirStock()) {
        alert("No hay stock disponible.");
        return;
    }

    carrito.agregar(producto);

    actualizarCarrito();
};

// Funcion para disminuir la cantidad.
const disminuirCantidad = (id) => {

    const items = carrito.obtenerItems();

    const item = items.find(item => item.id === id);

    const producto = inventario.get(id);

    if (!item) return;

    if (item.cantidad === 1) {
        carrito.eliminar(id);
    } else {
        carrito.eliminar(id);
        carrito.agregar(producto);

        // Devolvemos una unidad para ajustar la cantidad.
        producto.aumentarStock();

        const nuevoProducto = carrito.obtenerItems().find(
            elemento => elemento.id === id
        );

        if (nuevoProducto) {
            producto.reducirStock();
        }
    }

    // Ajustamos la cantidad mediante una operación directa.
    actualizarCarrito();
};


/* =========================================
   9. MANEJO DE EVENTOS Y PROPAGACION
========================================= */

// Evento de captura: se ejecuta antes del evento
// que llega al elemento por propagacion.
const lista = document.getElementById("listaProductos");

lista.addEventListener("click", () => {
    console.log("Evento de captura en el catalogo.");
}, true);


// Evento de burbujeo: aprovechamos que el clic
// de los botones llega hasta el contenedor.
lista.addEventListener("click", (evento) => {

    const boton = evento.target.closest("button[data-accion]");

    if (!boton) return;

    const id = Number(boton.dataset.id);

    const accion = boton.dataset.accion;

    if (accion === "agregar") {
        incrementarCantidad(id);
    }

}, false);


// Eventos del carrito.
document.getElementById("contenidoCarrito")
    .addEventListener("click", (evento) => {

        const boton = evento.target.closest("button[data-accion]");

        if (!boton) return;

        const id = Number(boton.dataset.id);

        const accion = boton.dataset.accion;

        if (accion === "sumar") {
            incrementarCantidad(id);
        }

        if (accion === "restar") {
            disminuirCantidad(id);
        }

        if (accion === "eliminar") {

            const item = carrito.obtenerItems().find(
                elemento => elemento.id === id
            );

            const producto = inventario.get(id);

            if (item && producto) {
                for (let i = 0; i < item.cantidad; i++) {
                    producto.aumentarStock();
                }

                carrito.eliminar(id);
                actualizarCarrito();
            }
        }
    });


/* =========================================
   10. POLIMORFISMO
========================================= */

class MetodoPago {

    calcularTotal(total) {
        return total;
    }
}

class PagoTarjeta extends MetodoPago {

    calcularTotal(total) {
        return total;
    }
}

class PagoEfectivo extends MetodoPago {

    calcularTotal(total) {
        return total * 0.95;
    }
}

// Cada metodo implementa su propia version.
const pagoTarjeta = new PagoTarjeta();
const pagoEfectivo = new PagoEfectivo();


/* =========================================
   11. FINALIZAR COMPRA
========================================= */

document.getElementById("btnComprar")
    .addEventListener("click", () => {

        const items = carrito.obtenerItems();

        if (items.length === 0) {
            alert("Tu carrito esta vacio.");
            return;
        }

        const total = sumarTotal(items);

        // Utilizamos el metodo de pago en efectivo.
        const totalFinal = pagoEfectivo.calcularTotal(total);

        const confirmar = confirm(
            "Total de la compra: S/ " +
            totalFinal.toFixed(2) +
            "\n¿Deseas confirmar tu compra?"
        );

        if (confirmar) {

            alert("¡Gracias por comprar en TECH STORE!");

            items.forEach(item => {
                const producto = inventario.get(item.id);

                for (let i = 0; i < item.cantidad; i++) {
                    producto.aumentarStock();
                }
            });

            carrito.vaciar();

            actualizarCarrito();
        }
    });


/* =========================================
   12. EVENTOS DE TECLADO
========================================= */

document.addEventListener("keydown", (evento) => {

    if (evento.key.toLowerCase() === "c") {

        document.getElementById("carrito")
            .scrollIntoView({ behavior: "smooth" });
    }

    if (evento.key === "Escape") {
        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    }
});


/* =========================================
   13. EVENTOS DE FOCO
========================================= */

const botonComprar = document.getElementById("btnComprar");

botonComprar.addEventListener("focus", () => {
    botonComprar.style.outline = "3px solid #38bdf8";
});

botonComprar.addEventListener("blur", () => {
    botonComprar.style.outline = "none";
});


/* =========================================
   14. EVENTO DE DESPLAZAMIENTO
========================================= */

window.addEventListener("scroll", () => {

    const encabezado = document.querySelector(".header");

    if (window.scrollY > 50) {
        encabezado.style.boxShadow =
            "0 5px 15px rgba(0,0,0,0.25)";
    } else {
        encabezado.style.boxShadow =
            "0 3px 10px rgba(0,0,0,0.15)";
    }
});


/* =========================================
   15. EVENTO DE CARGA Y TEMPORIZADOR
========================================= */

window.addEventListener("load", () => {

    console.log("TECH STORE se ha cargado correctamente.");

    mostrarProductos();

    actualizarCarrito();

    // Temporizador de demostracion.
    setTimeout(() => {
        console.log("La tienda esta lista para comprar.");
    }, 2000);

});
