// =====================================
// 1. VALORES, TIPOS Y OPERADORES
// =====================================

const ALTITUD_CUSCO = 3399;          // number
const NOMBRE_SITIO = "Cusco Andino"; // string
let sitioActivo = true;              // boolean
let patrocinador = null;             // null
let ultimoMensaje;                   // undefined

console.log(typeof ALTITUD_CUSCO, typeof NOMBRE_SITIO, typeof sitioActivo);
console.log(typeof patrocinador, typeof ultimoMensaje);
console.log("Sacsayhuamán está", 3701 - ALTITUD_CUSCO, "m más arriba que el centro de Cusco");
console.log("¿5036 es mayor que 4000?", 5036 > 4000 && sitioActivo);


// =====================================
// 2. FUNCIONES
// =====================================

// Funciones crecientes: cada una usa la anterior
function separarMiles(n) {
    const texto = String(n);
    if (texto.length > 3) {
        return texto.slice(0, texto.length - 3) + "," + texto.slice(-3);
    }
    return texto;
}

function formatearAltitud(n) {
    return separarMiles(n) + " m s. n. m.";
}

const fichaAltitud = (nombre, n) => nombre + ": " + formatearAltitud(n);

// Argumentos: parámetros rest y valor por defecto
function promedio(...numeros) {
    const suma = numeros.reduce((acumulador, n) => acumulador + n, 0);
    return suma / numeros.length;
}

function saludoSegunHora(hora, nombre = "viajero") {
    if (hora < 12) {
        return "Buenos días, " + nombre + ".";
    } else if (hora < 19) {
        return "Buenas tardes, " + nombre + ".";
    } else {
        return "Buenas noches, " + nombre + ".";
    }
}

// Función recursiva: suma los días de una lista de destinos
const sumarDias = (lista, i = 0) => {
    if (i >= lista.length) {
        return 0;
    }
    return lista[i].dias + sumarDias(lista, i + 1);
};


// =====================================
// 3. CLASES, ENCAPSULAMIENTO Y POLIMORFISMO
// =====================================

class Destino {
    #altitud;
    #interesados = 0;

    constructor(datos) {
        this.id = datos.id;
        this.nombre = datos.nombre;
        this.zona = datos.zona;
        this.dias = datos.dias;
        this.foto = datos.foto;
        this.descripcion = datos.descripcion;
        this.ubicacion = datos.ubicacion;
        this.#altitud = datos.altitud;
    }

    verAltitud() {
        return this.#altitud;
    }

    sumarInteres() {
        this.#interesados++;
        return this.#interesados;
    }

    nivelAltura() {
        if (this.#altitud >= 4000) {
            return "muy alta";
        } else if (this.#altitud >= 3000) {
            return "alta";
        } else {
            return "moderada";
        }
    }

    recomendacion() {
        return "Lleva agua, protector solar y calzado cómodo.";
    }
}

// Polimorfismo: cada clase hija responde distinto al mismo método
class SitioArqueologico extends Destino {
    recomendacion() {
        return "Lleva tu documento de identidad y recorre con guía autorizado.";
    }
}

class ParajeNatural extends Destino {
    recomendacion() {
        return "Sal de madrugada y lleva abrigo, agua y una bolsa para tu basura.";
    }
}

class ValleCultural extends Destino {
    recomendacion() {
        return "Dedica un día completo y combina dos o tres pueblos.";
    }
}


// =====================================
// 4. PROTOTIPOS
// =====================================

function Viajero(nombre, origen) {
    this.nombre = nombre;
    this.origen = origen;
}

Viajero.prototype.tipo = function () {
    if (this.origen === "Perú") {
        return "turista nacional";
    }
    return "turista extranjero";
};


// =====================================
// 5. OBJETOS Y ARRAYS
// =====================================

const DESTINOS = [
    new SitioArqueologico({
        id: "machu", nombre: "Machu Picchu", zona: "Valle del Urubamba",
        altitud: 2430, dias: 2, foto: "machu-picchu.jpg",
        descripcion: "Ciudadela inca sobre una cresta entre montañas cubiertas de selva.",
        ubicacion: "Provincia de Urubamba, sobre el río Vilcanota."
    }),
    new ValleCultural({
        id: "valle", nombre: "Valle Sagrado", zona: "Valle del Urubamba",
        altitud: 2800, dias: 1, foto: "valle-sagrado.jpg",
        descripcion: "Pueblos, terrazas de cultivo y sitios incas como Pisac, Moray y Ollantaytambo.",
        ubicacion: "Entre Pisac y Ollantaytambo, a lo largo del río Urubamba."
    }),
    new SitioArqueologico({
        id: "sacsa", nombre: "Sacsayhuamán", zona: "Ciudad del Cusco",
        altitud: 3701, dias: 1, foto: "sacsayhuaman.jpg",
        descripcion: "Complejo de enormes muros de piedra que domina la ciudad.",
        ubicacion: "En la parte alta de Cusco, a unos 2 km de la Plaza de Armas."
    }),
    new ParajeNatural({
        id: "montana", nombre: "Montaña de Colores", zona: "Alta montaña",
        altitud: 5036, dias: 1, foto: "montana-colores.jpg",
        descripcion: "Vinicunca, una montaña con franjas rojas, ocres y turquesas.",
        ubicacion: "Región Cusco, provincia de Quispicanchi."
    }),
    new ParajeNatural({
        id: "humantay", nombre: "Laguna Humantay", zona: "Alta montaña",
        altitud: 4200, dias: 1, foto: "laguna-humantay.jpg",
        descripcion: "Laguna turquesa al pie del nevado Humantay, en la zona del Salkantay.",
        ubicacion: "Cerca de Mollepata, en la ruta hacia el Salkantay."
    })
];

const altitudes = DESTINOS.map(d => d.verAltitud());
console.log("Altitud promedio:", Math.round(promedio(...altitudes)), "m");

for (let i = 0; i < DESTINOS.length; i++) {
    console.log(fichaAltitud(DESTINOS[i].nombre, DESTINOS[i].verAltitud()), "|", DESTINOS[i].recomendacion());
}


// =====================================
// 6. MAPA
// =====================================

const itinerario = new Map();   // clave: id del destino, valor: el destino


// =====================================
// 7. FUNCIONES DE APOYO (switch, while, do...while)
// =====================================

function temporada(mes) {
    switch (mes) {
        case 4:
        case 5:
        case 6:
        case 7:
        case 8:
            return "temporada seca, con cielos despejados y noches frías";
        case 11:
        case 0:
        case 1:
        case 2:
            return "temporada de lluvias, lleva poncho y calzado impermeable";
        default:
            return "época de transición, el clima cambia de un día a otro";
    }
}

function limpiarEspacios(texto) {
    let limpio = texto.trim();
    while (limpio.includes("  ")) {
        limpio = limpio.replace("  ", " ");
    }
    return limpio;
}


// =====================================
// 8. DOM: TARJETAS DE DESTINOS Y EVENTOS DE PROPAGACIÓN
// =====================================

const contenedor = document.querySelector("#listaDestinos");

function aviso(mensaje) {
    const parrafo = document.querySelector("#aviso");
    parrafo.textContent = mensaje;
    setTimeout(() => {                       // temporizador
        parrafo.textContent = "";
    }, 2500);
}

function registrar(texto) {
    const lista = document.querySelector("#bitacora");
    const item = document.createElement("li");
    item.textContent = texto;
    lista.appendChild(item);
    while (lista.children.length > 6) {
        lista.removeChild(lista.firstChild);
    }
}

function mostrarItinerario() {
    const lista = document.querySelector("#listaItinerario");
    lista.innerHTML = "";

    const destinos = [];
    itinerario.forEach((d, id) => {
        destinos.push(d);

        const item = document.createElement("li");
        item.textContent = d.nombre + " (" + d.dias + " día/s) ";

        const quitar = document.createElement("button");
        quitar.textContent = "Quitar";
        quitar.addEventListener("click", () => {
            itinerario.delete(id);
            mostrarItinerario();
        });

        item.appendChild(quitar);
        lista.appendChild(item);
    });

    const total = sumarDias(destinos);
    if (itinerario.size === 0) {
        document.querySelector("#totalDias").textContent = "Aún no agregaste destinos.";
        return;
    }

    let dia = 1;
    let texto = "";
    do {
        texto += "Día " + dia + " ";
        dia++;
    } while (dia <= total);

    document.querySelector("#totalDias").textContent =
        "Necesitas " + total + " día/s en total: " + texto;
}

function mostrarDestinos() {
    for (let i = 0; i < DESTINOS.length; i++) {
        const d = DESTINOS[i];

        const tarjeta = document.createElement("article");
        tarjeta.innerHTML = `
            <img src="imagenes/${d.foto}" alt="${d.nombre}" class="imagen">
            <h3>${d.nombre}</h3>
            <p>${d.descripcion}</p>
            <p><strong>Ubicación:</strong> ${d.ubicacion}</p>
            <p><strong>Altitud:</strong> ${formatearAltitud(d.verAltitud())} (altura ${d.nivelAltura()})</p>
            <p><strong>Recomendación:</strong> ${d.recomendacion()}</p>
            <button type="button" class="agregar">Agregar al itinerario</button>
            <button type="button" class="interes">Me interesa (0)</button>
        `;
        contenedor.appendChild(tarjeta);

        const botonAgregar = tarjeta.querySelector(".agregar");
        const botonInteres = tarjeta.querySelector(".interes");

        botonAgregar.addEventListener("click", () => {
            registrar("Target: botón de " + d.nombre);
            if (itinerario.has(d.id)) {
                aviso(d.nombre + " ya está en tu itinerario.");
            } else {
                itinerario.set(d.id, d);
                mostrarItinerario();
                aviso(d.nombre + " agregado.");
            }
        });

        botonInteres.addEventListener("click", () => {
            botonInteres.textContent = "Me interesa (" + d.sumarInteres() + ")";
        });

        // Burbujeo: el clic sube del botón a la tarjeta
        tarjeta.addEventListener("click", () => {
            registrar("Burbujeo: tarjeta de " + d.nombre);
        });
    }
}

// Captura: el contenedor recibe el clic antes que el botón (tercer argumento true)
contenedor.addEventListener("click", () => {
    registrar("Captura: contenedor de destinos");
}, true);

// Burbujeo: el contenedor recibe el clic al final
contenedor.addEventListener("click", () => {
    registrar("Burbujeo: contenedor de destinos");
});


// =====================================
// 9. EVENTOS: TECLADO, FOCO, SCROLL, CARGA Y TEMPORIZADORES
// =====================================

// Teclado
document.querySelector("#mensaje").addEventListener("keyup", () => {
    const largo = document.querySelector("#mensaje").value.length;
    document.querySelector("#contador").textContent = largo + " / 300";
});

// Foco
const campos = ["#nombre", "#correo", "#mensaje"];
for (let i = 0; i < campos.length; i++) {
    const campo = document.querySelector(campos[i]);
    campo.addEventListener("focus", () => {
        campo.className = "enfocado";
    });
    campo.addEventListener("blur", () => {
        campo.className = "";
    });
}

// Scroll
window.addEventListener("scroll", () => {
    const boton = document.querySelector("#btnSubir");
    if (window.scrollY > 400) {
        boton.style.display = "block";
    } else {
        boton.style.display = "none";
    }
});

document.querySelector("#btnSubir").addEventListener("click", () => {
    window.scrollTo(0, 0);
});

// Formulario: vista previa, no envía datos
document.querySelector("#btnConsulta").addEventListener("click", () => {
    const nombre = limpiarEspacios(document.querySelector("#nombre").value);
    const correo = document.querySelector("#correo").value.trim();
    const destino = document.querySelector("#categoria").value;
    const resultado = document.querySelector("#resultado");

    if (nombre === "" || !correo.includes("@") || !correo.includes(".") || destino === "") {
        resultado.className = "error";
        resultado.textContent = "Completa tu nombre, un correo válido y el destino de interés.";
    } else {
        let origen = "Extranjero";
        if (document.querySelector("#peru").checked) {
            origen = "Perú";
        }
        const viajero = new Viajero(nombre, origen);

        const selectMes = document.querySelector("#mes");
        const nombreMes = selectMes.options[selectMes.selectedIndex].text;

        resultado.className = "ok";
        resultado.textContent = viajero.nombre + " (" + viajero.tipo() + "): consulta sobre " +
            destino + " en " + nombreMes + ", " + temporada(Number(selectMes.value)) +
            ". Es una vista previa, no se envió nada.";
    }
});

// Carga de la página y temporizador (reloj)
window.addEventListener("load", () => {
    mostrarDestinos();
    document.querySelector("#saludo").textContent =
        saludoSegunHora(new Date().getHours()) + " Bienvenido al Cusco.";
    document.querySelector("#mes").value = new Date().getMonth();

    const actualizarReloj = () => {
        document.querySelector("#reloj").textContent = new Date().toLocaleTimeString();
    };
    actualizarReloj();
    setInterval(actualizarReloj, 1000);
});
