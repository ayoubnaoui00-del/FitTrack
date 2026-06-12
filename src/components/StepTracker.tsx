import { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Pedometer } from 'expo-sensors';
import Svg, { Circle } from 'react-native-svg';
import { useStore } from '../store/useStore';

const GOAL = 10000;
const RADIUS = 100;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export default function StepTracker() {
  const steps = useStore((state) => state.steps);
  const setSteps = useStore((state) => state.setSteps);

  useEffect(() => {
    let subscription: any;

    Pedometer.isAvailableAsync().then((available) => {
      if (available) {
        subscription = Pedometer.watchStepCount((data) => {
          setSteps(data.steps);
        });
      }
    });

    return () => subscription?.remove();
  }, []);

  const progress = Math.min(steps / GOAL, 1);
  const strokeDashoffset = CIRCUMFERENCE * (1 - progress);
  const distance = (steps * 0.000762).toFixed(2);
  const calories = Math.round(steps * 0.04);

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Svg width={240} height={240} viewBox="0 0 240 240">
          <Circle
            cx="120" cy="120" r={RADIUS}
            stroke="#2a2a2a"
            strokeWidth="16"
            fill="transparent"
          />
          <Circle
            cx="120" cy="120" r={RADIUS}
            stroke="#FF6B00"
            strokeWidth="16"
            fill="transparent"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            rotation="-90"
            origin="120, 120"
          />
        </Svg>

        <View style={styles.textOverlay}>
          <Text style={styles.stepsText}>{steps.toLocaleString()}</Text>
          <Text style={styles.stepsLabel}>STEPS</Text>
          <View style={styles.goalBadge}>
            <Text style={styles.goalText}>Goal: {GOAL.toLocaleString()}</Text>
          </View>
        </View>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{distance}</Text>
          <Text style={styles.statLabel}>km</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{calories}</Text>
          <Text style={styles.statLabel}>kcal</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    backgroundColor: '#161616',
    borderRadius: 200,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#FF6B00',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  textOverlay: {
    position: 'absolute',
    alignItems: 'center',
  },
  stepsText: {
    fontSize: 42,
    fontWeight: '700',
    color: '#ffffff',
  },
  stepsLabel: {
    fontSize: 12,
    color: '#888888',
    letterSpacing: 3,
    marginTop: 2,
  },
  goalBadge: {
    marginTop: 8,
    backgroundColor: '#2a1500',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FF6B00',
  },
  goalText: { 
    color: '#FF6B00',
    fontSize: 12,
    fontWeight: '600',
  },
  statsRow: {
    flexDirection: 'row',
    marginTop: 32,
    backgroundColor: '#161616',
    borderRadius: 20,
    paddingVertical: 16,
    paddingHorizontal: 32,
    alignItems: 'center',
  },
  statItem: {
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  statValue: {
    fontSize: 22,
    fontWeight: '700',
    color: '#ffffff',
  },
  statLabel: {
    fontSize: 12,
    color: '#888888',
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: '#2a2a2a',
  },
});