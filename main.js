// --- CONFIGURACIÓN DE AUDIO ---
const musicaFondo = new Audio('./Public/Sounds/bgAudio.m4a');
musicaFondo.loop = true;
musicaFondo.volume = 0.3;

const btnPlayPause = document.getElementById('btn-playpause');
const btnMute = document.getElementById('btn-mute');
const sliderVol = document.getElementById('slider-vol');

window.addEventListener('load', () => {
    const loader = document.getElementById('loader');
    const escenario = document.querySelector('.escenario');
    const btnEntrar = document.getElementById('btn-entrar');
    const videoFondo = document.getElementById('bg-video');

    // Función que habilita el botón cuando todo está listo
    const habilitarEntrada = () => {
        btnEntrar.style.display = 'block'; // Mostramos el botón
    };

    if (!videoFondo || videoFondo.readyState >= 3) {
        habilitarEntrada();
    } else {
        videoFondo.addEventListener('canplaythrough', habilitarEntrada, { once: true });
    }

    btnEntrar.addEventListener('click', () => {
        musicaFondo.play().catch(e => console.log("Audio bloqueado:", e));

        loader.style.opacity = '0';
        escenario.style.visibility = 'visible';
        setTimeout(() => loader.remove(), 500);
    });
});

// --- LÓGICA DEL REPRODUCTOR FLOTANTE ---

// Play / Pause
btnPlayPause.addEventListener('click', () => {
    if (musicaFondo.paused) {
        musicaFondo.play();
        btnPlayPause.textContent = '⏸️'; // Cambiamos a pausa
    } else {
        musicaFondo.pause();
        btnPlayPause.textContent = '▶️'; // Cambiamos a play
    }
});

// Mute
btnMute.addEventListener('click', () => {
    musicaFondo.muted = !musicaFondo.muted;
    btnMute.textContent = musicaFondo.muted ? '🔇' : '🔊';
});

// Volumen
sliderVol.addEventListener('input', (e) => {
    musicaFondo.volume = e.target.value;
});

const btnNext = document.getElementById('btn-next');
const btnPrev = document.getElementById('btn-prev');
const album = document.getElementById('album');
const paginas = document.querySelectorAll('.pagina');

const nextPage = new Audio('./Public/Sounds/NextPage.m4a');
const prevPage = new Audio('./Public/Sounds/PrevPage.m4a');

nextPage.volume = 0.4;
prevPage.volume = 0.4;

let paginaActual = 0;
const totalPaginas = paginas.length;

let moviendo = false;

function organizarCapas() {
    paginas.forEach((hoja, indice) => {
        if (indice < paginaActual) {
            // Páginas que ya pasaron (a la izquierda): z-index bajo
            hoja.style.zIndex = indice;
        } else if (indice === paginaActual) {
            // La página que estamos viendo actualmente: z-index alto
            hoja.style.zIndex = 100;
        } else {
            // Páginas que faltan (a la derecha): z-index inverso para que no se pisen
            hoja.style.zIndex = totalPaginas - indice;
        }
    });
}

organizarCapas();

btnNext.addEventListener('click', () => {
    if (moviendo || paginaActual >= totalPaginas) return;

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

function actualizarBotones() {
    btnNext.style.display = (paginaActual === totalPaginas) ? 'none' : 'block';
    btnPrev.style.display = (paginaActual === 0) ? 'none' : 'block';
}

/* --- NAVEGACIÓN TÁCTIL MÓVIL */
document.body.addEventListener('click', (e) => {
    // Ignorar si estamos en PC
    if (e.target.closest('.flecha') || e.target.closest('.panel-musica') || document.getElementById('loader')) return;
    if (window.innerWidth > 768) return; // Solo ejecutar en celulares

    const mitadPantalla = window.innerWidth / 2;
    const toqueDerecha = e.clientX > mitadPantalla;

    if (toqueDerecha) {
        if (paginaActual === 0) {
            // PORTADA: Abrimos el libro y enfocamos la página Izquierda
            btnNext.click();
            album.classList.add('mobile-izq');
        }
        else if (paginaActual < totalPaginas) {
            // ADENTRO DEL LIBRO:
            if (album.classList.contains('mobile-izq')) {
                // Si vemos la Izquierda -> Solo movemos la cámara a la Derecha
                album.classList.remove('mobile-izq');
                album.classList.add('mobile-der');
            } else {
                // Si vemos la Derecha -> Giramos hoja y enfocamos la nueva Izquierda
                btnNext.click();
                album.classList.remove('mobile-der');
                if (paginaActual < totalPaginas) {
                    album.classList.add('mobile-izq');
                }
            }
        }
    } else {
        // --- QUEREMOS RETROCEDER ---
        if (paginaActual === totalPaginas) {
            // CONTRATAPA: Volvemos al interior y enfocamos la página Derecha
            btnPrev.click();
            album.classList.add('mobile-der');
        }
        else if (paginaActual > 0) {
            // ADENTRO DEL LIBRO:
            if (album.classList.contains('mobile-der')) {
                // Si vemos la Derecha -> Solo movemos la cámara a la Izquierda
                album.classList.remove('mobile-der');
                album.classList.add('mobile-izq');
            } else {
                // Si vemos la Izquierda -> Cerramos hoja y enfocamos el lado Derecho anterior
                btnPrev.click();
                album.classList.remove('mobile-izq');
                if (paginaActual > 0) {
                    album.classList.add('mobile-der');
                }
            }
        }
    }
});