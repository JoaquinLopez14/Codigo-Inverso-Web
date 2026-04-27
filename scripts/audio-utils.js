/**
 * Creates an audio instance
 */
export function createAudio(source, { loop = false, volume = 1 } = {}) {
    const audio = new Audio(source);
    audio.loop = loop;
    audio.volume = volume;
    return audio;
}

/**
 * Tries to play audio without interrupting the rest of the experience.
 */
export function playAudioSafely(audio) {
    return audio.play().catch((error) => console.log('Audio blocked:', error));
}

/**
 * Restarts a sound effect before playing it again.
 */
export function restartAndPlay(audio) {
    audio.currentTime = 0;
    audio.play();
}
