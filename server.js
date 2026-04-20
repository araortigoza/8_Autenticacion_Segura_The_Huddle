const express = require("express"); // SE IMPORTA EL FRAMEWORK PRINCIPAL A UTILIZAR
const rutas = require("./routes/routes"); // SE TRAE LO QUE HAY EN EL ARCHIVO routes.js
const path = require("path"); // SE IMPORTA PATH PARA EL MANEJO DE LAS RUTAS DE CARPETAS
const cookieParser = require("cookie-parser"); // SE IMPORTA COOKIE-PARSER PARA QUE EL SERVIDOR LEA LAS COOKIES QUE VIENEN DEL NAVEGADOR
const { csrfProtection, csrfSecret } = require("./middlewares/csrf"); // SE TRAE LO QUE HAY EN EL ARCHIVO csfr.js
const helmet = require("helmet"); // SE IMPORTA HELMET

const app = express(); // SE INSTANCIA EXPRESS

app.use(helmet()); // SE INSTANCIA HELMET PARA LA SEGURIDAD ENTRE LA COMUNICACION USUARIO/SERVIDOR

// CAPA DE SEGURIDAD ADICIONAL CON CSP QUE ACEPTA SOLO ACEPTA CONTENIDO DE MI DOMINIO
app.use(helmet.contentSecurityPolicy({
    directives: {
        defaultSrc: ["'self'"], // REGLA POR DEFECTO PARA TODO (SAME-ORIGIN)
        scriptSrc: ["'self'"], // DEFINE DE DONDE SE PUEDE CARGAR Y EJECUTAR ARCHIVOS JAVASCRIPT (PROTECCION CONTRA XXS)
        styleSrc: ["'self'"], // CONTROLA LA HOJAS DE ESTILO (CSS)
        imgSrc: ["'self'"], // RESTRINGE DE DONDE PUEDEN VENIR IMAGENES
        frameAncestors: ["'none'"], // PROTECCION CONTRA CLICKJACKING
    }
}));

app.use(express.json()); // PREPARA AL SERVIDOR PARA RECIBIR FORMATO JSON
app.use(cookieParser()); // PERMITE AL SERVIDOR LEER LAS SESIONES COOKIE

// CONFIGURACIONES INTERNAS DEL SERVIDOR
app.use(express.static(path.join(__dirname, "vistas"))); 
app.use("/css", express.static(path.join(__dirname, "static", "css")));
app.use("/js", express.static(path.join(__dirname, "static", "js")));

// RUTA MOSTRANDO INDEX.HTML
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "vistas", "index.html"));
});

// DEFINE RUTAS
app.use("/logging", rutas);
app.use("/dashboard", rutas);

// RUTA PARA CREAR EL TOKEN ANTI CSRF
app.get("/csrf-token", (req, res) => {
    const token = csrfProtection.create(csrfSecret);
    res.json({ csrfToken: token });
});

// SE PONE EL SERVIDOR EN ESCUCHA
app.listen(5000, () => {
    console.log("Servidor corriendo en http://localhost:5000");
});