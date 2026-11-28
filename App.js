import { StatusBar } from 'expo-status-bar';
import {
    FlatList,
    StyleSheet,
    Text,
    TextInput,
    View,
    Pressable,
} from 'react-native';
import {
    Search,
    EllipsisVertical,
    SkipBack,
    SkipForward,
    Pause,
    Play,
} from 'lucide-react-native';
import { useEffect, useState } from 'react';
import {
    AssetField,
    MediaType,
    Query,
    requestPermissionsAsync,
} from 'expo-media-library';
import player from './src/lib/player';
import { useAudioPlayerStatus } from 'expo-audio';

export default function App() {
    const playerStatus = useAudioPlayerStatus(player);

    const [songs, setSongs] = useState([]);

    const [searchQuery, setSearchQuery] = useState('');

    const q = searchQuery.trim().toLowerCase();

    const visibleSongs = q
        ? songs.filter((s) => s.name.toLowerCase().includes(q))
        : songs;

    const [isLoading, setIsLoading] = useState(true);

    const [currentSongId, setCurrentSongId] = useState(null);

    const currentSong = currentSongId
        ? (songs.find((s) => s.id === currentSongId) ?? null)
        : null;

    useEffect(() => {
        const loadSongs = async () => {
            setIsLoading(true);
            const { status } = await requestPermissionsAsync(false, ['audio']);

            if (status !== 'granted' && status !== 'limited') {
                setIsLoading(false);
                return;
            }

            const list = await new Query()
                .eq(AssetField.MEDIA_TYPE, MediaType.AUDIO)
                .exeForMetadata();

            const songList = list.map((item) => {
                {
                    return {
                        id: item.id,
                        name: item.filename?.replace(/\.[^.]+$/, '') ?? '',
                        duration: item.duration,
                        uri: item.id,
                    };
                }
            });

            setSongs(songList);
            setIsLoading(false);
        };

        loadSongs();
    }, []);

    const pad = (value) => String(value).padStart(2, '0');

    const durationToString = (duration) => {
        const seconds = Math.floor(duration / 1000) % 60;
        const minutes = Math.floor(duration / 1000 / 60);

        return `${pad(minutes)}:${pad(seconds)}`;
    };

    const replaceTrack = (song) => {
        if (!song?.uri) return;
        setCurrentSongId(song.id);
        player.replace(song.uri);
        player.play();
    };

    const totalDuration = () => {
        const totalDuration = songs.reduce(
            (sum, song) => sum + (song.duration ?? 0),
            0,
        );

        const hours = Math.floor(totalDuration / 1000 / 60 / 60);
        const minutes = Math.floor(totalDuration / 1000 / 60);

        return (hours !== 0 ? hours + 'h ' : '') + minutes + 'm';
    };

    const onPauseHandle = () => {
        player.pause();
    };

    const onPlayHandle = () => {
        player.play();
    };

    const stopPlaying = () => {
        player.pause();
        setCurrentSongId(null);
    };

    const onNextHandle = () => {
        const idx = songs.findIndex((song) => song.id === currentSongId);
        if (idx === -1 || idx === songs.length - 1) {
            stopPlaying();
        } else {
            replaceTrack(songs[idx + 1]);
        }
    };

    const onPrevHandle = () => {
        const idx = songs.findIndex((song) => song.id === currentSongId);
        if (idx <= 0) return;
        replaceTrack(songs[idx - 1]);
    };

    return (
        <View style={styles.container}>
            <StatusBar style="light" />
            <View style={styles.header}>
                <Text style={styles.playlistName}>All Songs</Text>
                <Text style={styles.playlistInfo}>
                    {songs.length} songs, {totalDuration()}
                </Text>
            </View>
            <View style={styles.searchWrapper}>
                <View style={styles.searchContainer}>
                    <Search size={16} />
                    <TextInput
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                        style={styles.search}
                        placeholder="Songs, Authors..."
                    />
                </View>
            </View>
            {isLoading ? (
                <View style={styles.emptyState}>
                    <Text style={styles.emptyStateText}>Loading...</Text>
                </View>
            ) : songs.length === 0 ? (
                <View style={styles.emptyState}>
                    <Text style={styles.emptyStateText}>No songs found</Text>
                </View>
            ) : null}
            <FlatList
                style={styles.songList}
                contentContainerStyle={styles.songListContent}
                data={visibleSongs}
                keyExtractor={(song) => song.id}
                renderItem={({ item: song }) => (
                    <Pressable
                        style={[
                            styles.songContainer,
                            currentSongId === song.id
                                ? styles.playing
                                : styles.notPlaying,
                        ]}
                        onPress={() => replaceTrack(song)}
                    >
                        <View style={styles.albumCover} />
                        <View style={styles.songInfo}>
                            <Text style={styles.songName}>{song.name}</Text>
                            <Text style={styles.songDuration}>
                                {durationToString(song.duration)}
                            </Text>
                        </View>
                        <EllipsisVertical />
                    </Pressable>
                )}
            />

            {currentSong && (
                <View style={[styles.currentlyPlayingContainer]}>
                    <View style={styles.albumCover} />
                    <View style={styles.songInfo}>
                        <Text style={styles.songName}>{currentSong.name}</Text>
                        <Text style={styles.songDuration}>
                            {durationToString(currentSong.duration)}
                        </Text>
                    </View>
                    <View style={styles.songControl}>
                        <Pressable onPress={onPrevHandle}>
                            <SkipBack />
                        </Pressable>
                        {playerStatus.playing ? (
                            <Pressable onPress={onPauseHandle}>
                                <Pause />
                            </Pressable>
                        ) : (
                            <Pressable onPress={onPlayHandle}>
                                <Play />
                            </Pressable>
                        )}
                        <Pressable onPress={onNextHandle}>
                            <SkipForward />
                        </Pressable>
                    </View>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000',
        alignItems: 'center',
    },
    header: {
        marginTop: 24,
        padding: 16,
        alignItems: 'flex-start',
        width: '100%',
        gap: 8,
    },
    playlistName: {
        color: '#fff',
        fontSize: 24,
    },
    playlistInfo: {
        color: 'darkgrey',
        fontSize: 14,
    },
    searchWrapper: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginHorizontal: 16,
        gap: 16,
    },
    searchContainer: {
        backgroundColor: 'white',
        flexDirection: 'row',
        height: 42,
        borderRadius: 16,
        alignItems: 'center',
        paddingHorizontal: 8,
        flex: 1,
    },
    search: {
        flex: 1,
    },
    addFolderButton: {
        height: 42,
        width: 42,
        backgroundColor: 'white',
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    songList: {
        marginVertical: 24,
        marginHorizontal: 16,
        alignSelf: 'stretch',
        flex: 1,
    },
    emptyState: {
        alignSelf: 'stretch',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
    },
    emptyStateText: {
        color: 'darkgrey',
        fontSize: 14,
    },
    songListContent: {
        gap: 8,
        paddingBottom: 110,
    },
    songContainer: {
        flexDirection: 'row',
        gap: 8,
        alignItems: 'center',
        width: '100%',
        borderRadius: 16,
        padding: 8,
    },
    playing: {
        backgroundColor: 'green',
    },
    notPlaying: {
        backgroundColor: 'white',
    },
    currentlyPlayingContainer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        paddingBottom: 32,
        padding: 16,
        flexDirection: 'row',
        alignItems: 'center',
        borderTopEndRadius: 24,
        borderTopLeftRadius: 24,
        backgroundColor: 'white',
        gap: 8,
    },
    songControl: {
        flexDirection: 'row',
        gap: 16,
        marginRight: 16,
    },
    albumCover: {
        backgroundColor: 'darkgrey',
        width: 40,
        height: 40,
        borderRadius: 8,
    },
    songInfo: {
        gap: 4,
        flex: 1,
    },
    songName: {
        color: '#000',
        fontSize: 16,
    },
    songDuration: {
        color: 'darkgrey',
        fontSize: 12,
    },
});
