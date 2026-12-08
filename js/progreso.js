const Progreso = {
    obtenerJugador: function () {
        return localStorage.getItem("jugadorActual");
    },

    guardarJugador: function (nombre) {
        localStorage.setItem("jugadorActual", nombre);
    },
     // CAMBIO: borra solo quien esta jugando, el progreso de cada nombre se queda.
    cerrarJugador: function () {
        localStorage.removeItem("jugadorActual");
    },

    obtenerNivelesCompletados: function () {
        let jugador = this.obtenerJugador();
        if (jugador == null) {
            return 0;
        }
        return Number(localStorage.getItem("progreso_" + jugador)) || 0;
    },

    completarNivel: function (numero) {
        let jugador = this.obtenerJugador();
        if (jugador == null) {
            return;
        }
        if (numero > this.obtenerNivelesCompletados()) {
            localStorage.setItem("progreso_" + jugador, numero);
        }
    },

    puedeJugar: function (numero) {
        return this.obtenerJugador() != null && numero <= this.obtenerNivelesCompletados() + 1;
    }, 

    //Devuelve en que rompecabezas iba el jugador y sus movimientos totales.
    // Si no hay nada guardado, devuelve que empieza desde cero.
    obtenerRompecabezas: function (numero) {
        let dato = localStorage.getItem("rompecabezas_" + this.obtenerJugador() + "_" + numero);
        if (dato == null) {
            return { actual: 0, total: 0 };
        }
        return JSON.parse(dato);
    },

    //Guarda el rompecabezas que sigue y los movimientos totales como JSON.
    guardarRompecabezas: function (numero, actual, total) {
        let dato = { actual: actual, total: total };
        localStorage.setItem("rompecabezas_" + this.obtenerJugador() + "_" + numero, JSON.stringify(dato));
    },

    //Borra el avance a medias cuando el nivel se completa.
    borrarRompecabezas: function (numero) {
        localStorage.removeItem("rompecabezas_" + this.obtenerJugador() + "_" + numero);
    }
};