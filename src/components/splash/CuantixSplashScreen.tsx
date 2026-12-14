import * as SplashScreen from 'expo-splash-screen';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  Image,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const COLORS = {
  background: '#FDFBFD',
  purple: '#7C3AED',
  pink: '#E91E8C',
  deep: '#2D1065',
  muted: '#6B5B8C',
  faint: '#9A92AD',
  track: '#EFE7FA',
};

const TOTAL_DURATION = 2800;
const FADE_OUT_DURATION = 330;

interface CuantixSplashScreenProps {
  onComplete: () => void;
}

export function CuantixSplashScreen({ onComplete }: CuantixSplashScreenProps) {
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const screenOpacity = useRef(new Animated.Value(1)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const logoScale = useRef(new Animated.Value(0.85)).current;
  const taglineOpacity = useRef(new Animated.Value(0)).current;
  const taglineShift = useRef(new Animated.Value(14)).current;
  const bottomOpacity = useRef(new Animated.Value(0)).current;
  const progress = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    SplashScreen.hideAsync().catch(() => {});

    const entrance = Animated.parallel([
      Animated.timing(logoOpacity, {
        toValue: 1,
        duration: 800,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.spring(logoScale, {
        toValue: 1,
        damping: 14,
        stiffness: 90,
        useNativeDriver: true,
      }),
      Animated.sequence([
        Animated.delay(350),
        Animated.parallel([
          Animated.timing(taglineOpacity, {
            toValue: 1,
            duration: 600,
            useNativeDriver: true,
          }),
          Animated.timing(taglineShift, {
            toValue: 0,
            duration: 600,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
        ]),
      ]),
      Animated.sequence([
        Animated.delay(600),
        Animated.timing(bottomOpacity, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
      ]),
    ]);

    const fill = Animated.timing(progress, {
      toValue: 1,
      duration: TOTAL_DURATION - 400,
      easing: Easing.inOut(Easing.cubic),
      useNativeDriver: false,
    });

    const ring = Animated.loop(
      Animated.timing(pulse, {
        toValue: 1,
        duration: 1800,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
    );

    const fadeOut = Animated.sequence([
      Animated.delay(TOTAL_DURATION - FADE_OUT_DURATION),
      Animated.timing(screenOpacity, {
        toValue: 0,
        duration: FADE_OUT_DURATION,
        useNativeDriver: true,
      }),
    ]);

    entrance.start();
    fill.start();
    ring.start();
    fadeOut.start();

    const timeout = setTimeout(() => onCompleteRef.current(), TOTAL_DURATION);

    return () => {
      clearTimeout(timeout);
      entrance.stop();
      fill.stop();
      ring.stop();
      fadeOut.stop();
    };
  }, [
    bottomOpacity,
    logoOpacity,
    logoScale,
    progress,
    pulse,
    screenOpacity,
    taglineOpacity,
    taglineShift,
  ]);

  const progressWidth = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  const ringScale = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.5],
  });

  const ringOpacity = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.35, 0],
  });

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <Animated.View style={[styles.fill, { opacity: screenOpacity }]}>
        {/* Cahaya latar */}
        <LinearGradient
          colors={['rgba(233,30,140,0.20)', 'rgba(233,30,140,0)']}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={styles.glowTop}
        />
        <LinearGradient
          colors={['rgba(124,58,237,0)', 'rgba(124,58,237,0.22)']}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={styles.glowBottom}
        />

        {/* Logo dan tagline */}
        <View style={styles.center}>
          <View style={styles.logoArea}>
            <Animated.View
              style={[
                styles.ring,
                { opacity: ringOpacity, transform: [{ scale: ringScale }] },
              ]}
            />
            <Animated.View
              style={{
                opacity: logoOpacity,
                transform: [{ scale: logoScale }],
              }}
            >
              <Image
                source={require('@/assets/images/logo-cuantix.png')}
                style={styles.logo}
                resizeMode="contain"
              />
            </Animated.View>
          </View>

          <Animated.View
            style={{
              opacity: taglineOpacity,
              transform: [{ translateY: taglineShift }],
              alignItems: 'center',
            }}
          >
            <Text style={styles.tagline}>MAKE EVERY MOMENT COUNT</Text>
            <LinearGradient
              colors={[COLORS.purple, COLORS.pink]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.accent}
            />
          </Animated.View>
        </View>

        {/* Progres */}
        <Animated.View style={[styles.bottom, { opacity: bottomOpacity }]}>
          <View style={styles.track}>
            <Animated.View style={[styles.barWrap, { width: progressWidth }]}>
              <LinearGradient
                colors={[COLORS.purple, COLORS.pink]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.bar}
              />
            </Animated.View>
          </View>
          <Text style={styles.caption}>YOUR NEXT EXPERIENCE STARTS HERE</Text>
        </Animated.View>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  fill: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  glowTop: {
    position: 'absolute',
    top: -140,
    left: -90,
    width: 380,
    height: 380,
    borderRadius: 190,
  },
  glowBottom: {
    position: 'absolute',
    bottom: -160,
    right: -110,
    width: 420,
    height: 420,
    borderRadius: 210,
  },
  center: {
    width: '100%',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  logoArea: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 300,
    height: 150,
  },
  ring: {
    position: 'absolute',
    width: 190,
    height: 190,
    borderRadius: 95,
    borderWidth: 2,
    borderColor: COLORS.purple,
  },
  logo: {
    width: 260,
    height: 120,
  },
  tagline: {
    marginTop: 18,
    color: COLORS.muted,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 3,
    textAlign: 'center',
  },
  accent: {
    width: 52,
    height: 4,
    borderRadius: 2,
    marginTop: 18,
  },
  bottom: {
    position: 'absolute',
    bottom: 56,
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: 30,
  },
  track: {
    width: 140,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.track,
    overflow: 'hidden',
  },
  barWrap: {
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  bar: {
    flex: 1,
  },
  caption: {
    marginTop: 16,
    color: COLORS.faint,
    fontSize: 10,
    letterSpacing: 2,
    textAlign: 'center',
  },
});