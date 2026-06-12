import { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import * as Haptics from 'expo-haptics';
import * as Location from 'expo-location';

type SessionStatus = 'idle' | 'running' | 'paused';

function haversineDistance(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
    Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(dLon / 2) *
    Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function formatTime(seconds: number) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return `${h > 0 ? h + ':' : ''}${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function SessionScreen() {
  const [status, setStatus] = useState<SessionStatus>('idle');
  const [duration, setDuration] = useState(0);
  const [distance, setDistance] = useState(0);
  const [speed, setSpeed] = useState(0);

  const timerRef = useRef<any>(null);
  const locationRef = useRef<any>(null);
  const lastPositionRef = useRef<any>(null);

  useEffect(() => {
    return () => {
      clearInterval(timerRef.current);
      locationRef.current?.remove();
    };
  }, []);

  const startSession = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    const { status: permStatus } = await Location.requestForegroundPermissionsAsync();
    if (permStatus !== 'granted') {
      alert('Location permission is required to track your session.');
      return;
    }

    setStatus('running');

    // Start timer
    timerRef.current = setInterval(() => {
      setDuration((prev) => prev + 1);
    }, 1000);

    // Start GPS
    locationRef.current = await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.High,
        timeInterval: 2000,
        distanceInterval: 5,
      },
      (location) => {
        const { latitude, longitude, speed: spd } = location.coords;
        setSpeed(spd ? parseFloat((spd * 3.6).toFixed(1)) : 0);

        if (lastPositionRef.current) {
          const d = haversineDistance(
            lastPositionRef.current.latitude,
            lastPositionRef.current.longitude,
            latitude,
            longitude
          );
          setDistance((prev) => prev + d);
        }
        lastPositionRef.current = { latitude, longitude };
      }
    );
  };

  const pauseSession = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setStatus('paused');
    clearInterval(timerRef.current);
    locationRef.current?.remove();
  };

  const resumeSession = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setStatus('running');

    timerRef.current = setInterval(() => {
      setDuration((prev) => prev + 1);
    }, 1000);

    locationRef.current = await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.High,
        timeInterval: 2000,
        distanceInterval: 5,
      },
      (location) => {
        const { latitude, longitude, speed: spd } = location.coords;
        setSpeed(spd ? parseFloat((spd * 3.6).toFixed(1)) : 0);

        if (lastPositionRef.current) {
          const d = haversineDistance(
            lastPositionRef.current.latitude,
            lastPositionRef.current.longitude,
            latitude,
            longitude
          );
          setDistance((prev) => prev + d);
        }
        lastPositionRef.current = { latitude, longitude };
      }
    );
  };

  const stopSession = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setStatus('idle');
    clearInterval(timerRef.current);
    locationRef.current?.remove();
    setDuration(0);
    setDistance(0);
    setSpeed(0);
    lastPositionRef.current = null;
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Session</Text>

      {/* Timer */}
      <View style={styles.timerContainer}>
        <Text style={styles.timerText}>{formatTime(duration)}</Text>
        <Text style={styles.timerLabel}>
          {status === 'idle' ? 'Ready' : status === 'running' ? 'Running' : 'Paused'}
        </Text>
      </View>

      {/* Stats */}
      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{distance.toFixed(2)}</Text>
          <Text style={styles.statLabel}>km</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{speed}</Text>
          <Text style={styles.statLabel}>km/h</Text>
        </View>
      </View>

      {/* Buttons */}
      <View style={styles.buttonsRow}>
        {status === 'idle' && (
          <TouchableOpacity style={styles.startButton} onPress={startSession}>
            <Text style={styles.startButtonText}>START</Text>
          </TouchableOpacity>
        )}

        {status === 'running' && (
          <>
            <TouchableOpacity style={styles.pauseButton} onPress={pauseSession}>
              <Text style={styles.buttonText}>PAUSE</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.stopButton} onPress={stopSession}>
              <Text style={styles.buttonText}>STOP</Text>
            </TouchableOpacity>
          </>
        )}

        {status === 'paused' && (
          <>
            <TouchableOpacity style={styles.startButton} onPress={resumeSession}>
              <Text style={styles.startButtonText}>RESUME</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.stopButton} onPress={stopSession}>
              <Text style={styles.buttonText}>STOP</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#ffffff',
    marginBottom: 40,
    letterSpacing: 2,
  },
  timerContainer: {
    backgroundColor: '#161616',
    borderRadius: 24,
    paddingVertical: 40,
    paddingHorizontal: 60,
    alignItems: 'center',
    marginBottom: 32,
    borderWidth: 1,
    borderColor: '#2a2a2a',
  },
  timerText: {
    fontSize: 56,
    fontWeight: '700',
    color: '#FF6B00',
    letterSpacing: 4,
  },
  timerLabel: {
    fontSize: 14,
    color: '#888888',
    marginTop: 8,
    letterSpacing: 2,
  },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: '#161616',
    borderRadius: 20,
    paddingVertical: 20,
    paddingHorizontal: 32,
    alignItems: 'center',
    marginBottom: 40,
    borderWidth: 1,
    borderColor: '#2a2a2a',
  },
  statItem: {
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  statValue: {
    fontSize: 28,
    fontWeight: '700',
    color: '#ffffff',
  },
  statLabel: {
    fontSize: 12,
    color: '#888888',
    marginTop: 4,
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: '#2a2a2a',
  },
  buttonsRow: {
    flexDirection: 'row',
    gap: 16,
  },
  startButton: {
    backgroundColor: '#FF6B00',
    paddingVertical: 18,
    paddingHorizontal: 60,
    borderRadius: 50,
  },
  startButtonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 2,
  },
  pauseButton: {
    backgroundColor: '#2a2a2a',
    paddingVertical: 18,
    paddingHorizontal: 32,
    borderRadius: 50,
  },
  stopButton: {
    backgroundColor: '#FF3B30',
    paddingVertical: 18,
    paddingHorizontal: 32,
    borderRadius: 50,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 2,
  },
});