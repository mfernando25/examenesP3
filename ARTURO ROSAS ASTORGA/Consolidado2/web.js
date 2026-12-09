// =====================================
// 1. VALORES, TIPOS Y OPERADORES
// =====================================
const nombreAcademia = "CodeRoot Academy"; // string
let descuentoBase = 10;                    // entero
let promoActiva = true;                    // booleano
let totalCursos = 5;                       // entero
let precioFinalEjemplo = promoActiva && totalCursos >= 3 ? 100 - descuentoBase : 100;


// =====================================
// 2. ESTRUCTURAS DE CONTROL
// =====================================
function evaluarNivel(horasPorSemana) {
    if (horasPorSemana < 4) {
        return "Ritmo suave";
    } else if (horasPorSemana <= 10) {
        return "Ritmo constante";
    } else {
        return "Ritmo intensivo";
    }
}


// =====================================
// 3. FUNCIONES (DECLARACIÓN, FLECHA, ARGUMENTOS, RECURSIVA Y CRECIENTE)
// =====================================

// Función con argumentos y valor por defecto
function calcularTotalHoras(horasSemana = 5, semanas = 6) {
    return horasSemana * semanas;
}

// Función de flecha
const formatearCurso = (titulo, horas) => `${titulo} (${horas} hrs)`;

// Función recursiva (cuenta regresiva simple)
function cuentaRegresiva(n) {
    if (n <= 0) {
        return "Listo";
    }
    return `${n}... ` + cuentaRegresiva(n - 1);
}

// Función creciente (genera una secuencia creciente de semanas)
function secuenciaCreciente(limite) {
    const secuencia = [];
    for (let i = 1; i <= limite; i++) {
        secuencia.push(i);
    }
    return secuencia;
}


// =====================================
// 4. OBJETOS, ARRAYS, PROTOTIPOS, ENCAPSULAMIENTO, CLASES, MAP Y POLIMORFISMO
// =====================================

// Array de objetos (catálogo de cursos)
const cursosCatalogo = [
    { id: 1, nombre: "Programación con Python y C++", horas: 36 },
    { id: 2, nombre: "Bases de Datos y SQL", horas: 30 },
    { id: 3, nombre: "Desarrollo Web", horas: 30 },
    { id: 4, nombre: "Linux y Redes", horas: 36 },
    { id: 5, nombre: "Git y GitHub", horas: 18 }
];

// Prototipo simple
function Instructor(nombre, especialidad) {
    this.nombre = nombre;
    this.especialidad = especialidad;
}

Instructor.prototype.presentarse = function () {
    return `${this.nombre} - Especialista en ${this.especialidad}`;
};

// Clase con encapsulamiento (campo privado #creditos) y método
class Curso {
    #creditos;

    constructor(titulo, creditos) {
        this.titulo = titulo;
        this.#creditos = creditos;
    }

    obtenerCreditos() {
        return this.#creditos;
    }

    describir() {
        return `Curso: ${this.titulo} | Créditos: ${this.#creditos}`;
    }
}

// Polimorfismo (subclases que sobrescriben describir())
class CursoPractica extends Curso {
    describir() {
        return `[Práctico] ${this.titulo} (${this.obtenerCreditos()} créditos)`;
    }
}

class CursoTeorico extends Curso {
    describir() {
        return `[Teórico-Práctico] ${this.titulo} (${this.obtenerCreditos()} créditos)`;
    }
}

// Uso de Map para relacionar curso con nivel sugerido
const nivelesCurso = new Map();
nivelesCurso.set("Programación con Python y C++", "Principiante");
nivelesCurso.set("Bases de Datos y SQL", "Principiante - Intermedio");
nivelesCurso.set("Desarrollo Web", "Principiante");
nivelesCurso.set("Linux y Redes", "Intermedio");
nivelesCurso.set("Git y GitHub", "Principiante");


// =====================================
// 5. EVENTOS Y MANIPULACIÓN DEL DOM
// =====================================

// Evento de carga (load)
window.addEventListener("load", () => {
    const aviso = document.querySelector(".aviso");
    if (aviso) {
        console.log(`${nombreAcademia} cargada. Ejemplo precio: $${precioFinalEjemplo}`);
        console.log("Secuencia creciente:", secuenciaCreciente(4));
        console.log("Cuenta regresiva:", cuentaRegresiva(3));
    }
});

// Evento de foco (focus) y pérdida de foco (blur) en inputs
const inputNombre = document.querySelector("#nombre");
const inputCorreo = document.querySelector("#correo");

[inputNombre, inputCorreo].forEach((campo) => {
    if (campo) {
        campo.addEventListener("focus", () => {
            campo.style.borderColor = "#00ff66";
        });

        campo.addEventListener("blur", () => {
            campo.style.borderColor = "";
        });
    }
});

// Evento de teclado (keydown) en el textarea de consulta
const textareaMensaje = document.querySelector("#mensaje");
if (textareaMensaje) {
    textareaMensaje.addEventListener("keydown", (evento) => {
        if (evento.key === "Escape") {
            textareaMensaje.value = "";
        }
    });
}

// Evento de desplazamiento (scroll)
window.addEventListener("scroll", () => {
    const indicadorScroll = document.querySelector("#estadoScroll");
    if (!indicadorScroll) return;

    const alturaTotal = document.documentElement.scrollHeight - window.innerHeight;
    const porcentaje = alturaTotal > 0 ? Math.round((window.scrollY / alturaTotal) * 100) : 0;
    indicadorScroll.textContent = `Desplazamiento en la página: ${porcentaje}%`;
});

// Temporizador (setTimeout) al hacer clic en el botón de consulta
const botonConsulta = document.querySelector("#btnConsulta");
if (botonConsulta) {
    botonConsulta.addEventListener("click", () => {
        const nombre = document.querySelector("#nombre").value.trim();
        const correo = document.querySelector("#correo").value.trim();
        const categoria = document.querySelector("#categoria").value;
        const resultado = document.querySelector("#resultado");

        if (nombre === "" || correo === "" || categoria === "") {
            resultado.textContent = "Completa el nombre, el correo y selecciona un curso.";
            return;
        }

        const nivel = nivelesCurso.get(categoria) || "General";
        const horasEstimadas = calcularTotalHoras(6, 5);
        const cursoObj = new CursoPractica(categoria, 4);

        resultado.textContent = "Preparando resumen de consulta...";

        setTimeout(() => {
            resultado.textContent =
                `Consulta lista para ${nombre} (${correo}). ` +
                `${cursoObj.describir()} | Nivel: ${nivel} | ` +
                `Estimado: ${horasEstimadas} hrs (${evaluarNivel(6)}).`;
        }, 500);
    });
}