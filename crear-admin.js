const bcrypt = require("bcrypt");
const sqlite3 = require("sqlite3").verbose();

const baseDeDatos = new sqlite3.Database("./basededatos.sqlite");

// FUNCION PARA CREAR UN ADMIN EN LA BASE DE DATOS
async function agregarAdmin() {
    const email = "araortigoza@gmail.com";
    const contrasena = "araa123";

    const contrasenaHasheada = await bcrypt.hash(contrasena, 10);

    baseDeDatos.run(
        `INSERT INTO usuarios (email, password_hash, rol) VALUES (?, ?, ?)`,
        [email, contrasenaHasheada, "admin"],
        function (error) {
            if (error) {
                console.error("Error al agregar admin:", error.message);
            } else {
                console.log("Admin agregado correctamente");
            }
            baseDeDatos.close();
        }
    );
}

agregarAdmin();