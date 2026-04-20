document.addEventListener("DOMContentLoaded", () => {
    cargarDashboard(); // LLAMA A LA FUNCION APENAS CORRE EL SERVIDOR
    document.getElementById("logout-btn").addEventListener("click", cerrarSesion); // LE DA A EL BOTTON DE ELIMINAR UNA FUNCION
});

// FUNCION PARA OBTENER EL TOKEN CSRF
async function obtenerTokenCsrf() {
    const res = await fetch("/csrf-token"); 
    const data = await res.json();
    return data.csrfToken;
}

// FUNCION PARA CREAR FILAS PARA LOS USUARIOS EN LA MEMORIA DEL NAVEGADOR
function crearFilaUsuario(usuario) {
    const tr = document.createElement("tr"); // SE CREA UNA FILA VACIA EN LA MEMORIA DEL NAVEGADOR

    const campos = [usuario.id, usuario.email, usuario.rol, usuario.creado_en]; // SE METE TODOS LOS CAMPOS DEL USUARIO EN UNA LISTA
    // POR CADA VALOR DE LA LISTA
    campos.forEach((valor) => {
        const td = document.createElement("td"); // SE CREA UNA CELDA
        td.textContent = valor; // SE AGREGA EL VALOR A LA CELDA
        tr.appendChild(td); // SE AGREGA CADA CELDA A LA FILA
    });

    const td = document.createElement("td"); // CREA UNA CELDA VACIA
    const btn = document.createElement("button"); // CREA UN BOTON
    btn.className = "del-btn"; // PONE ESTILO AL BOTON
    btn.dataset.id = usuario.id; // ASIGNA AL BOTON EL ID DEL USUARIO
    btn.textContent = "Eliminar"; // PONE UN TEXTO VISIBLE AL BOTON
    td.appendChild(btn); // AGREGA ESE BOTON A LA CELDA VACIA CREADA ANTERIORMENTE
    tr.appendChild(td); // AGREGA A LA LISTA LA CELDA CON EL BOTON DE ELIMINAR DENTRO

    return tr; // RETORNA LA LISTA
}

// FUNCION PARA CARGAR EN DASHBOARD
async function cargarDashboard() {
    const token = sessionStorage.getItem("token"); // VERIFICA SI HAY UN TOKEN
    const tokenCsrf = token ? null : await obtenerTokenCsrf(); // SI NO HAY TOKEN SIGNIFICA QUE SE UTILIZA COOKIES ASI QUE OBTENEMOS EL TOKEN CSRF

    // SI HAY TOKEN
    if (token) {
        console.log("Tipo de autenticacion: JWT"); // SE MUESTRA EL TIPO DE SESION
    // SI NO HAY TOKEN, UTILIZAMOS COOKIES
    } else {
        console.log("Tipo de autenticacion: Cookie/Sesion"); // SE MUESTRA EL TIPO DE SESION
    }

    // SE PREPARA LA REQUEST PARA LA RUTA INDICADA
    const response = await fetch("/dashboard/getData", {
        headers: {
            ...(token && { Authorization: `Bearer ${token}` }), // SI HAY TOKEN SE ENVIA ESTE HEADER
            ...(tokenCsrf && { "x-csrf-token": tokenCsrf }), // SI ES CON COOKIE SE ENVIA ESTE HEADER
        },
        credentials: "include", // LE DICE AL NAVEGADOR QUE ENVIE LAS COOKIES QUE TIENE GUARDADA
    });

    // SE OBTIENE LA RESPUESTA DEL SERVIDOR PARA RENDERIZAR CON LOS DATOS CORRECTOS SEGUN EL ROL
    const data = await response.json();
    const tbody = document.getElementById("users-body");
    tbody.innerHTML = "";

    if (data.role === "admin") {
        data.users.forEach((usuario) => {
            tbody.appendChild(crearFilaUsuario(usuario));
        });
    } else {
        const usuario = data.user[0];
        tbody.appendChild(crearFilaUsuario(usuario));
    }
}

// FUNCION PARA CERRAR SESION
async function cerrarSesion() {
    sessionStorage.removeItem("token"); // SE ELIMINA EL TOKEN

    // SE PREPARA Y ENVIA LA REQUEST A LA RUTA INDICADA
    await fetch("/logging/logout", { method: "POST", credentials: "include" });
    window.location.href = "/index.html"; // REDIRIJIMOS AL INICIO
}

// SCRIPT PARA ELIMINAR UN USUARIO
const tbody = document.getElementById("users-body"); // SE BUSCA EN EL HTML EL CUERPO DE LA TABLA EN DONDE ESTAN LOS USUARIO
// SE PONE A ESCUCHAR TODA LA TABLA
tbody.addEventListener("click", async (e) => {
    if (!e.target.classList.contains("del-btn")) return; // SI CAE UN CLICK A LA CLASE DEL-BTN, PROCEDE, SI NO, LO IGNORA


    const token = sessionStorage.getItem("token"); // VERIFICA SI HAY UN TOKEN
    const tokenCsrf = token ? null : await obtenerTokenCsrf(); // SI NO HAY TOKEN SIGNIFICA QUE SE UTILIZA COOKIES ASI QUE OBTENEMOS EL TOKEN CSRF

    const idUsuario = e.target.dataset.id; // OBTIENE EL ID DEL USUARIO A ELIMINAR

    // PREPARA Y ENVIA LA REQUEST A LA RUTA INDICADA
    const result = await fetch("/dashboard/delete", {
        method: "DELETE",
        headers: {
            "Content-Type": "application/json",
            ...(token && { Authorization: `Bearer ${token}` }), // SI HAY TOKEN SE ENVIA ESTE HEADER
            ...(tokenCsrf && { "x-csrf-token": tokenCsrf }), // SI ES CON COOKIE SE ENVIA ESTE HEADER
        },
        credentials: "include", // LE DICE AL NAVEGADOR QUE ENVIE LAS COOKIES QUE TIENE GUARDADA
        body: JSON.stringify({ id: idUsuario }), // ENVIA EN EL BODY EL ID DEL USUARIO A ELIMINAR
    });

    const data = await result.json(); // CONVIERTE LA RESPUESTA DEL SERVIDOR PARA PODER LEER QUE PASO

    // SI EL SERVIDOR ENVIA UN ERROR
    if (data.alert) {
        alert(data.alert); // MUESTRA UN MENSAJE DE ALERTA (EJEMPLO: NO ESTAS AUTORIZADO PARA BORRAR)
        return; // DETIENE TODO, NO ELIMINA NADA
    }

    e.target.closest("tr").remove(); // BUSCA DENTRO DE LA FILA DEL USUARIO A ELIMINAR Y LO ELIMINA
    location.reload(); // RECARGA LA PAGINA
});