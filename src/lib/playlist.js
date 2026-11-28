import { createAudioPlaylist } from 'expo-audio';

function getPlaylist() {
    if (!globalThis.__audioPlaylist) {
        globalThis.__audioPlaylist = createAudioPlaylist({ sources: [], loop: 'none' });
    }

    return globalThis.__audioPlaylist;
}

export default getPlaylist();
