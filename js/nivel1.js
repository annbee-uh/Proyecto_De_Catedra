(function (){
const nivel = {
    numero: 1,
    tamano: 2,
    carpeta: "img/nivel1/",
    siguiente: "nivel2.html"
};

// CAMBIO 1: si no hay jugador, regresa al menu.
if (!Progreso.puedeJugar(nivel.numero)) {
    window.location.href = "index.html";
}

const partida = {
    actual: 0,
    movimientos: 0,
    jugando: false,
    armado: false, 
    total: 0 //Modificación 6/12/2026 API
};

const sonidoFinal = new Audio("sonido/completadofinal.mp3")


let tablero = [];

function crearTablero(){
    tablero = [];
    for (let f = 0; f < nivel.tamano; f++){
        let fila = [];
        for(let c = 0; c < nivel.tamano; c++){
            fila.push(f * nivel.tamano + c);
        }
        tablero.push(fila);
    }
}

function crearPieza(numero){
    let pieza = document.createElement("img")
    pieza.className = "pieza";
    pieza.src = nivel.carpeta + "puzzle" + (partida.actual + 1) + "/pieza" + (numero + 1) +  ".png";
    pieza.alt = "Pieza " + (numero + 1);
    pieza.draggable = false;
    return pieza;
}

function dibujar(){
    let juego = document.getElementById("juego");
    juego.innerHTML= "";
    juego.style.gridTemplateColumns = "repeat(" + nivel.tamano + ", 1fr)";

    for (let f = 0; f < nivel.tamano; f++){
        for(let c = 0; c < nivel.tamano; c++){
            let pieza = crearPieza(tablero[f][c]);
                pieza.dataset.fila= f;
                pieza.dataset.columna = c;
                juego.appendChild(pieza);
            
        }
    }
}

function estaCompleto(){
    for (let f= 0; f < nivel.tamano; f++){
        for (let c = 0; c < nivel.tamano; c++){
            if( tablero[f][c] !== f*nivel.tamano + c){
                return false;
            }
        }
    }
    return true;
}

function intercambiar (a, b){
    let temporal = tablero[a.fila][a.columna];
    tablero[a.fila][a.columna] = tablero[b.fila][b.columna];
    tablero[b.fila][b.columna] = temporal;
}

function revolver(){
    for(let i = 0; i < nivel.tamano * 10; i++){
        let a = {
            fila: Math.floor(Math.random() * nivel.tamano),
            columna: Math.floor(Math.random() * nivel.tamano)
        }
        let b = {
            fila: Math.floor(Math.random() * nivel.tamano),
            columna: Math.floor(Math.random() * nivel.tamano)
        }
        intercambiar(a, b);
    }
    if (estaCompleto()){
        revolver();
    }
}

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
})



function ganar(){
    partida.jugando = false;
    partida.armado = true;

    let bolitas = document.querySelectorAll("#bolitas .numero");
    bolitas[partida.actual].classList.add("armado");
    bolitas[partida.actual].innerHTML = '<i class="bi bi-check-lg"></i>';

    let boton  = document.getElementById("revolver");
    if(partida.actual<4){
        // CAMBIO 2: guarda cual rompecabezas sigue y los movimientos totales (antes mandaba 0).
        Progreso.guardarRompecabezas(nivel.numero, partida.actual + 1, partida.total);
        boton.disabled = false;
        boton.textContent = "Siguiente";
        document.getElementById("textoMensaje").textContent = "¡Lo armaste!"; // CAMBIO 6: decia "armastes"
        bootstrap.Toast.getOrCreateInstance(document.getElementById("mensaje")).show();

    }else{
        sonidoFinal.play();
        // CAMBIO 3: guarda que el nivel 1 se completo y borra el avance a medias.
        Progreso.completarNivel(1);
        Progreso.borrarRompecabezas(nivel.numero);
        guardarPuntaje(); // CAMBIO 5: faltaba llamar a la API al completar el nivel
        boton.hidden = true;
        document.getElementById("irNivel2").hidden = false;
        document.getElementById("juego").hidden = true;
        document.getElementById("mosaico").hidden = false;
        document.getElementById("movimientos").textContent = "¡Felicidades, completaste el nivel!";
    }
}

function siguienteRompecabezas(){
    partida.actual++;
    partida.armado = false;
    document.getElementById("progreso").textContent = "Rompecabezas " + (partida.actual + 1) + " de 5";
    document.getElementById("revolver").textContent = "Revolver";

    let bolitas = document.querySelectorAll("#bolitas .numero");
    bolitas[partida.actual].disabled = false;
    bolitas[partida.actual].textContent = partida.actual + 1;

    crearTablero();
    dibujar()
}

let inicio  = null;

function alPresionar(evento) {
    if (!partida.jugando){
        return;
    }
    let pieza = evento.target.closest(".pieza");
    if (!pieza){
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
    if (!inicio){
        return;
    }
    let debajo = document.elementFromPoint(evento.clientX, evento.clientY);
    let destino = debajo ? debajo.closest(".pieza") : null;

    if(destino) {
        let fin = {
            fila: Number(destino.dataset.fila),
            columna: Number(destino.dataset.columna)
        };
        if(fin.fila !== inicio.fila || fin.columna !== inicio.columna){
            intercambiar(inicio, fin);
            partida.movimientos++;
            partida.total++; //Modificacion API 6/12/2026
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

// AGREGADO DEL API

const urlRanking = "https://6b14b5b6aa93651fbc35fec6.mockapi.io/api/v1/ranking";

// CAMBIO 7: una sola fila por jugador en el ranking, igual que en nivel 2 y 3.
// Si no tiene fila, la crea (POST). Si ahora hizo menos movimientos, la actualiza (PUT).
function guardarPuntaje(){
    const puntaje = {
        nombre: Progreso.obtenerJugador(), // CAMBIO 7: antes buscaba "jugador" y salia Anónimo
        movimientos: partida.total,
        nivel: nivel.numero
    };
    const opciones = {
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(puntaje)
    };

    fetch(urlRanking)
        .then(res => {
            if(!res.ok){
                throw new Error(res.status);
            }
            return res.json();
        })
        .then(datos => {
            let anterior = datos.find(dato => dato.nombre === puntaje.nombre && dato.nivel === puntaje.nivel);
            if (anterior == undefined) {
                opciones.method = "POST";
                return fetch(urlRanking, opciones);
            }
            if (puntaje.movimientos < anterior.movimientos) {
                opciones.method = "PUT";
                return fetch(urlRanking + "/" + anterior.id, opciones);
            }
        })
        .then(() => mostrarRanking())
        .catch(error => console.error(error));
}

function crearTexto(clase, texto){
    let parte = document.createElement("span")
    parte.className = clase;
    parte.textContent = texto;
    return parte;
}

function mostrarRanking(){
    fetch(urlRanking)
        .then(res => {
            if(!res.ok) {
                throw new Error(res.status);
            }
            return res.json();
        })
        .then(datos => {
         let mejores = datos.filter(dato => dato.nivel === nivel.numero);
         mejores.sort((a, b) => a.movimientos - b.movimientos);

         let lista = document.getElementById("listaRanking");
         lista.innerHTML = "";
         let medallas = ["🥇", "🥈", "🥉", "4", "5"];
         for(let i=0; i < mejores.length && i < 5; i++){
            let item = document.createElement("li");
            item.appendChild(crearTexto("medalla", medallas[i]));
            item.appendChild(crearTexto("avatar", mejores[i].nombre.charAt(0).toUpperCase()));
            item.appendChild(crearTexto("jugador", mejores[i].nombre));
            item.appendChild(crearTexto("puntos", mejores[i].movimientos + " mov."));
            lista.appendChild(item);         
         
         }
         document.getElementById("ranking").hidden = false;
        })
        .catch(error => console.error(error));
}

// CAMBIO 4: al abrir el nivel revisa si hay avance guardado.
// Si lo hay, marca con check los rompecabezas armados y empieza en el que sigue.
function restaurarAvance() {
    let guardado = Progreso.obtenerRompecabezas(nivel.numero);
    if (guardado.actual > 0 && guardado.actual < 5) {
        partida.actual = guardado.actual;
        partida.total = guardado.total; // CAMBIO 8: recupera los movimientos totales
        let bolitas = document.querySelectorAll("#bolitas .numero");
        for (let i = 0; i < guardado.actual; i++) {
            bolitas[i].classList.add("armado");
            bolitas[i].innerHTML = '<i class="bi bi-check-lg"></i>';
        }
        bolitas[guardado.actual].disabled = false;
        bolitas[guardado.actual].textContent = guardado.actual + 1;
        document.getElementById("progreso").textContent = "Rompecabezas " + (guardado.actual + 1) + " de 5";
    }
}

restaurarAvance(); // CAMBIO 4
crearTablero();
dibujar();
})();