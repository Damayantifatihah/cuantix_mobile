
import { Image } from 'expo-image';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { CUANTIX_BRAND } from '@/constants/branding';

interface CuantixSplashScreenProps {
  onComplete: () => void;
}

const BAR_HEIGHTS = [24, 40, 68, 34, 82, 55, 31, 73, 46, 90, 38, 64, 27, 49, 20];

export function CuantixSplashScreen({
  onComplete,
}: CuantixSplashScreenProps) {
  const { width, height } = useWindowDimensions();
  const { colors, animation } = CUANTIX_BRAND;

  const started = useRef(false);
  const completed = useRef(false);
  const hidden = useRef(false);

  const compact = height < 720;

  const logoOpacity = useSharedValue(0);
  const logoScale = useSharedValue(0.8);
  const titleOpacity = useSharedValue(0);
  const titleY = useSharedValue(28);
  const visualOpacity = useSharedValue(0);
  const footerOpacity = useSharedValue(0);
  const rootOpacity = useSharedValue(1);
  const glowOpacity = useSharedValue(0);

  const finish = useCallback(() => {
    if (completed.current) return;
    completed.current = true;
    onComplete();
  }, [onComplete]);

  const hideNativeSplash = useCallback(() => {
    if (hidden.current) return;
    hidden.current = true;
    SplashScreen.hideAsync().catch(() => { });
  }, []);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    const ease = Easing.out(Easing.cubic);

    glowOpacity.value = withDelay(100, withTiming(1, { duration: 900 }));
    logoOpacity.value = withDelay(250, withTiming(1, { duration: 700, easing: ease }));
    logoScale.value = withDelay(250, withTiming(1, { duration: 850, easing: ease }));

    titleOpacity.value = withDelay(650, withTiming(1, { duration: 750, easing: ease }));
    titleY.value = withDelay(650, withTiming(0, { duration: 750, easing: ease }));

    visualOpacity.value = withDelay(850, withTiming(1, { duration: 900 }));
    footerOpacity.value = withDelay(1200, withTiming(1, { duration: 650 }));

    rootOpacity.value = withDelay(
      animation.exitDelayMs,
      withTiming(
        0,
        {
          duration: animation.exitDurationMs,
          easing: Easing.inOut(Easing.cubic),
        },
        (finished) => {
          'worklet';
          if (finished) scheduleOnRN(finish);
        },
      ),
    );

    const timer = setTimeout(
      finish,
      animation.exitDelayMs + animation.exitDurationMs + 300,
    );

    return () => clearTimeout(timer);
  }, [
    animation,
    finish,
    footerOpacity,
    glowOpacity,
    logoOpacity,
    logoScale,
    rootOpacity,
    titleOpacity,
    titleY,
    visualOpacity,
  ]);

  const rootStyle = useAnimatedStyle(() => ({
    opacity: rootOpacity.value,
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
  }));

  const logoStyle = useAnimatedStyle(() => ({
    opacity: logoOpacity.value,
    transform: [{ scale: logoScale.value }],
  }));

  const titleStyle = useAnimatedStyle(() => ({
    opacity: titleOpacity.value,
    transform: [{ translateY: titleY.value }],
  }));

  const visualStyle = useAnimatedStyle(() => ({
    opacity: visualOpacity.value,
  }));

  const footerStyle = useAnimatedStyle(() => ({
    opacity: footerOpacity.value,
  }));

  return (
    <Animated.View
      onLayout={hideNativeSplash}
      style={[
        styles.root,
        { backgroundColor: colors.purpleDeepest },
        rootStyle,
      ]}
    >
      <StatusBar style="light" />

      {/* Atmospheric background */}
      <Animated.View style={[StyleSheet.absoluteFill, glowStyle]} pointerEvents="none">
        <View style={[styles.glowTop, { backgroundColor: colors.primaryPurple }]} />
        <View style={[styles.glowBottom, { backgroundColor: colors.purpleStage }]} />
        <View style={styles.diagonalOne} />
        <View style={styles.diagonalTwo} />
        <View style={styles.starOne} />
        <View style={styles.starTwo} />
      </Animated.View>

      <SafeAreaView style={styles.safeArea}>
        <View style={[styles.layout, compact && styles.compact]}>
          {/* Brand */}
          <Animated.View style={[styles.brandArea, logoStyle]}>
            <View style={styles.brandHalo}>
              <View style={styles.logoPlate}>
                <Image
                  source={require('@/assets/images/logo-cuantix.png')}
                  contentFit="contain"
                  style={{
                    width: Math.min(width * 0.56, 220),
                    height: 100,
                  }}
                  accessibilityLabel="CuanTix"
                />
              </View>
            </View>

            <Text style={styles.brandCaption}>
              LIVE EVENTS  •  ONE PLACE
            </Text>
          </Animated.View>

          {/* Main statement */}
          <Animated.View style={[styles.titleArea, titleStyle]}>
            <View style={styles.miniRule}>
              <View style={styles.rulePink} />
              <View style={styles.rulePurple} />
            </View>

            <Text style={styles.kicker}>YOUR WORLD. YOUR MOMENT.</Text>

            <Text style={styles.titleTop}>OWN THE</Text>
            <Text style={[styles.titleBottom, { color: colors.purpleSoft }]}>
              NIGHT
              <Text style={styles.titleDot}>.</Text>
            </Text>

            <Text style={styles.description}>
              Discover unforgettable concerts, festivals,{'\n'}
              and experiences waiting for you.
            </Text>
          </Animated.View>

          {/* Ticket-inspired visual */}
          <Animated.View style={[styles.visualArea, visualStyle]}>
            <View style={styles.ticketShadow}>
              <View style={styles.ticket}>
                <View style={styles.ticketLeft}>
                  <Text style={styles.ticketOverline}>YOUR ACCESS</Text>
                  <Text style={styles.ticketWord}>LIVE</Text>
                  <Text style={styles.ticketSub}>FEEL EVERY MOMENT</Text>

                  <View style={styles.ticketBars}>
                    {BAR_HEIGHTS.map((bar, i) => (
                      <View
                        key={i}
                        style={[
                          styles.bar,
                          {
                            height: bar,
                            backgroundColor:
                              i % 4 === 0 ? colors.accentPink : colors.purpleSoft,
                          },
                        ]}
                      />
                    ))}
                  </View>
                </View>

                <View style={styles.ticketDivider}>
                  <View style={styles.notchTop} />
                  <View style={styles.dashLine} />
                  <View style={styles.notchBottom} />
                </View>

                <View style={styles.ticketRight}>
                  <Text style={styles.ticketVertical}>CUANTIX</Text>
                  <View style={styles.ticketDot} />
                  <Text style={styles.ticketNo}>01</Text>
                </View>
              </View>
            </View>

            <View style={styles.visualUnderline}>
              <View style={styles.underlinePink} />
              <View style={styles.underlinePurple} />
            </View>
          </Animated.View>

          {/* Footer */}
          <Animated.View style={[styles.footer, footerStyle]}>
            <Text style={styles.tagline}>{CUANTIX_BRAND.tagline}</Text>

            <View style={styles.footerBrand}>
              <Text style={styles.footerText}>CUANTIX</Text>
              <View style={styles.footerDot} />
              <Text style={styles.footerText}>OFFICIAL MOBILE</Text>
            </View>
          </Animated.View>
        </View>
      </SafeAreaView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    overflow: 'hidden',
  },
  safeArea: {
    flex: 1,
  },
  layout: {
    flex: 1,
    paddingHorizontal: 28,
    paddingTop: 12,
    paddingBottom: 24,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  compact: {
    paddingTop: 4,
    paddingBottom: 12,
  },

  glowTop: {
    position: 'absolute',
    width: 360,
    height: 360,
    borderRadius: 180,
    top: -210,
    right: -130,
    opacity: 0.22,
  },
  glowBottom: {
    position: 'absolute',
    width: 420,
    height: 420,
    borderRadius: 210,
    bottom: -300,
    left: -130,
    opacity: 0.16,
  },
  diagonalOne: {
    position: 'absolute',
    width: 2,
    height: '120%',
    backgroundColor: 'rgba(155,70,255,0.09)',
    left: '18%',
    top: '-10%',
    transform: [{ rotate: '28deg' }],
  },
  diagonalTwo: {
    position: 'absolute',
    width: 2,
    height: '120%',
    backgroundColor: 'rgba(255,50,180,0.06)',
    right: '15%',
    top: '-10%',
    transform: [{ rotate: '-28deg' }],
  },
  starOne: {
    position: 'absolute',
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#E84DFF',
    top: '23%',
    left: '15%',
  },
  starTwo: {
    position: 'absolute',
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#A875FF',
    top: '36%',
    right: '13%',
  },

  brandArea: {
    alignItems: 'center',
    marginTop: 12,
  },
  brandHalo: {
    padding: 10,
    borderRadius: 34,
    backgroundColor: 'rgba(124,55,255,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(175,120,255,0.18)',
  },
  logoPlate: {
    backgroundColor: '#F5F0FF',
    borderRadius: 26,
    paddingHorizontal: 18,
    paddingVertical: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandCaption: {
    marginTop: 18,
    color: '#B8A5D8',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 4,
  },

  titleArea: {
    width: '100%',
    alignItems: 'center',
    marginVertical: 8,
  },
  miniRule: {
    flexDirection: 'row',
    width: 64,
    height: 4,
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 24,
  },
  rulePink: {
    flex: 1,
    backgroundColor: '#F23BC5',
  },
  rulePurple: {
    flex: 2,
    backgroundColor: '#8D42FF',
  },
  kicker: {
    color: '#C5A6FF',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 3,
    marginBottom: 10,
  },
  titleTop: {
    color: '#FFFFFF',
    fontSize: 39,
    fontWeight: '900',
    letterSpacing: -1.5,
    lineHeight: 43,
  },
  titleBottom: {
    fontSize: 64,
    fontWeight: '900',
    fontStyle: 'italic',
    letterSpacing: -2.8,
    lineHeight: 70,
    textShadowColor: 'rgba(160,60,255,0.3)',
    textShadowRadius: 18,
  },
  titleDot: {
    color: '#F53AC7',
  },
  description: {
    color: '#C6B9D9',
    fontSize: 12,
    lineHeight: 19,
    textAlign: 'center',
    marginTop: 16,
  },

  visualArea: {
    width: '100%',
    alignItems: 'center',
    marginTop: 4,
  },
  ticketShadow: {
    width: '100%',
    maxWidth: 330,
    borderRadius: 22,
    padding: 1,
    backgroundColor: 'rgba(177,105,255,0.65)',
    shadowColor: '#8E35FF',
    shadowOpacity: 0.3,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 10 },
  },
  ticket: {
    minHeight: 142,
    flexDirection: 'row',
    overflow: 'hidden',
    borderRadius: 21,
    backgroundColor: '#18092E',
  },
  ticketLeft: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  ticketOverline: {
    color: '#A78BCB',
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 2.5,
  },
  ticketWord: {
    color: '#FFFFFF',
    fontSize: 33,
    fontWeight: '900',
    fontStyle: 'italic',
    letterSpacing: -1,
    marginTop: 3,
  },
  ticketSub: {
    color: '#CBAEFF',
    fontSize: 8,
    fontWeight: '700',
    letterSpacing: 1.4,
    marginTop: 2,
  },
  ticketBars: {
    height: 24,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 3,
    marginTop: 12,
  },
  bar: {
    width: 3,
    borderRadius: 2,
    opacity: 0.85,
  },
  ticketDivider: {
    width: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dashLine: {
    height: '68%',
    borderLeftWidth: 1,
    borderColor: '#7851A2',
    borderStyle: 'dashed',
  },
  notchTop: {
    position: 'absolute',
    top: -10,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#10051F',
  },
  notchBottom: {
    position: 'absolute',
    bottom: -10,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#10051F',
  },
  ticketRight: {
    width: 62,
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: 16,
  },
  ticketVertical: {
    color: '#E5D4FF',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 2,
    transform: [{ rotate: '90deg' }],
  },
  ticketDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#F43BC8',
  },
  ticketNo: {
    color: '#8E72B4',
    fontSize: 9,
    fontWeight: '800',
  },
  visualUnderline: {
    flexDirection: 'row',
    height: 3,
    width: 100,
    marginTop: 18,
    borderRadius: 2,
    overflow: 'hidden',
  },
  underlinePink: {
    flex: 1,
    backgroundColor: '#F43BC8',
  },
  underlinePurple: {
    flex: 2,
    backgroundColor: '#8D42FF',
  },

  footer: {
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  tagline: {
    color: '#E6D9F9',
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
  },
  footerBrand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  footerText: {
    color: '#8F7BAA',
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 2.8,
  },
  footerDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#F43BC8',
  },
});
