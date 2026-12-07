
const supabaseClient = window.supabaseClient;

// Elementos del catálogo
const itemsGrid = document.getElementById("itemsGrid");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");

let estadoActual = "todos";

// Elementos del formulario
const publishForm = document.getElementById("publishForm");
const imageInput = document.getElementById("imagen");
const takePhotoButton = document.getElementById("takePhoto");
const chooseImageButton = document.getElementById("chooseImage");

// Abrir cámara
takePhotoButton.addEventListener("click", () => {
    imageInput.setAttribute("capture", "environment");
    imageInput.click();
});

// Abrir galería
chooseImageButton.addEventListener("click", () => {
    imageInput.removeAttribute("capture");
    imageInput.click();
});

const imagePreview = document.getElementById("imagePreview");
const formMessage = document.getElementById("formMessage");

// Elementos del modal
const itemModal = document.getElementById("itemModal");
const closeModalButton = document.getElementById("closeModal");
const modalImage = document.getElementById("modalImage");
const modalImageFallback = document.getElementById("modalImageFallback");
const modalStatus = document.getElementById("modalStatus");
const modalName = document.getElementById("modalName");
const modalCategory = document.getElementById("modalCategory");
const modalPlace = document.getElementById("modalPlace");
const modalDate = document.getElementById("modalDate");
const modalDescription = document.getElementById("modalDescription");
const modalContactType = document.getElementById("modalContactType");
const modalContactData = document.getElementById("modalContactData");

// Publicaciones obtenidas de Supabase
let publicaciones = [];

// =====================================
// MODAL: DETALLES DE UNA PUBLICACIÓN
// =====================================

function abrirModal(publicacion) {
    modalStatus.className = `status status-${publicacion.estado}`;
    modalStatus.textContent =
        publicacion.estado === "perdido" ? "Perdido" : "Encontrado";

    modalName.textContent = publicacion.nombre;
    modalCategory.textContent = publicacion.categoria;
    modalPlace.textContent = publicacion.lugar;

    // Evitar cambios de fecha por diferencias de zona horaria
    modalDate.textContent = publicacion.fecha
        ? new Date(`${publicacion.fecha}T00:00:00`).toLocaleDateString("es-MX")
        : "No especificada";

    modalDescription.textContent = publicacion.descripcion;

    // Fotografía
    if (publicacion.imagen) {
        modalImage.src = publicacion.imagen;
        modalImage.alt = `Fotografía de ${publicacion.nombre}`;
        modalImage.hidden = false;
        modalImageFallback.hidden = true;
    } else {
        modalImage.removeAttribute("src");
        modalImage.hidden = true;
        modalImageFallback.hidden = false;
    }

    // Información de contacto
    const tiposContacto = {
        correo: "Correo electrónico",
        whatsapp: "WhatsApp",
        presencial: "Contacto presencial"
    };

    modalContactType.textContent =
        tiposContacto[publicacion.contacto_tipo] || "No especificado";

    modalContactData.textContent =
        publicacion.contacto_dato || "No disponible";

    itemModal.showModal();
}

// Cerrar con el botón
closeModalButton.addEventListener("click", () => {
    itemModal.close();
});

// Cerrar al hacer clic fuera del contenido
itemModal.addEventListener("click", (evento) => {
    if (evento.target === itemModal) {
        itemModal.close();
    }
});

// =====================================
// MOSTRAR PUBLICACIONES
// =====================================

function mostrarPublicaciones(lista) {
    itemsGrid.replaceChildren();

    if (lista.length === 0) {
        const mensaje = document.createElement("p");
        mensaje.className = "empty-message";
        mensaje.textContent = "No se encontraron publicaciones.";

        itemsGrid.appendChild(mensaje);
        return;
    }

    lista.forEach(publicacion => {
        const tarjeta = document.createElement("article");
        tarjeta.className = "item-card";
        tarjeta.setAttribute("role", "button");
        tarjeta.setAttribute("tabindex", "0");
        tarjeta.setAttribute(
            "aria-label",
            `Ver detalles de ${publicacion.nombre}`
        );
        
        tarjeta.addEventListener("click", () => {
            abrirModal(publicacion);
        });
        
        tarjeta.addEventListener("keydown", (evento) => {
            if (evento.key === "Enter" || evento.key === " ") {
                evento.preventDefault();
                abrirModal(publicacion);
            }
        });

        const contenedorImagen = document.createElement("div");
        contenedorImagen.className = "item-image";

        if (publicacion.imagen) {
            const imagen = document.createElement("img");
            imagen.src = publicacion.imagen;
            imagen.alt = publicacion.nombre;
            contenedorImagen.appendChild(imagen);
        } else {
            const placeholder = document.createElement("div");
            placeholder.className = "image-placeholder";
            placeholder.textContent = "Sin fotografía";
            contenedorImagen.appendChild(placeholder);
        }

        const informacion = document.createElement("div");
        informacion.className = "item-info";

        const estado = document.createElement("span");
        estado.className = `status status-${publicacion.estado}`;
        estado.textContent =
            publicacion.estado === "perdido"
                ? "Perdido"
                : "Encontrado";

        const nombre = document.createElement("h3");
        nombre.textContent = publicacion.nombre;

        const descripcion = document.createElement("p");
        descripcion.textContent = publicacion.descripcion;

        const categoria = document.createElement("p");
        categoria.textContent = `Categoría: ${publicacion.categoria}`;

        const lugar = document.createElement("p");
        lugar.textContent = `Lugar: ${publicacion.lugar}`;

        const fecha = document.createElement("p");
        fecha.textContent = `Fecha: ${publicacion.fecha}`;
        
        informacion.append(
            estado,
            nombre,
            descripcion,
            categoria,
            lugar,
            fecha
        );

        tarjeta.append(contenedorImagen, informacion);
        itemsGrid.appendChild(tarjeta);
    });
}

// =====================================
// CARGAR PUBLICACIONES DESDE SUPABASE
// =====================================

async function cargarPublicaciones() {
    itemsGrid.textContent = "Cargando publicaciones...";

    const { data, error } = await supabaseClient
        .from("publicaciones")
        .select("*")
        .order("created_at", { ascending: false });

    if (error) {
        console.error("Error al cargar publicaciones:", error);

        itemsGrid.textContent =
            "No se pudieron cargar las publicaciones.";

        return;
    }

    publicaciones = data.map(publicacion => ({
        id: publicacion.id,
        nombre: publicacion.nombre,
        descripcion: publicacion.descripcion,
        categoria: publicacion.categoria,
        lugar: publicacion.lugar,
        fecha: publicacion.fecha,
        estado: publicacion.estado,
        imagen: publicacion.imagen_url,
        contacto_tipo: publicacion.contacto_tipo,
        contacto_dato: publicacion.contacto_dato,
    }));

    actualizarCategorias();
    filtrarPublicaciones();
}

// =====================================
// CARGAR CATEGORÍAS
// =====================================

function actualizarCategorias() {
    const categoriaActual = categoryFilter.value;

    const categorias = [
        ...new Set(
            publicaciones.map(publicacion => publicacion.categoria)
        )
    ].sort();

    categoryFilter.replaceChildren();

    const opcionTodos = document.createElement("option");
    opcionTodos.value = "todos";
    opcionTodos.textContent = "Todas las categorías";

    categoryFilter.appendChild(opcionTodos);

    categorias.forEach(categoria => {
        const opcion = document.createElement("option");

        opcion.value = categoria;
        opcion.textContent = categoria;

        categoryFilter.appendChild(opcion);
    });

    categoryFilter.value = categorias.includes(categoriaActual)
        ? categoriaActual
        : "todos";
}

// =====================================
// BUSCAR Y FILTRAR
// =====================================

function filtrarPublicaciones() {
    const busqueda = searchInput.value.toLowerCase().trim();
    const categoriaSeleccionada = categoryFilter.value;

    const resultados = publicaciones.filter(publicacion => {
        const coincideBusqueda =
            publicacion.nombre.toLowerCase().includes(busqueda) ||
            publicacion.descripcion.toLowerCase().includes(busqueda) ||
            publicacion.categoria.toLowerCase().includes(busqueda) ||
            publicacion.lugar.toLowerCase().includes(busqueda);

        const coincideEstado =
            estadoActual === "todos" ||
            publicacion.estado === estadoActual;

        const coincideCategoria =
            categoriaSeleccionada === "todos" ||
            publicacion.categoria === categoriaSeleccionada;

        return coincideBusqueda &&
               coincideEstado &&
               coincideCategoria;
    });

    mostrarPublicaciones(resultados);
}

searchInput.addEventListener("input", filtrarPublicaciones);

categoryFilter.addEventListener("change", filtrarPublicaciones);

// Filtrar desde el navbar
document.querySelectorAll(".navbar a[data-status]").forEach(enlace => {
    enlace.addEventListener("click", () => {
        estadoActual = enlace.dataset.status;

        categoryFilter.value = "todos";

        filtrarPublicaciones();
    });
});

// =====================================
// VISTA PREVIA DE LA FOTOGRAFÍA
// =====================================

imageInput.addEventListener("change", () => {
    const archivo = imageInput.files[0];

    imagePreview.replaceChildren();

    if (!archivo) return;

    const formatosPermitidos = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    if (!formatosPermitidos.includes(archivo.type)) {
        formMessage.textContent =
            "Utiliza una imagen JPG, PNG o WebP.";

        imageInput.value = "";
        return;
    }

    if (archivo.size > 5 * 1024 * 1024) {
        formMessage.textContent =
            "La imagen no debe superar los 5 MB.";

        imageInput.value = "";
        return;
    }

    const imagen = document.createElement("img");
    imagen.src = URL.createObjectURL(archivo);
    imagen.alt = "Vista previa de la fotografía";

    imagePreview.appendChild(imagen);
    formMessage.textContent = "";
});

// =====================================
// SUBIR FOTOGRAFÍA A STORAGE
// =====================================

async function subirImagen(archivo) {
    const extension = {
        "image/jpeg": "jpg",
        "image/png": "png",
        "image/webp": "webp"
    }[archivo.type];

    const nombreArchivo =
        `${Date.now()}-${Math.random().toString(36).slice(2)}.${extension}`;

    const { error } = await supabaseClient
        .storage
        .from("fotos")
        .upload(nombreArchivo, archivo, {
            cacheControl: "3600",
            upsert: false
        });

    if (error) {
        throw error;
    }

    const { data } = supabaseClient
        .storage
        .from("fotos")
        .getPublicUrl(nombreArchivo);

    return data.publicUrl;
}

// =====================================
// PUBLICAR OBJETO
// =====================================


publishForm.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    const boton = publishForm.querySelector(
        'button[type="submit"]'
    );

    boton.disabled = true;
    boton.textContent = "Publicando...";
    formMessage.textContent = "";

    try {
        let imagenUrl = null;

        const archivo = imageInput.files[0];

        // Subir fotografía si se seleccionó una
        if (archivo) {
            imagenUrl = await subirImagen(archivo);
        }

        // Preparar información del objeto
        const nuevaPublicacion = {
            nombre: publishForm.nombre.value.trim(),
            descripcion: publishForm.descripcion.value.trim(),
            categoria: publishForm.categoria.value,
            lugar: publishForm.lugar.value.trim(),
            fecha: publishForm.fecha.value,
            estado: publishForm.estado.value,
            imagen_url: imagenUrl,
            contacto_tipo: publishForm.contactoTipo.value,
            contacto_dato: publishForm.contactoDato.value.trim()
        };

        // Guardar publicación en la base de datos
        const { error } = await supabaseClient
            .from("publicaciones")
            .insert(nuevaPublicacion);

        if (error) {
            throw error;
        }

        // Limpiar formulario
        publishForm.reset();
        imagePreview.replaceChildren();

        searchInput.value = "";
        categoryFilter.value = "todos";
        estadoActual = "todos";

        // Actualizar catálogo
        await cargarPublicaciones();

        formMessage.textContent =
            "¡Objeto publicado correctamente!";

        document.getElementById("catalogo").scrollIntoView({
            behavior: "smooth"
        });

    } catch (error) {
        console.error("Error al publicar:", error);

        formMessage.textContent =
            "No se pudo publicar. Revisa tu conexión e inténtalo nuevamente.";

    } finally {
        boton.disabled = false;
        boton.textContent = "Publicar objeto";
    }
});

// =====================================
// INICIAR APLICACIÓN
// =====================================

if (!supabaseClient) {
    itemsGrid.textContent =
        "No se pudo conectar con Supabase. Revisa config.js.";
} else {
    cargarPublicaciones();
}
