"use strict";

const cabecera = document.querySelector(".cabecera");

function ajustarCabecera() {
    cabecera.classList.toggle("cabecera-compacta", window.scrollY > 64);
}

window.addEventListener("scroll", ajustarCabecera, { passive: true });
window.addEventListener("pageshow", ajustarCabecera);
ajustarCabecera();
