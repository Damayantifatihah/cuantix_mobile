
import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  Image,
  StyleSheet,
  Text,
  View,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as SplashScreen from 'expo-splash-screen';

interface CuantixSplashScreenProps {
  onComplete: () => void;
}

export function CuantixSplashScreen({
  onComplete,
}: CuantixSplashScreenProps) {
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.88)).current;
  const loading = useRef(new Animated.Value(0)).current;
  const completed = useRef(false);

  useEffect(() => {
    SplashScreen.hideAsync().catch(() => {});

    const entranceAnimation = Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 1100,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.spring(scale, {
        toValue: 1,
        damping: 16,
        stiffness: 75,
        useNativeDriver: true,
      }),
    ]);

    const loadingAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(loading, {
          toValue: 1,
          duration: 850,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: false,
        }),
        Animated.timing(loading, {
          toValue: 0,
          duration: 850,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: false,
        }),
      ]),
    );

    entranceAnimation.start();
    loadingAnimation.start();

    const timeout = setTimeout(() => {
      if (!completed.current) {
        completed.current = true;
        onComplete();
      }
    }, 2800);

    return () => {
      clearTimeout(timeout);
      entranceAnimation.stop();
      loadingAnimation.stop();
    };
  }, [onComplete, opacity, scale, loading]);

  const loadingWidth = loading.interpolate({
    inputRange: [0, 1],
    outputRange: ['25%', '100%'],
  });

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Ambient background */}
      <View style={styles.orbTop} />
      <View style={styles.orbBottom} />
      <View style={styles.orbCenter} />

      {/* Decorative curves */}
      <View style={styles.topDecoration}>
        <View style={styles.topCurvePink} />
        <View style={styles.topCurvePurple} />
      </View>

      <View style={styles.bottomDecoration}>
        <View style={styles.bottomCurvePurple} />
        <View style={styles.bottomCurvePink} />
      </View>

      {/* Main branding */}
      <Animated.View
        style={[
          styles.centerContent,
          {
            opacity,
            transform: [{ scale }],
          },
        ]}
      >
        <Image
          source={require('@/assets/images/logo-cuantix.png')}
          style={styles.logo}
          resizeMode="contain"
        />

        <Text style={styles.tagline}>
          MAKE EVERY MOMENT COUNT
        </Text>

        <View style={styles.brandAccent}>
          <View style={styles.accentPink} />
          <View style={styles.accentViolet} />
          <View style={styles.accentIndigo} />
        </View>
      </Animated.View>

      {/* Loading */}
      <View style={styles.bottomContent}>
        <View style={styles.loadingTrack}>
          <Animated.View
            style={[
              styles.loadingBar,
              { width: loadingWidth },
            ]}
          />
        </View>

        <Text style={styles.bottomCaption}>
          YOUR NEXT EXPERIENCE STARTS HERE
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0B0710',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },

  orbTop: {
    position: 'absolute',
    width: 340,
    height: 340,
    borderRadius: 170,
    top: -220,
    left: -150,
    backgroundColor: '#941D5D',
    opacity: 0.16,
  },

  orbBottom: {
    position: 'absolute',
    width: 390,
    height: 390,
    borderRadius: 195,
    bottom: -250,
    right: -190,
    backgroundColor: '#3A176D',
    opacity: 0.25,
  },

  orbCenter: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: '#521D54',
    opacity: 0.07,
  },

  topDecoration: {
    position: 'absolute',
    top: 115,
    right: -65,
    width: 230,
    transform: [{ rotate: '-38deg' }],
  },

  topCurvePink: {
    height: 2,
    backgroundColor: '#D93687',
    opacity: 0.45,
    marginBottom: 12,
  },

  topCurvePurple: {
    height: 1,
    backgroundColor: '#703BA4',
    opacity: 0.5,
  },

  bottomDecoration: {
    position: 'absolute',
    bottom: 145,
    left: -70,
    width: 240,
    transform: [{ rotate: '-30deg' }],
  },

  bottomCurvePurple: {
    height: 1,
    backgroundColor: '#57318C',
    opacity: 0.5,
    marginBottom: 12,
  },

  bottomCurvePink: {
    height: 2,
    backgroundColor: '#B82F79',
    opacity: 0.3,
  },

  centerContent: {
    width: '100%',
    alignItems: 'center',
    paddingHorizontal: 24,
  },

  logo: {
    width: 310,
    height: 145,
    maxWidth: '100%',
  },

  tagline: {
    color: '#C9B9D0',
    fontSize: 10,
    letterSpacing: 3.5,
    fontWeight: '600',
    marginTop: 12,
    textAlign: 'center',
  },

  brandAccent: {
    flexDirection: 'row',
    width: 46,
    height: 3,
    borderRadius: 3,
    overflow: 'hidden',
    marginTop: 26,
  },

  accentPink: {
    flex: 1,
    backgroundColor: '#E23E91',
  },

  accentViolet: {
    flex: 1,
    backgroundColor: '#9639B9',
  },

  accentIndigo: {
    flex: 1,
    backgroundColor: '#4B2B91',
  },

  bottomContent: {
    position: 'absolute',
    bottom: 65,
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: 30,
  },

  loadingTrack: {
    width: 105,
    height: 3,
    backgroundColor: '#27182E',
    borderRadius: 3,
    overflow: 'hidden',
  },

  loadingBar: {
    height: 3,
    backgroundColor: '#D63D8B',
    borderRadius: 3,
  },

  bottomCaption: {
    marginTop: 17,
    color: '#786880',
    fontSize: 8,
    letterSpacing: 2,
    textAlign: 'center',
  },
});
