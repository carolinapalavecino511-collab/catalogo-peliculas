/// / CATÁLOGO DE PELÍCULAS Y SERIES
// JavaScript
// Autor: Estudiante

// URL DE LA API
// Dirección donde se encuentra json-server
const API_URL = "http://localhost:3000/catalogo";

// VARIABLES GLOBALES
// Aquí se guardarán todas las películas obtenidas de la API
let peliculas = [];

// Guarda el id cuando se está editando
let idEditar = "";

// ELEMENTOS DEL HTML
// Formulario
const formulario = document.getElementById("formulario");

// Botón principal
const btnGuardar = document.getElementById("btnGuardar");

// Contenedor donde aparecerán las tarjetas
const cards = document.getElementById("cards");

// Buscador
const buscarInput = document.getElementById("buscar");

// Filtros
const filtroGenero = document.getElementById("filtroGenero");
const filtroTipo = document.getElementById("filtroTipo");
const filtroPlataforma = document.getElementById("filtroPlataforma");

// INPUTS DEL FORMULARIO
const titulo = document.getElementById("titulo");
const tipo = document.getElementById("tipo");
const genero = document.getElementById("genero");
const plataforma = document.getElementById("plataforma");
const puntuacion = document.getElementById("puntuacion");
const lista = document.getElementById("lista");
const comentario = document.getElementById("comentario");

// CUANDO CARGA LA PÁGINA
// Mostrar todos los registros
mostrarPeliculas();

// EVENTO DEL FORMULARIO
// Cuando el usuario presiona el botón
formulario.addEventListener("submit", function (e) {
    // Evita que la página se recargue
    e.preventDefault();

    // Si estamos agregarndo
    if (idEditar === "") {
        agregarPelicula();
    }
    // Si estamos editando
    else {
        editarPelicula();
    }
});

// EVENTOS DEL BUSCADOR
buscarInput.addEventListener("keyup", actualizarVista);

// EVENTOS DE LOS FILTROS
filtroGenero.addEventListener("change", actualizarVista);
filtroTipo.addEventListener("change", actualizarVista);
filtroPlataforma.addEventListener("change", actualizarVista);

// OBTENER LOS DATOS DEL FORMULARIO
function obtenerDatosFormulario() {
    let pelicula = {
        titulo: titulo.value.trim(),
        tipo: tipo.value,
        genero: genero.value,
        plataforma: plataforma.value,
        puntuacion: parseInt(puntuacion.value, 10),
        lista: lista.value.trim() || "General",
        comentario: comentario.value.trim()
    };
    return pelicula;
}

// VALIDAR FORMULARIO
function validarFormulario() {
    if (titulo.value.trim() === "") {
        alert("Ingrese un título.");
        titulo.focus();
        return false;
    }
    if (tipo.value === "") {
        alert("Seleccione un tipo.");
        tipo.focus();
        return false;
    }
    if (genero.value === "") {
        alert("Seleccione un género.");
        genero.focus();
        return false;
    }
    if (plataforma.value === "") {
        alert("Seleccione una plataforma.");
        plataforma.focus();
        return false;
    }
    if (puntuacion.value === "") {
        alert("Ingrese una puntuación.");
        puntuacion.focus();
        return false;
    }
    if (puntuacion.value < 1 || puntuacion.value > 10) {
        alert("La puntuación debe estar entre 1 y 10.");
        puntuacion.focus();
        return false;
    }
    return true;
}

// Esta función consulta la API
function mostrarPeliculas() {
    axios.get(API_URL)
        .then(function (respuesta) {
            // Guardamos todas las películas
            peliculas = respuesta.data;
            // Actualizamos las tarjetas
            actualizarVista();
        })
        .catch(function (error) {
            console.error(error);
            alert("Ocurrió un error al cargar el catálogo.");
        });
}

// Esta función combina Buscar, Filtrar y Mostrar tarjetas
function actualizarVista() {
    // Vaciar el contenedor
    cards.innerHTML = "";

    // Obtener texto del buscador
    let texto = buscarInput.value.toLowerCase();

    // Obtener filtros
    let generoSeleccionado = filtroGenero.value;
    let tipoSeleccionado = filtroTipo.value;
    let plataformaSeleccionada = filtroPlataforma.value;

    // Recorrer todas las películas
    peliculas.forEach(function (pelicula) {
        // Validación de respaldo por si algún título viene vacío de la base de datos
        let tituloPeli = pelicula.titulo ? pelicula.titulo.toLowerCase() : "";

        // Buscar por título
        let cumpleBusqueda = tituloPeli.includes(texto);

        // Filtrar género
        let cumpleGenero = generoSeleccionado === "" || pelicula.genero === generoSeleccionado;

        // Filtrar tipo
        let cumpleTipo = tipoSeleccionado === "" || pelicula.tipo === tipoSeleccionado;

        // Filtrar plataforma
        let cumplePlataforma = plataformaSeleccionada === "" || pelicula.plataforma === plataformaSeleccionada;

        // Si cumple todas las condiciones
        if (cumpleBusqueda && cumpleGenero && cumpleTipo && cumplePlataforma) {
            crearCard(pelicula);
        }
    });
}

// CREAR TARJETA
function crearCard(pelicula) {
    let card = document.createElement("div");
    card.className = "card";

    card.innerHTML = `
        <h3>${pelicula.titulo}</h3>
        <p><strong>Tipo:</strong> ${pelicula.tipo}</p>
        <p><strong>Género:</strong> ${pelicula.genero}</p>
        <p><strong>Plataforma:</strong> ${pelicula.plataforma}</p>
        <p><strong>Puntuación:</strong> ⭐ ${pelicula.puntuacion}/10</p>
        ${pelicula.lista ? `<p><strong>Lista:</strong> ${pelicula.lista}</p>` : ''}
        ${pelicula.comentario ? `<p><strong>Comentario:</strong> <em>"${pelicula.comentario}"</em></p>` : ''}
    `;

    // Div para organizar los botones abajo de la tarjeta
    let divAcciones = document.createElement("div");
    divAcciones.className = "card-acciones";

    let botonEditar = document.createElement("button");
    botonEditar.type = "button";
    botonEditar.className = "btn-editar";
    botonEditar.textContent = "Editar";
    botonEditar.addEventListener("click", function () {
        cargarFormulario(pelicula);
    });

    let botonEliminar = document.createElement("button");
    botonEliminar.type = "button";
    botonEliminar.className = "btn-eliminar";
    botonEliminar.textContent = "Eliminar";
    botonEliminar.addEventListener("click", function () {
        eliminarPelicula(pelicula.id);
    });

    divAcciones.appendChild(botonEditar);
    divAcciones.appendChild(botonEliminar);
    card.appendChild(divAcciones);
    cards.appendChild(card);
}

// AGREGAR PELÍCULA
function agregarPelicula() {
    // Validar los datos
    if (!validarFormulario()) {
        return;
    }

    // Obtener los datos del formulario
    let nuevaPelicula = obtenerDatosFormulario();

    // Guardar utilizando Axios
    axios.post(API_URL, nuevaPelicula)
        .then(function () {
            alert("Película agregada correctamente.");
            limpiarFormulario();
            mostrarPeliculas();
        })
        .catch(function (error) {
            console.error(error);
            alert("Ocurrió un error al guardar.");
        });
}

// CARGAR FORMULARIO PARA EDITAR
function cargarFormulario(pelicula) {
    // Guardar el id de forma explícita en formato de texto o número
    idEditar = pelicula.id;

    // Completar el formulario
    titulo.value = pelicula.titulo;
    tipo.value = pelicula.tipo;
    genero.value = pelicula.genero;
    plataforma.value = pelicula.plataforma;
    puntuacion.value = pelicula.puntuacion;
    lista.value = pelicula.lista || "";
    comentario.value = pelicula.comentario || "";

    // Cambiar el texto del botón
    btnGuardar.textContent = "Guardar cambios";
    
    // Desplazamiento suave para que el usuario note que cargó arriba
    formulario.scrollIntoView({ behavior: 'smooth' });
}

// EDITAR PELÍCULA
function editarPelicula() {
    // Validar nuevamente
    if (!validarFormulario()) {
        return;
    }

    // Obtener los datos actualizados
    let peliculaActualizada = obtenerDatosFormulario();

    // EXPLICACIÓN DE LA CORRECCIÓN: 
    // Para hacer un PUT correcto en json-server, NO debemos inyectar el campo id adentro del cuerpo enviado.
    // Simplemente se lo concatenamos a la URL.
    axios.put(`${API_URL}/${idEditar}`, peliculaActualizada)
        .then(function () {
            alert("Registro actualizado correctamente.");
            limpiarFormulario();
            mostrarPeliculas();
        })
        .catch(function (error) {
            console.error(error);
            alert("No se pudo actualizar la información en el servidor.");
        });
}

// ELIMINAR PELÍCULA
function eliminarPelicula(id) {
    let respuesta = confirm("¿Desea eliminar esta película?");

    if (!respuesta) {
        return;
    }

    axios.delete(`${API_URL}/${id}`)
        .then(function () {
            alert("Registro eliminado.");
            mostrarPeliculas();
        })
        .catch(function (error) {
            console.error(error);
            alert("No se pudo eliminar.");
        });
}

// LIMPIAR FORMULARIO
function limpiarFormulario() {
    titulo.value = "";
    tipo.value = "";
    genero.value = "";
    plataforma.value = "";
    puntuacion.value = "";
    lista.value = "";
    comentario.value = "";

    // Ya no estamos editando
    idEditar = "";

    // Cambiar nuevamente el texto del botón
    btnGuardar.textContent = "Agregar";
}

// CANCELAR EDICIÓN
function cancelarEdicion() {
    limpiarFormulario();
}

// MENSAJES
function mostrarMensaje(texto) {
    alert(texto);
}

function mostrarError(texto) {
    alert(texto);
    console.error(texto);
}

// RECARGAR LOS DATOS
function actualizarCatalogo() {
    mostrarPeliculas();
}