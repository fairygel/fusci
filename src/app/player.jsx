import Slider from '@react-native-community/slider';
import { SkipForward } from 'lucide-react-native';
import { Pause } from 'lucide-react-native';
import { SkipBack } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';

const thumbImage = require('../../assets/slider-thumb.png');

export default function Player() {
    return (
        <View style={styles.container}>
            <View style={styles.cover} />

            <View style={styles.songInfo}>
                <Text style={styles.songName}>
                    The best song even i listened before
                </Text>
                <Text style={styles.songDuration}>03:24</Text>
            </View>

            <View
                style={{ width: '100%', paddingHorizontal: 24, marginTop: 16 }}
            >
                <Slider
                    style={{ transform: [{ scaleY: 3 }] }}
                    minimumValue={0}
                    maximumValue={100}
                    value={56}
                    thumbImage={thumbImage}
                    minimumTrackTintColor="#fff"
                    maximumTrackTintColor="darkgrey"
                />
            </View>

            <View style={styles.controlButtons}>
                <SkipBack color={'white'} size={36} />
                <View style={styles.playButton}>
                    <Pause color={'black'} size={36} />
                </View>
                <SkipForward color={'white'} size={36} />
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
