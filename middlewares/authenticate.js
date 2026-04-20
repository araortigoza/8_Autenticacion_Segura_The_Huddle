const jwt = require("jsonwebtoken"); // SE IMPORTA JWT PARA LEER Y VERIFICAR TOKENS
const bd = require("../modelos/consultas_db"); // SE TRAE LO QUE HAY EN EL ARCHIVO DE CONSULTAS_DB
const { csrfProtection, csrfSecret } = require("./csrf"); // SE TRAE LO QUE HAY EN EL ARCHIVO CSRF.JS

// SE DEFINE EL JWT SECRETO
const SECRETO_JWT = "imposible_de_adivinar";

// FUNCION PARA LA AUTENTICACION
async function authenticate(req, res, next) {

    // VALIDA POR TOKEN
    const headerAuth = req.headers.authorization; // EXTRAE DE LA REQUETS LA CABECERA DE AUTHORIZATION
     // VERIFICA SI LA CABECERA EXISTE Y SI COMIENZA CON LA PALABRA "BEARER"
    if (headerAuth && headerAuth.startsWith("Bearer ")) {
        const token = headerAuth.split(" ")[1]; // EXTRA SOLO EL TOKEN
        try { // INTENTA:
            const decodificado = jwt.verify(token, SECRETO_JWT); // VERIFICA SI EL TOKEN ES VALIDO
            req.user = decodificado; // GUARDA LA NFORMACION DEL USUARIO
            return next(); // DA PERMISO A QUE VAYA AL CONTROLADOR
        } catch (error) { // SI OCURRIO UN ERROR
            return res.status(403).json({ error: "Token invalido o expirado" }); // ENVIA EL CODIGO DE STATUS Y MENSAJE CORRESPONDIENTE
        }
    }

    // VALIDA POR COOKIE Y CSRF
    const idSesion = req.cookies?.session_id; // EXTRAE DE LA REQUEST EL ID DE LA SESION
    // SI EXISTE EL ID DE LA SESION
    if (idSesion) {
        const tokenCsrf = req.headers["x-csrf-token"]; // EXTRAE EL TOKEN CSRF
        // VERIFICA SI EXISTE EL TOKEN CSRF O SI EL CSRF NO COINCIDE
        if (!tokenCsrf || !csrfProtection.verify(csrfSecret, tokenCsrf)) {
            return res.status(403).json({ error: "Token CSRF invalido" }); // ENVIA EL CODIGO DE STATUS Y MENSAJE CORRESPONDIENTE
        }

        const sesion = await bd.obtenerSesion(idSesion); // CONSULTA A LA BASE DE DATOS POR LA SESION UTILIZANDO EL ID

        // SI LA SESION NO EXISTE
        if (!sesion) {
            return res.status(401).json({ error: "Sesion invalida" }); // ENVIA EL CODIGO DE STATUS Y MENSAJE CORRESPONDIENTE
        }
        // VERIFICA SI EL TIEMPO DE LA SESION YA EXPIRO
        if (new Date() > new Date(sesion.expires_at)) {
            return res.status(401).json({ error: "Sesion expirada" }); // ENVIA EL CODIGO DE STATUS Y MENSAJE CORRESPONDIENTE
        }
        // GUARDA LA INFORMACION DEL USUARIO
        req.user = { userId: sesion.userId, email: sesion.email, role: sesion.role };
        return next(); // DA PERMISO A QUE VAYA AL CONTROLADOR
    }
    // EL USUARIO NO CUENTA NI CON TOKEN NI CON COOKIE
    return res.status(401).json({ error: "No se proporciono un token" }); // ENVIA EL CODIGO DE STATUS Y MENSAJE CORRESPONDIENTE
}

// EXPORTAMOS LA FUNCION
module.exports = authenticate;