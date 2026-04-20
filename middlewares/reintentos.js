const rateLimit = require("express-rate-limit"); // IMPORTAMOS express-rate-limit PARA CONTROLAR EL TRAFICO

// CONFUGURAMOS RATELIMIT
const limitadorReintentos = rateLimit({
    windowMs: 30 * 1000, // DEFINE UN TIEMPO PARA VOLVER A INTENTAR
    max: 3, // DEFINE EL MAXIMO DE INTENTOS
    message: { error: "Demasiados intentos, por favor esperá 30 segundos." }, // MUESTRA EL MENSAJE EN CASO DE SUPERAR EL NUMERO DE INTENTOS
    standardHeaders: true, // LE ENVIA AL NAVEGADOR LA CANTIDAD DE INTENTOS QUE LE QUEDA A TRAVES DE UN HEADER
    legacyHeaders: false, // DESACTIVA HEADERS VIEJOS
});

// EXPORTAMOS EL LIMITADOR DE INTENTOS
module.exports = limitadorReintentos;