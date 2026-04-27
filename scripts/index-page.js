import { createAudio, playAudioSafely, restartAndPlay } from './audio-utils.js';

const backgroundMusic = createAudio('./Public/Sounds/loop-f.m4a', { loop: true, volume: 0.7 });
const nextPageSound = createAudio('./Public/Sounds/NextPage.m4a', { volume: 0.1 });
const previousPageSound = createAudio('./Public/Sounds/PrevPage.m4a', { volume: 0.1 });

const elements = {
    loader: document.getElementById('loader'),
    loaderLogo: document.querySelector('.loader-logo'),
    loaderText: document.getElementById('loader-text'),
    loaderEntryButton: document.getElementById('loader-entry-button'),
    infoButton: document.getElementById('info-button'),
    datesButton: document.getElementById('dates-button'),
    stage: document.querySelector('.stage'),
    audioPanel: document.querySelector('.audio-panel'),
    playPauseButton: document.getElementById('play-pause-button'),
    playPauseIcon: document.getElementById('play-pause-icon'),
    nextButton: document.getElementById('next-button'),
    previousButton: document.getElementById('previous-button'),
    albumBook: document.getElementById('album-book'),
    albumPages: Array.from(document.querySelectorAll('.album-page')),
    infoSection: document.getElementById('info-section'),
    nextHint: document.getElementById('next-hint'),
    previousHint: document.getElementById('previous-hint')
};

const state = {
    currentPageIndex: 0,
    totalPages: elements.albumPages.length,
    isAnimating: false,
    isInfoMode: false,
    hasSeenNextHint: false,
    hasSeenPreviousHint: false,
    isPanLocked: false
};

/**
 * Updates the stacking order so the album pages overlap correctly.
 */
function organizePageLayers() {
    elements.albumPages.forEach((page, index) => {
        if (index < state.currentPageIndex) {
            page.style.zIndex = index;
        } else if (index === state.currentPageIndex) {
            page.style.zIndex = 100;
        } else {
            page.style.zIndex = state.totalPages - index;
        }
    });
}

/**
 * Keeps the desktop arrows in sync with the current mode and page.
 */
function updateNavigationButtons() {
    elements.nextButton.style.display = state.isInfoMode ? 'none' : 'block';
    elements.previousButton.style.display = (state.currentPageIndex === 0 || state.isInfoMode) ? 'none' : 'block';
}

/**
 * Makes a loader action clickable without changing the existing behavior.
 */
function showLoaderAction(actionElement) {
    if (actionElement) {
        actionElement.classList.add('is-visible-action');
    }
}

/**
 * Hides a loader action while keeping the fade animation intact.
 */
function hideLoaderAction(actionElement) {
    if (actionElement) {
        actionElement.classList.remove('is-visible-action');
        actionElement.classList.add('is-faded-out');
    }
}

/**
 * Reveals the stage and audio controls after the loader animation ends.
 */
function showStage() {
    elements.loader.style.opacity = '0';
    elements.stage.classList.add('is-visible');
    elements.audioPanel.style.display = 'flex';
}

/**
 * Handles the exit animation from the loader into the album view.
 */
function enterAlbumExperience() {
    playAudioSafely(backgroundMusic);

    elements.loaderText.classList.remove('is-loader-ready');
    elements.loaderText.classList.add('is-faded-out');

    hideLoaderAction(elements.infoButton);
    hideLoaderAction(elements.datesButton);

    elements.loaderLogo.classList.remove('is-loader-glowing');

    setTimeout(() => {
        elements.loaderLogo.classList.add('is-loader-exploding');
    }, 1);

    setTimeout(() => {
        showStage();
        setTimeout(() => elements.loader.remove(), 1000);
    }, 1000);
}

/**
 * Moves the UI into the information section from either entry point.
 */
function goToInfoSection(fromLoader = false) {
    state.isInfoMode = true;
    updateNavigationButtons();

    elements.nextHint.classList.add('is-hidden');
    elements.previousHint.classList.add('is-hidden');

    if (fromLoader) {
        playAudioSafely(backgroundMusic);
        showStage();
        setTimeout(() => elements.loader.remove(), 500);

        elements.albumBook.style.transition = 'none';
        elements.albumBook.classList.add('is-retired');
        elements.albumBook.offsetHeight;
        elements.albumBook.style.transition = '';

        elements.infoSection.classList.add('is-visible');
        return;
    }

    elements.albumBook.classList.add('is-retired');

    setTimeout(() => {
        elements.infoSection.classList.add('is-visible');
    }, 800);
}

/**
 * Updates the loader once its first fade transition completes.
 */
function handleLoaderReadyState() {
    if (!elements.loaderText.classList.contains('is-faded-out')) {
        return;
    }

    elements.loaderText.innerText = 'Booklet Digital';
    elements.loaderText.classList.add('is-loader-ready');
    elements.loaderText.classList.remove('is-faded-out');
    elements.loaderLogo.classList.add('is-loader-glowing');
    elements.loaderText.addEventListener('click', () => elements.loaderEntryButton.click());

    showLoaderAction(elements.infoButton);
    showLoaderAction(elements.datesButton);
}

/**
 * Starts the loader sequence once the page is fully loaded.
 */
function initializeLoader() {
    elements.loaderLogo.style.animation = 'none';
    elements.loaderText.classList.add('is-faded-out');

    elements.loaderText.addEventListener('transitionend', handleLoaderReadyState, { once: true });
    elements.loaderEntryButton.addEventListener('click', enterAlbumExperience);
}

/**
 * Toggles the floating audio player icon and playback state.
 */
function togglePlayback() {
    if (backgroundMusic.paused) {
        backgroundMusic.play();
        elements.playPauseIcon.src = 'Public/Utils/pause.png';
        return;
    }

    backgroundMusic.pause();
    elements.playPauseIcon.src = 'Public/Utils/play.png';
}

/**
 * Applies hint visibility updates the first time the user advances.
 */
function handleFirstForwardHint() {
    if (state.hasSeenNextHint) {
        return;
    }

    elements.nextHint.classList.add('is-hidden');
    state.hasSeenNextHint = true;

    if (!state.hasSeenPreviousHint) {
        elements.previousHint.classList.remove('is-hidden');
    }
}

/**
 * Applies hint visibility updates the first time the user goes back.
 */
function handleFirstBackwardHint() {
    if (state.hasSeenPreviousHint) {
        return;
    }

    elements.previousHint.classList.add('is-hidden');
    state.hasSeenPreviousHint = true;
}

/**
 * Moves the album forward by one page while preserving the original transitions.
 */
function goToNextPage() {
    if (state.isAnimating) {
        return;
    }

    if (state.currentPageIndex === state.totalPages) {
        goToInfoSection(false);
        return;
    }

    restartAndPlay(nextPageSound);

    state.isAnimating = true;
    const pageToOpen = elements.albumPages[state.currentPageIndex];

    if (state.currentPageIndex === 0) {
        elements.albumBook.classList.add('is-open');
    }

    if (state.currentPageIndex === state.totalPages - 1) {
        elements.albumBook.classList.remove('is-open');
        elements.albumBook.classList.add('is-back-closed');
    }

    handleFirstForwardHint();

    pageToOpen.style.zIndex = 1000;
    pageToOpen.classList.add('is-open');

    pageToOpen.addEventListener('transitionend', () => {
        state.currentPageIndex += 1;
        organizePageLayers();
        updateNavigationButtons();
        state.isAnimating = false;
    }, { once: true });
}

/**
 * Moves the album backward by one page while preserving the original transitions.
 */
function goToPreviousPage() {
    if (state.isAnimating || state.currentPageIndex <= 0) {
        return;
    }

    restartAndPlay(previousPageSound);

    state.isAnimating = true;
    state.currentPageIndex -= 1;

    const pageToClose = elements.albumPages[state.currentPageIndex];

    if (state.currentPageIndex === state.totalPages - 1) {
        elements.albumBook.classList.remove('is-back-closed');
        elements.albumBook.classList.add('is-open');
    }

    if (state.currentPageIndex === 0) {
        elements.albumBook.classList.remove('is-open');
    }

    handleFirstBackwardHint();

    pageToClose.style.zIndex = 1000;
    pageToClose.classList.remove('is-open');

    pageToClose.addEventListener('transitionend', () => {
        organizePageLayers();
        updateNavigationButtons();
        state.isAnimating = false;
    }, { once: true });
}

/**
 * Temporarily blocks mobile taps while the camera pans.
 */
function lockMobilePan() {
    state.isPanLocked = true;
    setTimeout(() => {
        state.isPanLocked = false;
    }, 600);
}

/**
 * Handles the original tap-to-pan mobile navigation behavior.
 */
function handleMobileTapNavigation(event) {
    if (
        event.target.closest('.navigation-arrow') ||
        event.target.closest('.audio-panel') ||
        document.getElementById('loader')
    ) {
        return;
    }

    if (window.innerWidth > 768 || state.isInfoMode || state.isAnimating || state.isPanLocked) {
        return;
    }

    const halfScreen = window.innerWidth / 2;
    const tappedRightSide = event.clientX > halfScreen;

    if (tappedRightSide) {
        if (state.currentPageIndex === 0) {
            elements.nextButton.click();
            elements.albumBook.classList.add('is-mobile-left');
            lockMobilePan();
        } else if (state.currentPageIndex < state.totalPages) {
            if (elements.albumBook.classList.contains('is-mobile-left')) {
                elements.albumBook.classList.remove('is-mobile-left');
                elements.albumBook.classList.add('is-mobile-right');
                lockMobilePan();
            } else {
                elements.nextButton.click();
                elements.albumBook.classList.remove('is-mobile-right');

                if (state.currentPageIndex < state.totalPages) {
                    elements.albumBook.classList.add('is-mobile-left');
                }
            }
        } else if (state.currentPageIndex === state.totalPages) {
            elements.nextButton.click();
        }

        return;
    }

    if (state.currentPageIndex === state.totalPages) {
        elements.previousButton.click();
        elements.albumBook.classList.add('is-mobile-right');
        lockMobilePan();
    } else if (state.currentPageIndex > 0) {
        if (elements.albumBook.classList.contains('is-mobile-right')) {
            elements.albumBook.classList.remove('is-mobile-right');
            elements.albumBook.classList.add('is-mobile-left');
            lockMobilePan();
        } else {
            elements.previousButton.click();
            elements.albumBook.classList.remove('is-mobile-left');

            if (state.currentPageIndex > 0) {
                elements.albumBook.classList.add('is-mobile-right');
            }
        }
    }
}

/**
 * Wires all user interactions after the shared state is ready.
 */
function bindEvents() {
    window.addEventListener('load', initializeLoader);
    elements.playPauseButton.addEventListener('click', togglePlayback);
    elements.infoButton.addEventListener('click', () => goToInfoSection(true));
    elements.datesButton.addEventListener('click', () => {
        window.location.href = 'fechas.html';
    });
    elements.nextButton.addEventListener('click', goToNextPage);
    elements.previousButton.addEventListener('click', goToPreviousPage);
    document.body.addEventListener('click', handleMobileTapNavigation);
}

organizePageLayers();
updateNavigationButtons();
bindEvents();
