import { createAudioPlayer } from 'expo-audio';

function getPlayer() {
    if (!globalThis.__audioPlayer) {
        globalThis.__audioPlayer = createAudioPlayer();
    }

    return globalThis.__audioPlayer;
}

export function releasePlayer() {
    globalThis.__audioPlayer?.remove();
    globalThis.__audioPlayer = null;
}

export default getPlayer();
