import { LinearGradient } from 'expo-linear-gradient';
import { Image, StyleSheet, View } from 'react-native';
import StepTracker from '../components/StepTracker';

export default function HomeScreen() {
  return (
    <LinearGradient colors={["#0a0a0a", "#1a1a2e"]} style={styles.container}>
      <View style={styles.header}>
        <Image
          source={require('../../assets/images/FitTrack_logo.png')}
          style={styles.logo}
          accessibilityLabel="App logo"
        />
      </View>
      <View style={styles.trackerContainer}>
        <StepTracker />
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: 55,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  logo: {
    width: 200,
    height: 152,
    resizeMode: 'contain',
  },
  trackerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingTop: 30,
  },
});