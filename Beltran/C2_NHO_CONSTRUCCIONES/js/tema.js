"use strict";

(() => {
    const raiz = document.documentElement;
    const claveTema = "nho-tema";

    function leerTema() {
        try {
            return localStorage.getItem(claveTema);
        } catch {
            return null;
        }
    }

    raiz.dataset.tema = leerTema() === "oscuro" ? "oscuro" : "claro";

    document.addEventListener("DOMContentLoaded", () => {
        const boton = document.querySelector(".tema-boton");
        const colorNavegador = document.querySelector('meta[name="theme-color"]');

        function aplicarTema(tema) {
            const oscuro = tema === "oscuro";
            const accion = oscuro ? "Cambiar a modo claro" : "Cambiar a modo oscuro";
            raiz.dataset.tema = tema;
            boton.setAttribute("aria-label", accion);
            boton.title = accion;
            colorNavegador.content = oscuro ? "#101c24" : "#142b3a";
        }

        boton.addEventListener("click", () => {
            const tema = raiz.dataset.tema === "oscuro" ? "claro" : "oscuro";
            aplicarTema(tema);

            try {
                localStorage.setItem(claveTema, tema);
            } catch {
                // El control sigue funcionando si el navegador bloquea el almacenamiento.
            }
        });

        window.addEventListener("storage", (evento) => {
            if (evento.key === claveTema) {
                aplicarTema(evento.newValue === "oscuro" ? "oscuro" : "claro");
            }
        });

        window.addEventListener("pageshow", (evento) => {
            const tema = evento.persisted && leerTema();

            if (tema) {
                aplicarTema(tema === "oscuro" ? "oscuro" : "claro");
            }
        });

        aplicarTema(raiz.dataset.tema);
        boton.hidden = false;
    }, { once: true });
})();
