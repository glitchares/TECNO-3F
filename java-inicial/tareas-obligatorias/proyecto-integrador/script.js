//boton menu
const btnMenu = document.getElementById("btnMenu");
const menu = document.getElementById("menu");

btnMenu.addEventListener("click", () => {
    const abierto = menu.classList.toggle("abierto");
    btnMenu.setAttribute("aria-expanded", abierto);

    if (abierto) {
        btnMenu.textContent = "x";
    } else { 
         btnMenu.textContent = "☰"
    }
});

const linksMenu = document.querySelectorAll("#menu a");

linksMenu.forEach((link) => {
    link.addEventListener("click", () =>  {
        menu.classList.remove("abierto");
        btnMenu.setAttribute("aria-expanded", false);
        btnMenu.textContent = "☰";
    });
});

//boton volver arriba
const btnArriba = document.getElementById("btnArriba");

window.addEventListener("scroll", () => {
    if (window.scrollY > 300) {                      
        btnArriba.hidden = false;
    } else {
        btnArriba.hidden = true;
    }
});

btnArriba.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
});

//api REST  wikipedia

const API_URL = "https://es.wikipedia.org/api/rest_v1/page/summary";

const mensajeBuscador = document.getElementById("mensajeBuscador");
const contenedor = document.getElementById("contenedor");

async function obtenerDatos(url) {
    mensajeBuscador.textContent = "Cargando..."
    try{
        const respuesta = await fetch(url);
        if(!respuesta.ok){
            throw new Error("No se encontraron resultados (código " + respuesta.status + ")");
        }

        const datos = await  respuesta.json();
        mensajeBuscador.textContent = ""
        return datos;
    } catch (error) {
        mensajeBuscador.textContent = "Ocurrió un error: " + error.message;
        return null;
    }
 
}

function mostrarDestinos(lista) {
    contenedor.innerHTML = "";

    lista.forEach((destino) => {
        const tarjeta = document.createElement("article");
        tarjeta.classList.add("tarjeta");

        const imagen = destino.thumbnail
        ? `<img src="${destino.thumbnail.source}" alt="Imagen de ${destino.title}">` : "";

        tarjeta.innerHTML = `
            ${imagen}
            <h3>${destino.title}</h3>
            <p>${destino.description || ""}</p>
            <p>${destino.extract}</p>
            <a href="${destino.content_urls.desktop.page}" target="_blank" rel="noopener noreferrer">Ver Más</a>`;

        contenedor.appendChild(tarjeta);
    });
}

const selector = document.getElementById("selector");
const btnBuscar = document.getElementById("btnBuscar");

async function buscarTitulo(texto) {
    const url = `https://es.wikipedia.org/w/api.php?action=opensearch&search=${encodeURIComponent(texto)}&limit=1&format=json&origin=*`;
    const resultado = await obtenerDatos(url);

    if (!resultado){
        return null;
    }


    const titulos = resultado[1];

    if (titulos.length === 0){
        mensajeBuscador.textContent = `No se encontraron resultados para "${texto}".`;
        return null;
    }

   return titulos[0];
}

async function buscarDestino(){
    contenedor.innerHTML = "";
    const texto =  selector.value.trim();

    if(texto === ""){
        mensajeBuscador.textContent = "Escribí un destino para buscar.";
        return;
    }

    const titulo = await buscarTitulo(texto);

    if (!titulo){
        return;
    }

    const destino = await  obtenerDatos(`${API_URL}/${encodeURIComponent(titulo)}`)
    
    if (!destino){
        return;
    }

    if (destino.type === "disambiguation") {
        mensajeBuscador.textContent = `"${texto}" Puede referirse a varios lugares. Probá con un destino más específico.`;
        return;
    }


    const descripcion = (destino.description || "").toLowerCase();
    const palabrasLugar = ["ciudad", "localidad", "provincia", "estado", "municipio", "capital", "villa", "pueblo", "región", "país"]
    const esLugar = palabrasLugar.some((palabra) => descripcion.includes(palabra));

    if (!esLugar) {
        mensajeBuscador.textContent = `"${texto}" no parece ser una ciudad. Probá con el nombre de una ciudad o localidad.`; 
        return;
    }

    mostrarDestinos([destino]);
}

btnBuscar.addEventListener("click", buscarDestino);

selector.addEventListener("keydown", (evento) => {
    if(evento.key === "Enter"){
        buscarDestino()
    }
});

//+sugerencias
const btnSugerencias = document.getElementById("btnSugerencias");

const DESTINOS_SUGERIDOS =  [
    "Ushuaia",
    "Cataratas del Iguazú",
    "Glaciar Perito Moreno",
    "Quebrada de Humahuaca",
    "Machu Picchu",
    "Rio de Janeiro",
    "Bariloche",
    "Mar del Plata",
    "Shangai",
    "Dubai",
    "Estambul"
];

async function cargarSugerencias(){
    contenedor.innerHTML = "";

    const elegidos  = [...DESTINOS_SUGERIDOS]
        .sort(() => Math.random() -0.5)
        .slice(0, 4);
    
    const resultados = await Promise.all(
        elegidos.map((titulo) => obtenerDatos(`${API_URL}/${encodeURIComponent(titulo)}`))
    );

    const destinos = resultados.filter((destino) => destino !== null);

    if (destinos.length > 0) {
        mostrarDestinos(destinos);
    }
}

btnSugerencias.addEventListener("click", cargarSugerencias);

//form
const formAgenda = document.getElementById("formulario-agenda");
const mensajeFormulario = document.getElementById("mensajeFormulario");

function mostrarError (campo, mensaje) {
    document.getElementById(`error-${campo}`).textContent = mensaje;
}

function limpiarErrores(){
    const errores = document.querySelectorAll(".error");
    errores.forEach((error) => {
        error.textContent = "";
    }); 
}

function esEmailValido(email){
    const arroba = email.indexOf("@");
    const ultimoPunto = email.lastIndexOf(".")
     return (
        arroba > 0 &&
        arroba === email.lastIndexOf("@") &&
        ultimoPunto > arroba + 1 &&
        ultimoPunto < email.length - 1 &&
        !email.includes(" ") 
    );
}

formAgenda.addEventListener("submit", (evento) => {
    evento.preventDefault();
    limpiarErrores(); 
    mensajeFormulario.textContent = "";

    let valido = true;

    const nombre = document.getElementById("nombre").value.trim();
    const email = document.getElementById("email").value.trim();
    const telefono = document.getElementById("telefono").value.trim();
    const fechaIda = document.getElementById("fecha_ida").value;
    const fechaVuelta = document.getElementById("fecha_vuelta").value;
    const personas = document.getElementById("personas").value;
    const clase = document.getElementById("clase").value;
    const mascotas = document.querySelector('input[name = "mascotas"]:checked'); 
    
    const digitos = telefono.replace(/\D/g,"");

    

    if (nombre === "") {
        mostrarError("nombre", "El nombre es obligatorio.");
        valido = false;
    } else if (nombre.length < 3){
        mostrarError("nombre", "Escribí al menos 3 letras.");
        valido = false;
    }

    if(email === ""){
        mostrarError("email", "El correo es obligatorio.");
        valido = false;
    }else if (!esEmailValido(email)){
        mostrarError("email", "El formato no es válido (ej: nombre@dominio.com).")
        valido = false;
    }

    if (telefono === "") {
        mostrarError("telefono", "El telefono es obligatorio.");
        valido = false;
    }else if (digitos.length < 8 || digitos.length > 13){
        mostrarError("telefono", "Ingresá entre 8 y 13 números.")
        valido = false;
    }

    const hoy  = new Date();
    hoy.setHours(0, 0, 0, 0);

    if (fechaIda === "") {
        mostrarError("fecha_ida", "Elegí la fecha de ida.");
        valido  = false;
    } else if (new Date(fechaIda + "T00:00:00") < hoy) {
        mostrarError("fecha_ida", "La fecha de ida no puede ser anterior a hoy.") 
        valido = false;
    }

    if (fechaVuelta === "") {
        mostrarError("fecha_vuelta", "Elegí la fecha de vuelta.")
        valido = false;
    } else if (fechaIda !== "" && new Date (fechaVuelta + "T00:00:00") <= new Date (fechaIda + "T00:00:00")){
        mostrarError("fecha_vuelta", "La vuelta tiene que ser posterior a la fecha de ida.")
        valido = false;
    }

    if (personas === "") {
        mostrarError("personas", "Indicá cuántas personas viajan.");
        valido = false;
    }

    if (clase === "") {
        mostrarError("clase", "Elegí el tipo de cabina.");
        valido = false;
    }

    if (mascotas === null) {
        mostrarError("mascotas", "Indicá si llevás mascotas.");
        valido = false;
    }

    if (valido){
        mensajeFormulario.textContent = "Los datos fueron procesados, tu paquete de viaje está listo!"
        formAgenda.reset()
    }
});



