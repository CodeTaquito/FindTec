
// Publicaciones de prueba
const publicaciones = [
    {
        id: 1,
        nombre: "Audífonos inalámbricos",
        descripcion: "Audífonos negros en su estuche.",
        categoria: "Electrónica",
        lugar: "Biblioteca",
        fecha: "2026-12-04",
        estado: "perdido",
        imagen: ""
    },
    {
        id: 2,
        nombre: "Termo azul",
        descripcion: "Termo de acero inoxidable color azul.",
        categoria: "Accesorios",
        lugar: "Cafetería",
        fecha: "2026-12-05",
        estado: "encontrado",
        imagen: ""
    },
    {
        id: 3,
        nombre: "Cuaderno universitario",
        descripcion: "Cuaderno de espiral con portada negra.",
        categoria: "Material escolar",
        lugar: "Edificio de Sistemas",
        fecha: "2026-12-03",
        estado: "perdido",
        imagen: ""
    }
];


// Elementos del HTML
const itemsGrid = document.getElementById("itemsGrid");
const searchInput = document.getElementById("searchInput");
const statusFilter = document.getElementById("statusFilter");


// Mostrar publicaciones
function mostrarPublicaciones(lista) {

    itemsGrid.innerHTML = "";

    if (lista.length === 0) {
        itemsGrid.innerHTML = `
            <p class="empty-message">
                No se encontraron publicaciones.
            </p>
        `;

        return;
    }

    lista.forEach(publicacion => {

        const tarjeta = document.createElement("article");
        tarjeta.className = "item-card";

        const estadoTexto =
            publicacion.estado === "perdido"
                ? "Perdido"
                : "Encontrado";

        const imagenHTML = publicacion.imagen
            ? `<img src="${publicacion.imagen}" alt="${publicacion.nombre}">`
            : `<div class="image-placeholder">Sin fotografía</div>`;

        tarjeta.innerHTML = `
            <div class="item-image">
                ${imagenHTML}
            </div>

            <div class="item-info">

                <span class="status status-${publicacion.estado}">
                    ${estadoTexto}
                </span>

                <h3>${publicacion.nombre}</h3>

                <p>${publicacion.descripcion}</p>

                <p><strong>Categoría:</strong> ${publicacion.categoria}</p>

                <p><strong>Lugar:</strong> ${publicacion.lugar}</p>

                <p><strong>Fecha:</strong> ${publicacion.fecha}</p>

            </div>
        `;

        itemsGrid.appendChild(tarjeta);
    });
}


// Buscar y filtrar publicaciones
function filtrarPublicaciones() {

    const busqueda = searchInput.value.toLowerCase().trim();
    const estadoSeleccionado = statusFilter.value;

    const resultados = publicaciones.filter(publicacion => {

        const coincideBusqueda =
            publicacion.nombre.toLowerCase().includes(busqueda) ||
            publicacion.descripcion.toLowerCase().includes(busqueda) ||
            publicacion.categoria.toLowerCase().includes(busqueda) ||
            publicacion.lugar.toLowerCase().includes(busqueda);

        const coincideEstado =
            estadoSeleccionado === "todos" ||
            publicacion.estado === estadoSeleccionado;

        return coincideBusqueda && coincideEstado;
    });

    mostrarPublicaciones(resultados);
}


// Eventos de búsqueda y filtros
searchInput.addEventListener("input", filtrarPublicaciones);

statusFilter.addEventListener("change", filtrarPublicaciones);


// Mostrar publicaciones al iniciar
mostrarPublicaciones(publicaciones);
