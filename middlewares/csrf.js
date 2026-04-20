const Csrf = require("csrf"); // SE IMPORTA CSRF PARA GENERAR TOKENS UNICOS

// SE INSTANCIA CSRF
const proteccionCsrf = new Csrf();

// SE GENERA UN SECRETO PARA EL SERVIDOR
const secretoCsrf = proteccionCsrf.secretSync();

// SE EXPORTAN LAS VARIABLES
module.exports = { csrfProtection: proteccionCsrf, csrfSecret: secretoCsrf };