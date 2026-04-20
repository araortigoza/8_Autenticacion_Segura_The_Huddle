const express = require("express");
const router = express.Router();
const authenticate = require("../middlewares/authenticate");
const reintentos = require("../middlewares/reintentos");
const controlador = require("../controladores/controlador");

// SE DEFINEN LAS FUTAS

router.post("/signUp", controlador.registrarUsuario);

router.post("/logIn", reintentos, controlador.iniciarSesion);

router.post("/logout", controlador.cerrarSesion);

router.get("/getData", authenticate, controlador.mostrarDashboard);

router.delete("/delete", authenticate, controlador.eliminarFila);

// SE EXPORTA ROUTER
module.exports = router;