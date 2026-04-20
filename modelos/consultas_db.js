const baseDeDatos = require("./inicio_db");

// FUNCION BASADA EN PROMESAS PARA EJECUTAR LAS CONSULTAS
function ejecutarConsulta(sql, parametros = []) {
    return new Promise((resolve, reject) => { // NUEVA PROMESA EN DONDE DEVUELVE SI TODO FUE UN EXITO O ALGO FALLO
        baseDeDatos.run(sql, parametros, function (error) { // INTENTA REALIZAR EL TRABAJO
            if (error) reject(error); // SI HUBO UN ERROR LO DEVUELVE
            else resolve(this); // TODO FUE UN EXITO Y DEVUELVE UN OBJETO
        });
    });
}

// FUNCION BASADA EN PROMESAS PARA OBTENER FILAS
function obtenerFilas(sql, parametros = []) {
    return new Promise((resolve, reject) => { // NUEVA PROMESA EN DONDE DEVUELVE SI TODO FUE UN EXITO O ALGO FALLO
        baseDeDatos.all(sql, parametros, (error, filas) => { // INTENTA REALIZAR EL TRABAJO Y TRAE DATOS DE LA BASE DE DATOS
            if (error) reject(error); // SI HUBO EN ERROR LO DEVUELVE
            else resolve(filas); // SI TODO FUE UN EXITO DEVUELVE LAS FILAS SOLICITADAS
        });
    });
}

// FUNCION PARA AGREAR UN USUARIO
async function agregarUsuario(email, contrasena) {
    const resultado = await ejecutarConsulta(
        `INSERT INTO usuarios (email, password_hash) VALUES (?, ?)`,
        [email, contrasena]
    );
    return resultado.changes > 0; // SE DEVUELVE TRUE O FALSE DEPENDIENDO DE SI FUE UN EXITO O NO
}

// FUNCION PARA OBTENER A LOS USUARIOS POR SU EMAIL
async function obtenerUsuarioPorEmail(email) {
    const filas = await obtenerFilas(
        `SELECT id, email, password_hash, rol FROM usuarios WHERE email = ?`,
        [email]
    );
    return filas; // DEVUELVE LO RESULTANTE DE LA CONSULTA
}

// FUNCION PARA OBTENER DATOS DE TODOS LOS USUARIOS PARA EL ADMIN
async function obtenerDatosAdministrador() {
    const filas = await obtenerFilas(
        `SELECT id, email, rol, creado_en FROM usuarios`
    );
    return filas; // DEVUELVE LO RESULTANTE DE LA CONSULTA
}

// FUNCION PARA OBTENER LOS DATOS DEL USUARIO
async function obtenerDatosUsuario(idUsuario) {
    const filas = await obtenerFilas(
        `SELECT id, email, rol, creado_en FROM usuarios WHERE id = ?`,
        [idUsuario]
    );
    return filas; // DEVUELVE LO RESULTANTE DE LA CONSULTA
}

// FUNCION PARA CREAR UNA SESION
async function crearSesion(idSesion, idUsuario, fechaExpiracion) {
    const resultado = await ejecutarConsulta(
        `INSERT INTO sesiones (session_id, user_id, expira_en) VALUES (?, ?, ?)`,
        [idSesion, idUsuario, fechaExpiracion]
    );
    return resultado; // DEVUELVE LO RESULTANTE DE LA CONSULTA
}

// FUNCION PARA OBTENER UNA SESION
async function obtenerSesion(idSesion) {
    const filas = await obtenerFilas(
        `SELECT s.session_id, s.expira_en as expires_at, u.id as userId, u.email, u.rol as role
         FROM sesiones s JOIN usuarios u ON s.user_id = u.id
         WHERE s.session_id = ?`,
        [idSesion]
    );
    return filas[0]; // // DEVUELVE EL PRIMER DATO RESULTANTE DE LA CONSULTA
}

// FUNCION PARA ELIMINAR UN USUARIO (SOLO PARA ADMIN)
async function eliminarUsuario(id) {
    const resultado = await ejecutarConsulta(
        `DELETE FROM usuarios WHERE id = ?`,
        [id]
    );
    return resultado.changes > 0; // SE DEVUELVE TRUE O FALSE DEPENDIENDO DE SI FUE UN EXITO O NO
}

// FUNCION PARA ELIMINAR UNA SESION
async function eliminarSesion(idSesion) {
    const resultado = await ejecutarConsulta(
        `DELETE FROM sesiones WHERE session_id = ?`,
        [idSesion]
    );
    return resultado.changes > 0; // SE DEVUELVE TRUE O FALSE DEPENDIENDO DE SI FUE UN EXITO O NO
}

// FUNCION PARA ELIMINAR SESION POR EL ID DEL USUARIO
async function eliminarSesionPorUsuario(idUsuario) {
    const resultado = await ejecutarConsulta(
        `DELETE FROM sesiones WHERE user_id = ?`,
        [idUsuario]
    );
    return resultado.changes > 0; // SE DEVUELVE TRUE O FALSE DEPENDIENDO DE SI FUE UN EXITO O NO
}

// SE EXPORTAN LAS FUNCIONES
module.exports = {
    agregarUsuario,
    obtenerUsuarioPorEmail,
    obtenerDatosAdministrador,
    obtenerDatosUsuario,
    crearSesion,
    obtenerSesion,
    eliminarUsuario,
    eliminarSesion,
    eliminarSesionPorUsuario
};