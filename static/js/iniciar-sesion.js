const submitBtn = document.getElementById("submit-btn");
submitBtn.addEventListener("click", async (e) => {
    e.preventDefault(); // SE INDICA QUE NO RECARGUE LA PAGINA
    // SE EXTRAEN TODOS LOS DATOS DEL FORMULARIO
    const email = document.getElementById("email").value;
    const contrasena = document.getElementById("contrasena").value;
    const tipoSesion = document.getElementById("tipo-sesion").value;
    
    // SE PREPARA TODO Y SE ENVIA UNA REQUEST A LA RUTA INDICADA
    const response = await fetch("/logging/logIn", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, contrasena, tipoSesion }),
    });

    // SI TODO SALE BIEN
    if (response.ok) {
        const data = await response.json(); // SE EXTRAE LA RESPUESTA DEL SERVIDOR

        // SI EXISTE UN TOKEN
        if (data.token) {
            sessionStorage.setItem("token", data.token); // SE GUARDA EL TOKEN
        }

        window.location.href = "/dashboard.html"; // SI TODO SALE BIEN REDIRIGIMOS AL DASHBOARD
    // SI ALGO FALLO
    } else {
        const data = await response.json(); // SE EXTRAE LA RESPUESTA DEL SERVIDOR
        alert(data.error || "Algo salio mal"); // SE MUESTRA MENSAJE AVISANDO DEL ERROR
    }
});