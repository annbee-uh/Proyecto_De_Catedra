(function () {
//Objeto nivel, son valores fijos en mi nivel.
const nivel = {
    numero: 2,
    tamano: 3,
    carpeta: "img/nivel2/",
    siguiente: "nivel3.html"
};
//objeto partida, guarda el avance y el estado del juego mientras se juega.
const partida = {
    actual: 0,
    movimientos: 0,
    jugando: false,
    armado: false
};
const sonidoFinal = new Audio("sonido/completadofinal.mp3")
//se crea la variable que guardara la matriz de piezas.
let tablero = [];
//Se usa para crear la matriz en orden, con los npumeros de las piezas, c son las colummnas y f es la fila. 
function crearTablero() {
    tablero = [];
    for (let f = 0; f < nivel.tamano; f++) {
        let fila = [];
        for (let c = 0; c < nivel.tamano; c++) {
            fila.push(f * nivel.tamano + c);
        }
        tablero.push(fila);
    }
}
//Se usa para crear la pieza, segun la imagen o posicion que tenga.
function crearPieza(numero) {
    let pieza = document.createElement("img");
    pieza.className = "pieza";
    pieza.src = nivel.carpeta + "puzzle" + (partida.actual + 1) + "/pieza" + (numero + 1) + ".jpg";
    pieza.alt = "Pieza " + (numero + 1);
    pieza.draggable = false;
    return pieza;
}

function dibujar() {
    let juego = document.getElementById("juego");
    juego.innerHTML = "";
    juego.style.gridTemplateColumns = "repeat(" + nivel.tamano + ", 1fr)";

    for (let f = 0; f < nivel.tamano; f++) {
        for (let c = 0; c < nivel.tamano; c++) {
            let pieza = crearPieza(tablero[f][c]);
            pieza.dataset.fila = f;
            pieza.dataset.columna = c;
            juego.appendChild(pieza);
        }
    }
}

function estaCompleto() {
    for (let f = 0; f < nivel.tamano; f++) {
        for (let c = 0; c < nivel.tamano; c++) {
            if (tablero[f][c] !== f * nivel.tamano + c) {
                return false;
            }
        }
    }
    return true;
}

function intercambiar(a, b) {
    let temporal = tablero[a.fila][a.columna];
    tablero[a.fila][a.columna] = tablero[b.fila][b.columna];
    tablero[b.fila][b.columna] = temporal;
}

function revolver() {
    for (let i = 0; i < nivel.tamano * 10; i++) {
        let a = {
            fila: Math.floor(Math.random() * nivel.tamano),
            columna: Math.floor(Math.random() * nivel.tamano)
        };
        let b = {
            fila: Math.floor(Math.random() * nivel.tamano),
            columna: Math.floor(Math.random() * nivel.tamano)
        };
        intercambiar(a, b);
    }
    if (estaCompleto()) {
        revolver();
    }
}

function ganar() {
    if (!estaCompleto()) {
        return;
    }
    partida.jugando = false;
    partida.armado = true;

    let bolitas = document.querySelectorAll("#bolitas .numero");
    bolitas[partida.actual].classList.add("armado");
    bolitas[partida.actual].innerHTML = '<i class="bi bi-check-lg"></i>';

    let boton = document.getElementById("revolver");
    if (partida.actual < 4) {
        boton.disabled = false;
        boton.textContent = "Siguiente";
        document.getElementById("textoMensaje").textContent = "¡Lo armaste!";
        bootstrap.Toast.getOrCreateInstance(document.getElementById("mensaje")).show();
    } else {
        sonidoFinal.play();
        boton.hidden = true;
        document.getElementById("irNivel3").hidden = false;
        document.getElementById("juego").hidden = true;
        document.getElementById("mosaico").hidden = false;
        document.getElementById("movimientos").textContent = "¡Felicidades, completaste el nivel!";
    }
}

function siguienteRompecabezas() {
    partida.actual++;
    partida.armado = false;
    document.getElementById("progreso").textContent = "Rompecabezas " + (partida.actual + 1) + " de 5";
    document.getElementById("revolver").textContent = "Revolver";

    let bolitas = document.querySelectorAll("#bolitas .numero");
    bolitas[partida.actual].disabled = false;
    bolitas[partida.actual].textContent = partida.actual + 1;

    crearTablero();
    dibujar();
}

let inicio = null;

function alPresionar(evento) {
    if (!partida.jugando) {
        return;
    }
    let pieza = evento.target.closest(".pieza");
    if (!pieza) {
        return;
    }
    evento.preventDefault();
    pieza.classList.add("levantada");
    inicio = {
        fila: Number(pieza.dataset.fila),
        columna: Number(pieza.dataset.columna)
    };
}

function alSoltar(evento) {
    if (!inicio) {
        return;
    }
    let debajo = document.elementFromPoint(evento.clientX, evento.clientY);
    let destino = debajo ? debajo.closest(".pieza") : null;

    if (destino) {
        let fin = {
            fila: Number(destino.dataset.fila),
            columna: Number(destino.dataset.columna)
        };
        if (fin.fila !== inicio.fila || fin.columna !== inicio.columna) {
            intercambiar(inicio, fin);
            partida.movimientos++;
            document.getElementById("movimientos").textContent = "Movimientos: " + partida.movimientos;
        }
    }

    inicio = null;
    dibujar();

    if (estaCompleto()) {
        ganar();
    }
}

document.getElementById("juego").addEventListener("pointerdown", alPresionar);
document.addEventListener("pointerup", alSoltar);

document.getElementById("revolver").addEventListener("click", function () {
    if (partida.armado) {
        siguienteRompecabezas();
        return;
    }
    revolver();
    partida.jugando = true;
    partida.movimientos = 0;
    document.getElementById("movimientos").textContent = "Movimientos: 0";
    document.getElementById("revolver").disabled = true;
    dibujar();
});

crearTablero();
dibujar();
})();
