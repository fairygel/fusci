import Slider from '@react-native-community/slider';
import { SkipForward } from 'lucide-react-native';
import { Pause } from 'lucide-react-native';
import { SkipBack } from 'lucide-react-native';
import { Play } from 'lucide-react-native';
import {
    StyleSheet,
    Text,
    View,
    Pressable,
    useWindowDimensions,
} from 'react-native';
import { useAudioPlaylistStatus } from 'expo-audio';
import { useRef } from 'react';
import playlist from '../lib/playlist';

const thumbImage = require('../../assets/slider-thumb.png');

export default function Player() {
    const playlistStatus = useAudioPlaylistStatus(playlist);

    const { width, height } = useWindowDimensions();

    const coverSize = Math.min(width * 0.72, height * 0.34, 320);

    const dragStartIndex = useRef(null);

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

    const onSlidingStart = () => {
        dragStartIndex.current = playlistStatus.currentIndex;
    };

    const onSlidingComplete = (value) => {
        const startIndex = dragStartIndex.current;
        dragStartIndex.current = null;

        if (startIndex !== null && startIndex !== playlistStatus.currentIndex) {
            return;
        }

        playlist.seekTo(value);
    };

    const pad = (value) => String(value).padStart(2, '0');

    const durationToString = (duration) => {
        const seconds = Math.floor(duration / 1000) % 60;
        const minutes = Math.floor(duration / 1000 / 60);

        return `${pad(minutes)}:${pad(seconds)}`;
    };

    return (
        <View style={styles.container}>
            <View
                style={[
                    styles.cover,
                    { width: coverSize, height: coverSize },
                ]}
            />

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
                    onSlidingStart={onSlidingStart}
                    onSlidingComplete={onSlidingComplete}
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
        justifyContent: 'center',
        paddingVertical: 24,
    },
    cover: {
        backgroundColor: 'darkgrey',
        borderRadius: 24,
    },
    controlButtons: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-evenly',
        width: '100%',
        marginTop: 40,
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
        marginTop: 32,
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
        flex: 1,
        marginRight: 12,
    },
});
