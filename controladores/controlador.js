const bd = require("../modelos/consultas_db"); // SE TRAE LO QUE EXPORTAMOS DEL ARCHIVO CONSULTAS_DB
const bcrypt = require("bcrypt"); // SE IMPORTA BCRYPT PARA EL HASHEO DE CONTRASENAS
const jwt = require("jsonwebtoken"); // SE IMPORTA JWT PARA LA CREAR Y VERIFICAR JWT
const crypto = require("crypto"); // SE IMPORTA CRYPTO PARA GENERAR CODIGOS ALEATORIOS

// SE DEFINE EL JWT SECRETO
const SECRETO_JWT = "imposible_de_adivinar";

// FUNCION PARA REGRISTRAR UN USUARIO
async function registrarUsuario(req, res) {
    const { email, contrasena } = req.body; // SE EXTRAE DE LA REQUEST EL EMAIL Y LA CONTRASENA INGRESADA
    try { // INTENTA:
        const contrasenaHasheada = await bcrypt.hash(contrasena, 10); // HASHEA LA CONTRASENA DEL USUARIO
        const ok = await bd.agregarUsuario(email, contrasenaHasheada); // GUARDA EL EMAIL Y EL CODIGO EN LA BASE DE DATOS
        res.json({ success: ok }); // RESPONDE CON TRUE O FALSE SI EL PROCESO FUE EXITOSO
    } catch (error) { // SI OCURRIO ALGUN ERROR
        console.error(error); // RECUPERA EL ERROR Y LO MUESTRA EN LA CONSOLA
        res.status(500).json({ error: "Error interno del servidor" }); // ENVIA EL CODIGO DE STATUS Y MENSAJE CORRESPONDIENTE
    }
}

// FUNCION PARA INICIAR SESION
async function iniciarSesion(req, res) {
    const { email, contrasena, tipoSesion } = req.body; // SE EXTRAE DE LA REQUEST EL EMAIL, CONTRASENA Y EL TIPO DE SESION

    try { // INTENTA:
        const filas = await bd.obtenerUsuarioPorEmail(email); // TRAE TODOS LOS DATOS DEL USUARIO UTILIZANDO EL EMAIL
        const usuario = filas[0]; // EXTRAE EL PRIMER USUARIO QUE ENCUENTRA (YA QUE LOS CORREOS SON UNICOS)

        // SI EL USUARIO NO EXISTE
        if (!usuario) {
            return res.status(401).json({ error: "Email o contraseña incorrectos" }); // SE ENVIA EL CODIGO DE STATUS JUNTO CON EL MENSAJE CORRESPONDIENTE
        }

        // COMPARA LA CONTRASENA INGRESADA POR EL USUARIO CON LA CONTRASENA HASEADA DE LA BASE DE DATOS
        const coincide = await bcrypt.compare(contrasena, usuario.password_hash);
        
        // SI LAS CONTRASENAS NO COINCIDEN
        if (!coincide) {
            return res.status(401).json({ error: "Email o contraseña incorrectos" }); // SE ENVIA EL CODIGO DE STATUS JUNTO CON EL MENSAJE CORRESPONDIENTE
        }

        // SI EL TIPO DE SESION QUE ELIGIO EL USUARIO ES EL DE JWT
        if (tipoSesion === "jwt") {
            // CREA EL TOKEN UTILIZANDO LOS DATOS DEL USUARIO CON UNA DURACION DE 15 MIN
            const token = jwt.sign( 
                { userId: usuario.id, email: usuario.email, role: usuario.rol },
                SECRETO_JWT,
                { expiresIn: "15m" }
            );
            return res.json({ token }); // RETORNA EL TOKEN CREADO
        }
         // SI EL TIPO DE SESION QUE ELIGIO EL USUARIO ES EL DE COOKIE
        if (tipoSesion === "cookie") {
            const idSesion = crypto.randomUUID(); // SE CREA UN CODIGO ALEATORIO Y LARGO
            const fechaExpiracion = new Date(Date.now() + 60 * 60 * 1000); // CALCULA LA DURACION DE LA COOKIE (1 HORA)
            await bd.crearSesion(idSesion, usuario.id, fechaExpiracion); // SE GUARDA LA SESION EN LA BASE DE DATOS
            
            // CONFIGURAMOS LA COOKIE PARA ENTREGARLA
            res.cookie("session_id", idSesion, {
                httpOnly: true, // PARA EVITAR ROBOS
                secure: true, // SE ASEGURA DE QUE LA COOKIE SOLO VIAJE EN HTTPS
                sameSite: "strict", // NO PERMITE HACER PETICIONES DESDE FUERA
                maxAge: 60 * 60 * 1000 // TIEMPO DE DURACION
            });
            return res.json({ success: true }); // CONFIRMACION DE LA CREACION DE COOKIE
        }

        res.json({ success: true }); // CONFIRMACION DE QUE TODO FUE EXITOSO

    } catch (error) { // SI OCURRIO ALGUN ERROR
        console.error(error); // CAPTURA EL ERROR Y LO MUESTRA
        res.status(500).json({ error: "Error interno del servidor" }); // ENVIA EL CODIGO DE STATUS Y MENSAJE CORRESPONDIENTE
    }
}

// FUNCION PARA MOSTRAR LOS DATOS EN EL DASHBOARD
async function mostrarDashboard(req, res) {
    const rolUsuario = req.user.role; // RECUPERA DE LA REQUEST EL ROL DEL USUARIO

    // SI ES ADMIN
    if (rolUsuario === "admin") {
        const usuarios = await bd.obtenerDatosAdministrador(); // REALIZA LA CONSULTA PARA VER TODOS LOS USUARIOS
        return res.json({ role: "admin", users: usuarios }); // MUESTRA TODOS LOS USUARIOS
    }

    // SI ES USER
    if (rolUsuario === "user") {
        const usuario = await bd.obtenerDatosUsuario(req.user.userId); // REALIZA LA CONSULTA PARA VER SOLO SUS DATOS
        return res.json({ role: "user", user: usuario }); // MUESTRA SUS DATOS
    }

    // SI NO ES ADMIN NI USER
    return res.status(403).json({ error: "Acceso denegado" }); // ENVIA EL CODIGO DE STATUS Y MENSAJE CORRESPONDIENTE
}

// FUNCION PARA CERRAR SESION
async function cerrarSesion(req, res) {
    const idSesion = req.cookies.session_id; // RECUPERA EL ID DE LA SESION

    // SI EXISTE
    if (idSesion) {
        await bd.eliminarSesion(idSesion); // ELIMINA LA SESION DE LA BASE DE DATOS
    }

    res.clearCookie("session_id"); // ELIMINA DE LA MEMORIA DEL NAVEGADOR ESA SESION
    return res.json({ success: true }); // RETORNA SI TODO FUE EXITOSO
}

// FUNCION PARA ELIMINAR A ALGUN USUARIO (SOLO ADMIN)
async function eliminarFila(req, res) {
    const rolUsuario = req.user.role; // RECUPERA EL ROL DE QUIEN QUIERE REALIZAR LA ACCION
    const { id } = req.body; // RECUPERA EL ID DEL USUARIO A ELIMINAR

    // SI ES UN ADMIN
    if (rolUsuario === "admin") {
        await bd.eliminarSesionPorUsuario(id); // SE ELIMINA LA SESION DEL USUARIO
        const ok = await bd.eliminarUsuario(id); // BORRA EL USUARIO DE LA BASE DE DATOS
        res.json({ success: ok }); // RETORNA SI TODO FUE EXITOSO
    // SI NO ES UN ADMIN
    } else {
        res.json({ alert: "No tienes los permisos necesarios" }); // MUESTRA MENSAJE DE RESTRICCIÓN
    }
}

// EXPORTAMOS LAS FUNCIONES
module.exports = {
    registrarUsuario,
    iniciarSesion,
    mostrarDashboard,
    cerrarSesion,
    eliminarFila
};