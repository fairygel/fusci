import Slider from '@react-native-community/slider';
import { SkipForward } from 'lucide-react-native';
import { Pause } from 'lucide-react-native';
import { SkipBack } from 'lucide-react-native';
import { Play } from 'lucide-react-native';
import { StyleSheet, Text, View, Pressable } from 'react-native';
import { useAudioPlaylistStatus } from 'expo-audio';
import playlist from '../lib/playlist';

const thumbImage = require('../../assets/slider-thumb.png');

export default function Player() {
    const playlistStatus = useAudioPlaylistStatus(playlist);

    const currentSong =
        playlistStatus.trackCount > 0
            ? (playlist.sources[playlistStatus.currentIndex] ?? null)
            : null;

    const lockScreenMetadata = (song) => ({
        title: song.name,
        albumTitle: 'All Songs',
    });

    const activateLockScreen = (song) => {
        playlist.setActiveForLockScreen(true, lockScreenMetadata(song), {
            showNextTrack: true,
            showPreviousTrack: true,
        });
    };

    const onPauseHandle = () => {
        playlist.pause();
    };

    const onPlayHandle = () => {
        if (currentSong) {
            activateLockScreen(currentSong);
        }
        playlist.play();
    };

    const onNextHandle = () => {
        playlist.next();
    };

    const onPrevHandle = () => {
        playlist.previous();
    };

    const pad = (value) => String(value).padStart(2, '0');

    const durationToString = (duration) => {
        const seconds = Math.floor(duration / 1000) % 60;
        const minutes = Math.floor(duration / 1000 / 60);

        return `${pad(minutes)}:${pad(seconds)}`;
    };

    return (
        <View style={styles.container}>
            <View style={styles.cover} />

            <View style={styles.songInfo}>
                <Text style={styles.songName}>
                    {currentSong?.name ?? 'Nothing playing'}
                </Text>
                <Text style={styles.songDuration}>
                    {durationToString((playlistStatus.duration ?? 0) * 1000)}
                </Text>
            </View>

            <View
                style={{ width: '100%', paddingHorizontal: 24, marginTop: 16 }}
            >
                <Slider
                    style={{ transform: [{ scaleY: 3 }] }}
                    minimumValue={0}
                    maximumValue={playlistStatus.duration || 1}
                    value={playlistStatus.currentTime}
                    onSlidingComplete={(value) => playlist.seekTo(value)}
                    thumbImage={thumbImage}
                    minimumTrackTintColor="#fff"
                    maximumTrackTintColor="darkgrey"
                />
            </View>

            <View style={styles.controlButtons}>
                <Pressable onPress={onPrevHandle}>
                    <SkipBack color={'white'} size={36} />
                </Pressable>
                <Pressable
                    onPress={
                        playlistStatus.playing ? onPauseHandle : onPlayHandle
                    }
                    style={styles.playButton}
                >
                    {playlistStatus.playing ? (
                        <Pause color={'black'} size={36} />
                    ) : (
                        <Play color={'black'} size={36} />
                    )}
                </Pressable>
                <Pressable onPress={onNextHandle}>
                    <SkipForward color={'white'} size={36} />
                </Pressable>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#000',
        flex: 1,
        alignItems: 'center',
    },
    cover: {
        backgroundColor: 'darkgrey',
        width: 280,
        height: 280,
        borderRadius: 24,
        marginTop: '40%',
    },
    controlButtons: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-evenly',
        width: '100%',
        marginTop: 80,
    },
    playButton: {
        backgroundColor: 'white',
        padding: 16,
        borderRadius: '50%',
    },
    songInfo: {
        flexDirection: 'row',
        width: '100%',
        paddingHorizontal: 36,
        marginTop: 86,
    },
    songDuration: {
        marginLeft: 'auto',
        color: 'darkgrey',
        fontSize: 20,
        alignSelf: 'flex-end',
    },
    songName: {
        color: 'white',
        fontSize: 20,
        width: '80%',
    },
});
