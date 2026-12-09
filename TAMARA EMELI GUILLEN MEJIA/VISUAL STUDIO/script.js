// 1. OBJETOS Y ARRAYS
const productos = [
    {
        nombre: "Pantalón Militar",
        precio: 90,
        categoria: "ropa",
        imagen: "pantalon-militar.jpg"
    },
    {
        nombre: "Botas Outdoor",
        precio: 150,
        categoria: "calzado",
        imagen: "Botas Outdoor.jpg"
    },
    {
        nombre: "Mochila Militar",
        precio: 80,
        categoria: "accesorios",
        imagen: "Mochila Militar.webp"
    },
    {
        nombre: "Chaqueta Táctica",
        precio: 180,
        categoria: "ropa",
        imagen: "Chaqueta Táctica.webp"
    },
    {
        nombre: "Gorra Militar",
        precio: 45,
        categoria: "accesorios",
        imagen: "Gorra Militar.webp"
    },
    {
        nombre: "Guantes Tácticos",
        precio: 65,
        categoria: "accesorios",
        imagen: "Guantes Tácticos.webp"
    },
    {
        nombre: "Cinturón Modular",
        precio: 55,
        categoria: "accesorios",
        imagen: "Cinturón Modular.jpg"
    },
    {
        nombre: "Chaleco de Carga",
        precio: 210,
        categoria: "ropa",
        imagen: "Chaleco de Carga.webp"
    },
    {
        nombre: "Riñonera Táctica",
        precio: 70,
        categoria: "accesorios",
        imagen: "Riñonera Táctica.webp"
    },
    {
        nombre: "Gafas de Protección",
        precio: 60,
        categoria: "accesorios",
        imagen: "Gafas de Protección.webp"
    }
];

let carrito = [];

// 2. FUNCIONES
function mostrarProductos(lista) {
    const contenedor = document.getElementById("listaProductos");
    contenedor.innerHTML = "";

    lista.forEach((producto) => {
        const indice = productos.indexOf(producto);

        contenedor.innerHTML += `
            <div class="producto">
                <img src="${producto.imagen}" alt="${producto.nombre}">
                <h3>${producto.nombre}</h3>
                <p>Precio: S/ ${producto.precio}</p>
                <button onclick="agregar(${indice})">
                    Comprar
                </button>
            </div>
        `;
    });
}

// 3. FUNCIÓN CON ARGUMENTOS
function agregar(indice) {
    carrito.push(productos[indice]);
    mostrarCarrito();
}

// 4. FUNCIÓN RECURSIVA
function calcularTotal(indice = 0) {
    if (indice >= carrito.length) {
        return 0;
    }

    return carrito[indice].precio +
           calcularTotal(indice + 1);
}

// 5. FUNCIONES DE ORDEN SUPERIOR
const productosRopa = productos.filter(
    producto => producto.categoria === "ropa"
);

const nombres = productos.map(
    producto => producto.nombre
);

// 6. CLASES Y ENCAPSULAMIENTO
class Producto {
    #precio;

    constructor(nombre, precio) {
        this.nombre = nombre;
        this.#precio = precio;
    }

    obtenerPrecio() {
        return this.#precio;
    }

    descripcion() {
        return "Producto de la tienda";
    }
}

// 7. HERENCIA Y POLIMORFISMO
class Ropa extends Producto {
    descripcion() {
        return "Prenda de vestir militar";
    }
}

class Accesorio extends Producto {
    descripcion() {
        return "Accesorio de estilo militar";
    }
}

// Ejemplo de objetos
const pantalon = new Ropa("Pantalón", 90);
const mochila = new Accesorio("Mochila", 80);

// 8. MAP
const categorias = new Map();
categorias.set("ropa", "Ropa militar");
categorias.set("calzado", "Botas");
categorias.set("accesorios", "Accesorios");

// 9. ACTUALIZAR EL CARRITO
function mostrarCarrito() {
    const lista = document.getElementById("listaCarrito");

    if (carrito.length === 0) {
        lista.innerHTML = '<p>Tu carrito está vacío.</p>';
    } else {
        lista.innerHTML = carrito.map((producto, indice) => `
            <p>
                <strong>${producto.nombre}</strong>
                <span>S/ ${producto.precio.toFixed(2)}</span>
                <button type="button" class="remove-item" data-index="${indice}" aria-label="Eliminar ${producto.nombre}">Eliminar</button>
            </p>
        `).join("");
    }

    document.getElementById("total").textContent = calcularTotal().toFixed(2);
    document.getElementById("cantidadCarrito").textContent = carrito.length;
}

// 10. BUSCADOR Y EVENTOS
function aplicarFiltros() {
    const texto = document.getElementById("buscador").value.toLowerCase().trim();
    const categoria = document.getElementById("filtroCategoria").value;

    const resultado = productos.filter(producto => {
        const coincideNombre = producto.nombre.toLowerCase().includes(texto);
        const coincideCategoria = categoria === "todos" || producto.categoria === categoria;
        return coincideNombre && coincideCategoria;
    });

    mostrarProductos(resultado);
}

document.getElementById("buscador").addEventListener("input", aplicarFiltros);
document.getElementById("filtroCategoria").addEventListener("change", aplicarFiltros);

document.getElementById("listaCarrito").addEventListener("click", (event) => {
    const boton = event.target.closest(".remove-item");
    if (!boton) return;

    carrito.splice(Number(boton.dataset.index), 1);
    mostrarCarrito();
});

document.getElementById("finalizarCompra").addEventListener("click", () => {
    if (carrito.length === 0) {
        alert("Tu carrito está vacío.");
        return;
    }

    alert("¡Gracias por tu compra! Esta es una tienda demostrativa.");
    carrito = [];
    mostrarCarrito();
});

// Evento de teclado
document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
        document.getElementById("buscador").value = "";
        document.getElementById("filtroCategoria").value = "todos";
        aplicarFiltros();
    }
});

// Evento de foco
document.getElementById("buscador").addEventListener("focus", () => {
    console.log("Buscador seleccionado");
});

// Evento de desplazamiento
window.addEventListener("scroll", () => {
    console.log("Desplazamiento de página");
});

// Evento de formulario
document.getElementById("formulario").addEventListener("submit", (e) => {
    e.preventDefault();
    alert("Mensaje enviado correctamente");
    e.target.reset();
});

// 11. TEMPORIZADOR
setTimeout(() => {
    console.log("Bienvenido a Tactical Store");
}, 2000);

// 12. CARGA DE LA PÁGINA
window.addEventListener("load", () => {
    mostrarProductos(productos);
    mostrarCarrito();
    console.log("Página cargada correctamente");
});

// Reproducción de la música
const controlMusica = document.getElementById("controlMusica");
const musicaFondo = document.getElementById("musicaFondo");

if (controlMusica && musicaFondo) {
    const actualizarEstadoMusica = () => {
        if (musicaFondo.paused) {
            controlMusica.classList.remove("active");
            controlMusica.innerHTML = "🔇 <span>Música</span>";
            controlMusica.setAttribute("aria-label", "Reproducir música");
        } else {
            controlMusica.classList.add("active");
            controlMusica.innerHTML = "🔊 <span>Música</span>";
            controlMusica.setAttribute("aria-label", "Pausar música");
        }
    };

    const reproducirMusica = async () => {
        try {
            await musicaFondo.play();
            actualizarEstadoMusica();
        } catch (error) {
            console.error("Error al reproducir la música:", error);
        }
    };

    controlMusica.addEventListener("click", async () => {
        if (musicaFondo.paused) {
            await reproducirMusica();
        } else {
            musicaFondo.pause();
            actualizarEstadoMusica();
        }
    });

    const iniciarConPrimeraInteraccion = () => {
        if (musicaFondo.paused) {
            reproducirMusica();
        }
        document.removeEventListener("pointerdown", iniciarConPrimeraInteraccion);
        document.removeEventListener("keydown", iniciarConPrimeraInteraccion);
    };

    window.addEventListener("load", reproducirMusica);
    document.addEventListener("pointerdown", iniciarConPrimeraInteraccion);
    document.addEventListener("keydown", iniciarConPrimeraInteraccion);

    musicaFondo.addEventListener("play", actualizarEstadoMusica);
    musicaFondo.addEventListener("pause", actualizarEstadoMusica);
}
