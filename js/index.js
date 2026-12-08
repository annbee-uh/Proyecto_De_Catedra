(function () {
    const campoNombre = document.getElementById("nombre");
    const btnEntrar = document.getElementById("btnEntrar");
    const saludo = document.getElementById("saludo");
    const tarjetas = document.querySelectorAll(".tarjeta");

    function ponerIcono(contenedor, clase) {
        contenedor.textContent = "";
        let icono = document.createElement("i");
        icono.className = "bi " + clase;
        contenedor.appendChild(icono);
    }

    function actualizarTarjetas() {
        let completados = Progreso.obtenerNivelesCompletados();

        for (let i = 0; i < tarjetas.length; i++) {
            let tarjeta = tarjetas[i];
            let numero = Number(tarjeta.dataset.nivel);
            let icono = tarjeta.querySelector(".icono");
            let boton = tarjeta.querySelector("button");

            if (!Progreso.puedeJugar(numero)) {
                tarjeta.classList.add("bloqueada");
                ponerIcono(icono, "bi-lock-fill");
                boton.disabled = true;
                boton.textContent = numero == 1 ? "Jugar" : "Bloqueado";
                if (numero == 1) {
                    tarjeta.classList.remove("bloqueada");
                    icono.textContent = "1";
                }
            } else if (numero <= completados) {
                tarjeta.classList.remove("bloqueada");
                ponerIcono(icono, "bi-check-lg");
                boton.disabled = false;
                boton.textContent = "Repetir";
            } else {
                tarjeta.classList.remove("bloqueada");
                icono.textContent = numero;
                boton.disabled = false;
                boton.textContent = "Jugar";
            }
        }
    }

    function entrar() {
        let nombre = campoNombre.value.trim();
        if (nombre == "") {
            saludo.textContent = "Primero escribe tu nombre";
            campoNombre.focus();
            return;
        }
        Progreso.guardarJugador(nombre);
        mostrarSaludo();
        actualizarTarjetas();
    }

    function mostrarSaludo() {
        let jugador = Progreso.obtenerJugador();
        let completados = Progreso.obtenerNivelesCompletados();
        if (completados >= 3) {
            saludo.textContent = "¡Hola, " + jugador + "! Ya completaste los 3 niveles.";
        } else {
            saludo.textContent = "¡Hola, " + jugador + "! Llevas " + completados + " de 3 niveles.";
        }
    }

    for (let i = 0; i < tarjetas.length; i++) {
        let numero = Number(tarjetas[i].dataset.nivel);
        tarjetas[i].querySelector("button").addEventListener("click", function () {
            if (Progreso.puedeJugar(numero)) {
                window.location.href = "nivel" + numero + ".html";
            }
        });
    }

    btnEntrar.addEventListener("click", entrar);
    campoNombre.addEventListener("keydown", function (evento) {
        if (evento.key == "Enter") {
            entrar();
        }
    });

    if (Progreso.obtenerJugador() != null) {
        campoNombre.value = Progreso.obtenerJugador();
        mostrarSaludo();
    }
    actualizarTarjetas();
})();
