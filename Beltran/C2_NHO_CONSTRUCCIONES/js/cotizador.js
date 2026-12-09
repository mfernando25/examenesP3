"use strict";

const formatoSoles = new Intl.NumberFormat("es-PE", {
    style: "currency",
    currency: "PEN"
});

class CarritoCotizacion {
    #subtotales = new Map();

    agregarOActualizar(servicio, area) {
        const actualizado = this.#subtotales.has(servicio.id);
        // El subtotal se calcula en céntimos a partir de centésimas de m².
        const subtotal = Math.round(area * 100) * servicio.tarifa;
        this.#subtotales.set(servicio.id, subtotal);
        return { actualizado, subtotal };
    }

    quitar(id) {
        this.#subtotales.delete(id);
    }

    get cantidad() {
        return this.#subtotales.size;
    }

    get total() {
        let total = 0;

        for (const subtotal of this.#subtotales.values()) {
            total += subtotal;
        }

        return total;
    }
}

function mostrarSoles(centimos) {
    return formatoSoles.format(centimos / 100);
}

function iniciarCotizador() {
    const cotizador = document.querySelector("#cotizador-interactivo");
    const formulario = document.querySelector("#agregar-servicio");
    const selector = formulario.elements.servicio;
    const campoArea = formulario.elements.area;
    const lista = document.querySelector("#carrito-servicios");
    const mensajeVacio = document.querySelector("#carrito-vacio");
    const total = document.querySelector("#carrito-total");
    const estado = document.querySelector("#carrito-estado");
    const plantilla = document.querySelector("#fila-servicio");
    const carrito = new CarritoCotizacion();

    const catalogo = Array.from(document.querySelectorAll("tr[data-tarifa]"), (fila) => ({
        id: fila.dataset.servicio,
        nombre: fila.querySelector("th").textContent.trim(),
        tarifa: Number(fila.dataset.tarifa)
    }));
    const servicios = new Map(catalogo.map((servicio) => [servicio.id, servicio]));

    for (const servicio of catalogo) {
        const tarifa = mostrarSoles(servicio.tarifa * 100);
        selector.add(new Option(`${servicio.nombre} (${tarifa}/m²)`, servicio.id));
    }

    function actualizarResumen(mensaje) {
        const importe = mostrarSoles(carrito.total);
        mensajeVacio.hidden = carrito.cantidad > 0;
        total.textContent = importe;
        estado.textContent = mensaje ? `${mensaje} Total estimado ${importe}.` : "";
    }

    function guardarServicio(id, area) {
        const servicio = servicios.get(id);

        if (!servicio || !Number.isFinite(area)) {
            return;
        }

        const { actualizado, subtotal } = carrito.agregarOActualizar(servicio, area);
        let fila = lista.querySelector(`[data-servicio="${id}"]`);

        if (!fila) {
            fila = plantilla.content.firstElementChild.cloneNode(true);
            fila.dataset.servicio = id;
            fila.querySelector(".cotizador-nombre").textContent = servicio.nombre;
            fila.querySelector(".cotizador-precio").textContent = `${mostrarSoles(servicio.tarifa * 100)} por m²`;
            fila.querySelector("label").htmlFor = `area-${id}`;
            fila.querySelector("input").id = `area-${id}`;
            fila.querySelector("input").setAttribute("aria-label", `Área en m² para ${servicio.nombre}`);
            fila.querySelector(".cotizador-secundario").setAttribute("aria-label", `Actualizar ${servicio.nombre}`);
            fila.querySelector(".cotizador-quitar").setAttribute("aria-label", `Quitar ${servicio.nombre}`);
            lista.append(fila);
        }

        fila.querySelector("input").value = area;
        fila.querySelector(".cotizador-subtotal").textContent = mostrarSoles(subtotal);
        const accion = actualizado ? "Área actualizada para" : "Servicio agregado";
        actualizarResumen(`${accion}: ${servicio.nombre}.`);
    }

    formulario.addEventListener("submit", (evento) => {
        evento.preventDefault();
        guardarServicio(selector.value, campoArea.valueAsNumber);
        formulario.reset();
        selector.focus();
    });

    lista.addEventListener("submit", (evento) => {
        evento.preventDefault();
        const editor = evento.target;
        const fila = editor.closest(".cotizador-item");
        guardarServicio(fila.dataset.servicio, editor.elements.area.valueAsNumber);
    });

    lista.addEventListener("click", (evento) => {
        const boton = evento.target.closest(".cotizador-quitar");

        if (!boton) {
            return;
        }

        const fila = boton.closest(".cotizador-item");
        const otraFila = fila.nextElementSibling || fila.previousElementSibling;
        const id = fila.dataset.servicio;
        carrito.quitar(id);
        fila.remove();
        actualizarResumen(`Servicio retirado: ${servicios.get(id).nombre}.`);
        (otraFila?.querySelector(".cotizador-quitar") || selector).focus();
    });

    actualizarResumen();
    cotizador.hidden = false;
}

iniciarCotizador();
