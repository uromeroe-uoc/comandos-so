/*
 * Nota de autoría: la gestión de la dropzone (drag & drop) y la función limpiarDatos() y xmlAObjeto()
 * se han añadido con ayuda de Claude Sonnet 5.5 (Anthropic).
 */

"use strict";

let temporizador;

// ---------- Dropzone ----------
const dz = document.getElementById("dropzone");
const input = document.getElementById("input-archivo");
const textoDz = document.getElementById("texto-dropzone");
const infoDz = document.getElementById("info-dropzone");

const TEXTO_INICIAL =
    "Arrastra un archivo XML aquí o haz clic para seleccionarlo";

function formatearTamano(bytes) {
    return bytes < 1024 * 1024
        ? (bytes / 1024).toFixed(1) + " KB"
        : (bytes / (1024 * 1024)).toFixed(1) + " MB";
}

function actualizarDropzone() {
    const archivo = input.files[0];
    dz.classList.toggle("con-archivo", Boolean(archivo));
    textoDz.textContent = archivo ? archivo.name : TEXTO_INICIAL;
    infoDz.textContent = archivo
        ? formatearTamano(archivo.size) + " · haz clic para cambiar"
        : "";
}

input.addEventListener("change", actualizarDropzone);

["dragenter", "dragover"].forEach((ev) =>
    dz.addEventListener(ev, (e) => {
        e.preventDefault();
        dz.classList.add("dragover");
    }),
);

["dragleave", "drop"].forEach((ev) =>
    dz.addEventListener(ev, (e) => {
        e.preventDefault();
        dz.classList.remove("dragover");
    }),
);

dz.addEventListener("drop", (e) => {
    const archivo = e.dataTransfer.files[0];
    if (!archivo) return;
    if (!archivo.name.toLowerCase().endsWith(".xml")) {
        mostrarError("El archivo debe ser un .xml");
        return;
    }
    input.files = e.dataTransfer.files;
    input.dispatchEvent(new Event("change"));
});

// ---------- Alertas ----------
function mostrarAlerta(texto, tipo) {
    const alerta = document.getElementById("alertas");
    alerta.textContent = texto;
    alerta.className = tipo;

    clearTimeout(temporizador);
    temporizador = setTimeout(() => {
        alerta.textContent = "";
        alerta.className = "";
    }, 4000);
}

function mostrarError(texto) {
    mostrarAlerta(texto, "alerta-error");
}

function mostrarMensaje(texto) {
    mostrarAlerta(texto, "alerta-mensaje");
}

// ---------- XML ----------
function parsearXML(texto) {
    const doc = new DOMParser().parseFromString(texto, "application/xml");
    const error = doc.querySelector("parsererror");
    if (error) {
        console.error(error.textContent);
        mostrarError("XML no válido");
        return null;
    }
    return doc;
}

function xmlAObjeto(nodo) {
    const obj = {};

    for (const attr of nodo.attributes) {
        obj[attr.name] = attr.value;
    }

    const hijos = [...nodo.children];
    if (hijos.length === 0) {
        const texto = nodo.textContent.trim();
        const tieneAttrs = Object.keys(obj).length > 0;

        if (texto === "") return tieneAttrs ? obj : "";
        return tieneAttrs ? { ...obj, texto } : texto;
    }

    for (const hijo of hijos) {
        const valor = xmlAObjeto(hijo);
        const clave = hijo.tagName;
        if (clave in obj) {
            if (!Array.isArray(obj[clave])) obj[clave] = [obj[clave]];
            obj[clave].push(valor);
        } else {
            obj[clave] = valor;
        }
    }
    return obj;
}

// ---------- Visualización ----------
function limpiarDatos() {
    const seccion = document.getElementById("datos-documento");
    seccion.classList.add("escondido");
    seccion.querySelectorAll("span").forEach((s) => (s.textContent = ""));
    document.getElementById("lista-saltos-dns").replaceChildren();
}

function visualizarContenido(contenido) {
    // Metadatos
    const fecha = new Date(contenido.generado.split(" ")[1]);
    document.querySelector("#generado").textContent =
        fecha.toLocaleDateString("es");
    document.querySelector("#autor").textContent = contenido.autor;

    // Datos del adaptador
    const { adaptador } = contenido;
    document.querySelector("#nombre-adaptador").textContent = adaptador.nombre;
    document.querySelector("#ipv4").textContent = adaptador.ip;
    document.querySelector("#mascara").textContent = adaptador.mascara;
    document.querySelector("#gateway").textContent = adaptador.puerta_enlace;
    document.querySelector("#dns").textContent = adaptador.dns_primario;

    document.querySelector("#ipv4-dns").textContent = adaptador.dns_primario;
    document.querySelector("#velocidad-dns").textContent =
        adaptador.velocidad_respuesta;
    document.querySelector("#total-saltos").textContent =
        adaptador.saltos.total;

    // Saltos del adaptador
    const olSaltos = document.getElementById("lista-saltos-dns");
    const saltos = adaptador.saltos.salto;

    saltos.forEach((s) => {
        const li = document.createElement("li");
        li.innerHTML = `<b>${s.numero}. </b>${s.ip || "---"}`;
        olSaltos.appendChild(li);
    });
}

async function procesarArchivo() {
    const inputArchivo = document.getElementById("input-archivo");
    let contenido = null;

    const archivo = inputArchivo.files[0];
    if (!archivo) return;

    limpiarDatos();

    try {
        contenido = parsearXML(await archivo.text());
        if (!contenido) return;
        contenido = xmlAObjeto(contenido.documentElement);
        visualizarContenido(contenido);
        document
            .getElementById("datos-documento")
            .classList.remove("escondido");
    } catch (err) {
        console.error("No se pudo leer el archivo:", err);
        mostrarError("No se pudo leer el archivo.");
    }
}
