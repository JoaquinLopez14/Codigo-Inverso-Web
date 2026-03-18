window.addEventListener('load', () => {
    const loader = document.getElementById('loader');
    const escenario = document.querySelector('.escenario');

    // Le damos un pequeño respiro de 500ms para que la transición sea suave
    setTimeout(() => {
        loader.style.opacity = '0';
        escenario.style.visibility = 'visible';

        setTimeout(() => loader.remove(), 500);
    }, 500);
});


const btnNext = document.getElementById('btn-next');
const btnPrev = document.getElementById('btn-prev');
const album = document.getElementById('album');
const paginas = document.querySelectorAll('.pagina');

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