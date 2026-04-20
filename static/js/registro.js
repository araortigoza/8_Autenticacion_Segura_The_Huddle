const submitBtn = document.getElementById("submit-btn");
submitBtn.addEventListener("click", async (e) => {
    e.preventDefault();
    const email = document.getElementById("email").value;
    const contrasena = document.getElementById("contrasena").value;
    const confirmarContrasena = document.getElementById("confirmar-contrasena").value;

    if (contrasena !== confirmarContrasena) {
        alert("Las contrasenas no coinciden");
        return;
    }

    const response = await fetch("/logging/signUp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, contrasena }),
    });

    if (response.ok) {
        window.location.href = "/index.html";
    } else {
        const data = await response.json();
        alert(data.error || "Algo salio mal");
    }
});