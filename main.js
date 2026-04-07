// --- CONFIGURACIÓN DE AUDIO ---
const musicaFondo = new Audio('./Public/Sounds/loop-f.m4a');
musicaFondo.loop = true;
musicaFondo.volume = 0.7;

const btnPlayPause = document.getElementById('btn-playpause');
const imgPlayPause = document.getElementById('img-playpause');

window.addEventListener('load', () => {
    const loader = document.getElementById('loader');
    const escenario = document.querySelector('.escenario');
    const btnEntrar = document.getElementById('btn-entrar');
    const panelMusica = document.querySelector('.panel-musica');

    btnEntrar.style.display = 'block';

    btnEntrar.addEventListener('click', () => {
        musicaFondo.play().catch(e => console.log("Audio bloqueado:", e));

        loader.style.opacity = '0';
        escenario.style.visibility = 'visible';
        panelMusica.style.display = 'flex';
        setTimeout(() => loader.remove(), 500);
    });
});

// --- LÓGICA DEL REPRODUCTOR FLOTANTE ---

// Play / Pause
btnPlayPause.addEventListener('click', () => {
    if (musicaFondo.paused) {
        musicaFondo.play();
        imgPlayPause.src = 'Public/Utils/pause.png';
    } else {
        musicaFondo.pause();
        imgPlayPause.src = 'Public/Utils/play.png';
    }
});

// --- VARIABLES DE NAVEGACIÓN ---
const btnNext = document.getElementById('btn-next');
const btnPrev = document.getElementById('btn-prev');
const album = document.getElementById('album');
const paginas = document.querySelectorAll('.pagina');
const btnVolverDisco = document.getElementById('btn-volver-disco'); // Atrapamos el nuevo botón

const nextPage = new Audio('./Public/Sounds/NextPage.m4a');
const prevPage = new Audio('./Public/Sounds/PrevPage.m4a');

nextPage.volume = 0.1;
prevPage.volume = 0.1;

let paginaActual = 0;
const totalPaginas = paginas.length;

let moviendo = false;
let modoInfo = false; // Nuestra bandera para saber si el disco desapareció

// --- FUNCIONES CORE ---
function organizarCapas() {
    paginas.forEach((hoja, indice) => {
        if (indice < paginaActual) {
            hoja.style.zIndex = indice;
        } else if (indice === paginaActual) {
            hoja.style.zIndex = 100;
        } else {
            hoja.style.zIndex = totalPaginas - indice;
        }
    });
}

organizarCapas();

function actualizarBotones() {
    // Si el disco desapareció, escondemos TODO
    btnNext.style.display = (modoInfo) ? 'none' : 'block';
    btnPrev.style.display = (paginaActual === 0 || modoInfo) ? 'none' : 'block';
}

const seccionInfo = document.getElementById('seccion-info');

// --- EVENTOS DE BOTONES ---
btnNext.addEventListener('click', () => {
    if (moviendo) return;

    //Si estamos en la contratapa y le dan a Siguiente
    if (paginaActual === totalPaginas) {
        modoInfo = true;
        actualizarBotones();

        album.classList.add('retirada');

        setTimeout(() => {
            btnVolverDisco.style.display = 'block';
            seccionInfo.style.display = 'flex';
        }, 800);

        return;
    }

    // --- COMPORTAMIENTO NORMAL DE PASAR PÁGINA ---
    nextPage.currentTime = 0;
    nextPage.play();

    moviendo = true;
    const hojaAVirar = paginas[paginaActual];

    if (paginaActual === 0) album.classList.add('abierto');
    if (paginaActual === totalPaginas - 1) {
        album.classList.remove('abierto');
        album.classList.add('cerrado-back');
    }

    hojaAVirar.style.zIndex = 1000;
    hojaAVirar.classList.add('abierta');

    hojaAVirar.addEventListener('transitionend', () => {
        paginaActual++;
        organizarCapas();
        actualizarBotones();
        moviendo = false;
    }, { once: true });
});

btnPrev.addEventListener('click', () => {
    if (moviendo || paginaActual <= 0) return;

    prevPage.currentTime = 0;
    prevPage.play();

    moviendo = true;
    paginaActual--;
    const hojaACerrar = paginas[paginaActual];

    if (paginaActual === totalPaginas - 1) {
        album.classList.remove('cerrado-back');
        album.classList.add('abierto');
    }
    if (paginaActual === 0) album.classList.remove('abierto');

    hojaACerrar.style.zIndex = 1000;
    hojaACerrar.classList.remove('abierta');

    hojaACerrar.addEventListener('transitionend', () => {
        organizarCapas();
        actualizarBotones();
        moviendo = false;
    }, { once: true });
});

// --- LÓGICA DE REINICIO ---
btnVolverDisco.addEventListener('click', () => {
    // 1. Desaparecemos el botón de volver
    btnVolverDisco.style.display = 'none';
    seccionInfo.style.display = 'none';

    // 2. Apagamos la bandera de Modo Info
    modoInfo = false;

    // 3. Reset del contador de páginas
    paginaActual = 0;

    // 4. Cerramos todas las hojas (las "viramos" de vuelta)
    paginas.forEach(p => p.classList.remove('abierta'));

    // 5. El álbum vuelve de las sombras
    // Le quitamos todas las clases que lo movieron o lo achicaron
    album.classList.remove('retirada', 'cerrado-back', 'abierto', 'mobile-izq', 'mobile-der');

    // 6. Recalculamos capas y botones como si fuera la primera vez
    organizarCapas();
    actualizarBotones();
});

/* --- NAVEGACIÓN TÁCTIL MÓVIL --- */
let paneoMoviendo = false;

document.body.addEventListener('click', (e) => {
    if (e.target.closest('.flecha') || e.target.closest('.panel-musica') || document.getElementById('loader')) return;
    if (window.innerWidth > 768) return;
    if (modoInfo) return;

    // SI LA PÁGINA O LA CÁMARA SE ESTÁN MOVIENDO, IGNORAMOS EL TOQUE
    if (moviendo || paneoMoviendo) return;

    const mitadPantalla = window.innerWidth / 2;
    const toqueDerecha = e.clientX > mitadPantalla;

    // Función que bloquea la pantalla táctil por 600ms mientras la cámara se mueve
    const bloquearPaneo = () => {
        paneoMoviendo = true;
        setTimeout(() => { paneoMoviendo = false; }, 600);
    };

    if (toqueDerecha) {
        if (paginaActual === 0) {
            btnNext.click();
            album.classList.add('mobile-izq');
            bloquearPaneo();
        }
        else if (paginaActual < totalPaginas) {
            if (album.classList.contains('mobile-izq')) {
                album.classList.remove('mobile-izq');
                album.classList.add('mobile-der');
                bloquearPaneo();
            } else {
                btnNext.click();
                album.classList.remove('mobile-der');
                if (paginaActual < totalPaginas) {
                    album.classList.add('mobile-izq');
                }
            }
        } else if (paginaActual === totalPaginas) {
            btnNext.click();
        }
    } else {
        if (paginaActual === totalPaginas) {
            btnPrev.click();
            album.classList.add('mobile-der');
            bloquearPaneo();
        }
        else if (paginaActual > 0) {
            if (album.classList.contains('mobile-der')) {
                album.classList.remove('mobile-der');
                album.classList.add('mobile-izq');
                bloquearPaneo();
            } else {
                btnPrev.click();
                album.classList.remove('mobile-izq');
                if (paginaActual > 0) {
                    album.classList.add('mobile-der');
                }
            }
        }
    }
});