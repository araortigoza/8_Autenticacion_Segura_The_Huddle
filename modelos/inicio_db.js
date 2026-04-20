const sqlite3 = require("sqlite3").verbose(); // IMPORTAMOS SQLITE3, VERBOSE() PARA MANEJO DE ERRORES

const baseDeDatos = new sqlite3.Database("./basededatos.sqlite"); // SI NO EXISTE, CREA EL ARCHIVO basededatos.sqlite

// FUNCION BASADA EN PROMESAS
function ejecutarConsulta(sql, parametros = []) {
    return new Promise((resolve, reject) => { // NUEVA PROMESA EN DONDE DEVUELVE SI TODO FUE UN EXITO O ALGO FALLO
        baseDeDatos.run(sql, parametros, function (error) { // INTENTA REALIZAR EL TRABAJO
            if (error) reject(error); // SI HUBO UN ERROR LO DEVUELVE
            else resolve(this); // TODO FUE UN EXITO Y DEVUELVE UN OBJETO (THIS)
        });
    });
}

// SE CREA LA TABLA DE USUARIOS Y LA DE SESIONES
(async () => {
    await ejecutarConsulta(`
        CREATE TABLE IF NOT EXISTS usuarios (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            email TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            rol TEXT DEFAULT 'user',
            creado_en DATETIME DEFAULT (datetime('now'))
        )
    `);

    await ejecutarConsulta(`
        CREATE TABLE IF NOT EXISTS sesiones (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            session_id TEXT,
            user_id INTEGER,
            creado_en DATETIME DEFAULT (datetime('now')),
            expira_en DATETIME,
            FOREIGN KEY (user_id) REFERENCES usuarios(id) ON DELETE CASCADE
        )
    `);

    console.log("Base de datos lista");
})();

// EXPORTAMOS LA BASE DE DATOS
module.exports = baseDeDatos;