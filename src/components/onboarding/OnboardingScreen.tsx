
import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';

interface OnboardingScreenProps {
  onComplete: () => void;
}

const PALETTE = {
  background: '#10091D',
  backgroundSoft: '#1B1029',
  purple: '#8B5CF6',
  lavender: '#C4B5FD',
  pink: '#E91E8C',
  peach: '#FFB7A0',
  champagne: '#F5D49A',
  white: '#FFF9F5',
  muted: '#C8BBD5',
};

const SLIDES = [
  {
    title: 'DISCOVER',
    highlight: 'EVENTS',
    description: 'Explore concerts and exciting events in one place.',
  },
  {
    title: 'GET YOUR',
    highlight: 'TICKETS',
    description: 'Book your event tickets easily and conveniently.',
  },
  {
    title: 'MAKE',
    highlight: 'MEMORIES',
    description: 'Discover your next unforgettable experience.',
  },
];

const QR_PATTERN = [
  '111010111',
  '101010101',
  '111000111',
  '000101000',
  '110111011',
  '010101010',
  '111000111',
  '101010101',
  '111010111',
];

function Audience() {
  const crowd = [
    { width: 38, height: 40, head: 13, color: '#432653', offset: 3 },
    { width: 40, height: 44, head: 14, color: '#713C87', offset: 1 },
    { width: 39, height: 41, head: 13, color: '#56316D', offset: 3 },
    { width: 42, height: 48, head: 15, color: '#8B5CF6', offset: 0 },
    { width: 39, height: 43, head: 14, color: '#713C87', offset: 2 },
    { width: 40, height: 45, head: 14, color: '#A34C91', offset: 1 },
    { width: 38, height: 40, head: 13, color: '#432653', offset: 3 },
  ];

  return (
    <View style={styles.audience}>
      <View style={styles.crowdBase} />

      {crowd.map((person, index) => (
        <View
          key={index}
          style={[
            styles.crowdPerson,
            {
              width: person.width,
              height: person.height,
              marginBottom: person.offset,
              zIndex: index,
            },
          ]}
        >
          <View
            style={[
              styles.crowdHead,
              {
                width: person.head,
                height: person.head,
                borderRadius: person.head / 2,
              },
            ]}
          />

          <View
            style={[
              styles.crowdBody,
              { backgroundColor: person.color },
            ]}
          />
        </View>
      ))}
    </View>
  );
}

function ConcertIllustration() {
  return (
    <View style={styles.scene}>
      <View style={styles.concertGlow} />
      <View style={[styles.beam, styles.beamLeft]} />
      <View style={[styles.beam, styles.beamCenter]} />
      <View style={[styles.beam, styles.beamRight]} />

      <View style={styles.concertLights}>
        {[0, 1, 2, 3].map((item) => (
          <View key={item} style={styles.light} />
        ))}
      </View>

      <View style={styles.stage}>
        <View style={styles.stageScreen}>
          <View style={styles.stageScreenCircle} />
          <View style={styles.stageLine} />
          <View style={styles.stageLineShort} />
        </View>
      </View>

      <View style={styles.stageBase} />
      <View style={styles.stageBaseSmall} />

      <Audience />

      <View style={styles.sceneCaption}>
        <Text style={styles.captionTitle}>LIVE EXPERIENCE</Text>
        <Text style={styles.captionDescription}>
          Discover something unforgettable
        </Text>
      </View>
    </View>
  );
}

function TicketIllustration() {
  return (
    <View style={styles.scene}>
      <View style={styles.ticketOrbit} />
      <View style={styles.ticketOrbitInner} />

      <View style={styles.phone}>
        <View style={styles.phoneNotch} />

        <View style={styles.phoneHeader}>
          <View style={styles.brandDot} />
          <Text style={styles.phoneBrand}>CuanTix</Text>
        </View>

        <View style={styles.ticketCard}>
          <View style={styles.ticketHeader}>
            <View>
              <Text style={styles.ticketLabel}>DIGITAL PASS</Text>
              <Text style={styles.ticketTitle}>YOUR TICKET</Text>
            </View>
            <View style={styles.ticketStatus} />
          </View>

          <View style={styles.ticketArtwork}>
            <View style={styles.artCircle} />
            <View style={styles.artLine} />
            <View style={styles.artLineShort} />
          </View>

          <Text style={styles.eventTitle}>LIVE CONCERT</Text>
          <Text style={styles.eventSubtitle}>YOUR NEXT EXPERIENCE</Text>

          <View style={styles.ticketDivider} />

          <View style={styles.qrSection}>
            <View style={styles.qrCode}>
              {QR_PATTERN.map((line, row) => (
                <View key={row} style={styles.qrRow}>
                  {line.split('').map((cell, column) => (
                    <View
                      key={`${row}-${column}`}
                      style={[
                        styles.qrCell,
                        cell === '1' && styles.qrCellActive,
                      ]}
                    />
                  ))}
                </View>
              ))}
            </View>

            <View style={styles.qrInfo}>
              <View style={styles.qrInfoLine} />
              <View style={styles.qrInfoLineShort} />
              <View style={styles.qrInfoLine} />
            </View>
          </View>
        </View>

        <View style={styles.phoneBottom} />
      </View>

      <View style={styles.floatingTicket}>
        <View style={styles.floatingLine} />
        <View style={styles.floatingLineShort} />
      </View>

      <View style={styles.ticketDecoration} />
    </View>
  );
}

function MemoryIllustration() {
  return (
    <View style={styles.scene}>
      <View style={styles.memoryGlow} />

      <View style={[styles.beam, styles.beamLeft]} />
      <View style={[styles.beam, styles.beamCenter]} />
      <View style={[styles.beam, styles.beamRight]} />

      <View style={styles.memoryRing}>
        <View style={styles.memoryInnerRing}>
          <View style={styles.memoryCenter}>
            <View style={styles.memoryPulse} />
            <View style={styles.memoryHeart}>
              <View style={styles.heartLeft} />
              <View style={styles.heartRight} />
              <View style={styles.heartBottom} />
            </View>
          </View>
        </View>
      </View>

      <View style={styles.memoryDecorations}>
        <View style={styles.memoryDecoration}>
          <View style={styles.decorationCircle} />
        </View>
        <View style={styles.memoryDecoration}>
          <View style={styles.decorationWave} />
        </View>
        <View style={styles.memoryDecoration}>
          <View style={styles.decorationStar} />
        </View>
      </View>

      <Audience />

      <View style={styles.sceneCaption}>
        <Text style={styles.captionTitle}>UNFORGETTABLE MOMENTS</Text>
        <View style={styles.captionUnderline} />
      </View>
    </View>
  );
}

function EventIllustration({ index }: { index: number }) {
  return (
    <View style={styles.visualContainer}>
      <View style={styles.glowLarge} />
      <View style={styles.glowSmall} />

      {index === 0 && <ConcertIllustration />}
      {index === 1 && <TicketIllustration />}
      {index === 2 && <MemoryIllustration />}
    </View>
  );
}

export function OnboardingScreen({
  onComplete,
}: OnboardingScreenProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const { height } = useWindowDimensions();

  const compact = height < 800;
  const veryCompact = height < 700;

  const fadeAnim = useRef(new Animated.Value(1)).current;
  const translateAnim = useRef(new Animated.Value(0)).current;

  const isLastSlide = activeIndex === SLIDES.length - 1;
  const currentSlide = SLIDES[activeIndex];

  useEffect(() => {
    fadeAnim.setValue(0);
    translateAnim.setValue(18);

    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 350,
        useNativeDriver: true,
      }),
      Animated.timing(translateAnim, {
        toValue: 0,
        duration: 450,
        useNativeDriver: true,
      }),
    ]).start();
  }, [activeIndex, fadeAnim, translateAnim]);

  const handleNext = () => {
    if (isLastSlide) {
      onComplete();
      return;
    }

    setActiveIndex((previous) => previous + 1);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <StatusBar style="light" />

      <View style={styles.backgroundGlow} />
      <View style={styles.backgroundGlowBottom} />

      <View style={[styles.header, compact && styles.headerCompact]}>
        <Image
          source={require('../../../assets/images/logo-cuantix.png')}
          style={styles.logo}
          resizeMode="contain"
        />
      </View>

      <Animated.View
        style={[
          styles.mainContent,
          {
            opacity: fadeAnim,
            transform: [{ translateY: translateAnim }],
          },
        ]}
      >
        <EventIllustration index={activeIndex} />

        <View
          style={[
            styles.textSection,
            compact && styles.compactTextSection,
            veryCompact && styles.veryCompactTextSection,
          ]}
        >
          <Text
            style={[
              styles.headline,
              compact && styles.compactHeadline,
              veryCompact && styles.veryCompactHeadline,
            ]}
          >
            {currentSlide.title}
          </Text>

          <Text
            style={[
              styles.headlineHighlight,
              compact && styles.compactHeadline,
              veryCompact && styles.veryCompactHeadline,
            ]}
          >
            {currentSlide.highlight}
          </Text>

          <Text
            style={[
              styles.description,
              compact && styles.compactDescription,
            ]}
          >
            {currentSlide.description}
          </Text>
        </View>
      </Animated.View>

      <View style={[styles.footer, compact && styles.footerCompact]}>
        <View style={styles.pagination}>
          {SLIDES.map((_, index) => (
            <Pressable
              key={index}
              onPress={() => setActiveIndex(index)}
              accessibilityRole="button"
              accessibilityLabel={`Go to slide ${index + 1}`}
              hitSlop={8}
              style={[
                styles.dot,
                activeIndex === index && styles.activeDot,
              ]}
            />
          ))}
        </View>

        <View style={styles.navigation}>
          {!isLastSlide ? (
            <Pressable
              onPress={onComplete}
              style={styles.skipButton}
              accessibilityRole="button"
            >
              <Text style={styles.skipText}>Skip</Text>
            </Pressable>
          ) : (
            <View style={styles.skipButton} />
          )}

          <Pressable
            onPress={handleNext}
            accessibilityRole="button"
            style={styles.nextButtonWrapper}
          >
            <LinearGradient
              colors={['#7C3AED', '#C026D3', '#E91E8C']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.nextButton}
            >
              <Text style={styles.nextText}>
                {isLastSlide ? 'Get Started' : 'Next'}
              </Text>
            </LinearGradient>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: PALETTE.background,
    paddingHorizontal: 25,
    overflow: 'hidden',
  },
  backgroundGlow: {
    position: 'absolute',
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: 'rgba(139, 92, 246, 0.13)',
    top: 100,
    left: -130,
  },
  backgroundGlowBottom: {
    position: 'absolute',
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: 'rgba(233, 30, 140, 0.09)',
    bottom: -100,
    right: -110,
  },
  header: {
    height: 65,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCompact: {
    height: 48,
  },
  logo: {
    width: 150,
    height: 48,
  },
  mainContent: {
    flex: 1,
    minHeight: 0,
    justifyContent: 'center',
  },
  visualContainer: {
    height: 270,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    marginBottom: 12,
  },
  glowLarge: {
    position: 'absolute',
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: 'rgba(139, 92, 246, 0.13)',
  },
  glowSmall: {
    position: 'absolute',
    width: 145,
    height: 145,
    borderRadius: 73,
    backgroundColor: 'rgba(255, 183, 160, 0.09)',
  },
  scene: {
    width: '100%',
    height: 250,
    justifyContent: 'center',
    alignItems: 'center',
  },
  audience: {
    position: 'absolute',
    bottom: 25,
    width: '100%',
    height: 48,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'flex-end',
  },
  crowdBase: {
    position: 'absolute',
    bottom: 0,
    width: '75%',
    height: 17,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    backgroundColor: '#291638',
    opacity: 0.95,
  },
  crowdPerson: {
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginHorizontal: -5,
  },
  crowdHead: {
    backgroundColor: PALETTE.champagne,
    marginBottom: -2,
    zIndex: 2,
  },
  crowdBody: {
    width: '100%',
    flex: 1,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderBottomLeftRadius: 7,
    borderBottomRightRadius: 7,
  },
  concertGlow: {
    position: 'absolute',
    width: 190,
    height: 155,
    borderRadius: 100,
    top: 30,
    backgroundColor: 'rgba(233, 30, 140, 0.12)',
  },
  beam: {
    position: 'absolute',
    width: 48,
    height: 175,
    borderRadius: 30,
    top: 20,
  },
  beamLeft: {
    left: 48,
    backgroundColor: 'rgba(255, 183, 160, 0.14)',
    transform: [{ rotate: '25deg' }],
  },
  beamCenter: {
    width: 50,
    height: 155,
    top: 15,
    backgroundColor: 'rgba(196, 181, 253, 0.10)',
  },
  beamRight: {
    right: 48,
    backgroundColor: 'rgba(233, 30, 140, 0.13)',
    transform: [{ rotate: '-25deg' }],
  },
  concertLights: {
    position: 'absolute',
    top: 15,
    width: '78%',
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  light: {
    width: 12,
    height: 7,
    borderRadius: 4,
    backgroundColor: PALETTE.pink,
    shadowColor: PALETTE.peach,
    shadowOpacity: 0.8,
    shadowRadius: 10,
    elevation: 5,
  },
  stage: {
    width: '76%',
    height: 112,
    padding: 9,
    borderWidth: 2,
    borderColor: PALETTE.lavender,
    borderBottomWidth: 0,
    borderTopLeftRadius: 100,
    borderTopRightRadius: 100,
    backgroundColor: 'rgba(58, 36, 82, 0.35)',
  },
  stageScreen: {
    flex: 1,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    borderTopLeftRadius: 85,
    borderTopRightRadius: 85,
    backgroundColor: 'rgba(139, 92, 246, 0.13)',
  },
  stageScreenCircle: {
    position: 'absolute',
    width: 75,
    height: 75,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 183, 160, 0.15)',
  },
  stageLine: {
    width: 48,
    height: 3,
    borderRadius: 4,
    backgroundColor: PALETTE.champagne,
    marginBottom: 7,
  },
  stageLineShort: {
    width: 30,
    height: 3,
    borderRadius: 4,
    backgroundColor: PALETTE.pink,
  },
  stageBase: {
    width: '82%',
    height: 8,
    borderRadius: 10,
    backgroundColor: '#8B5CF6',
    marginTop: -2,
  },
  stageBaseSmall: {
    width: '66%',
    height: 5,
    borderRadius: 10,
    backgroundColor: PALETTE.peach,
    opacity: 0.75,
  },
  sceneCaption: {
    position: 'absolute',
    bottom: -5,
    alignItems: 'center',
  },
  captionTitle: {
    color: PALETTE.champagne,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 2,
  },
  captionDescription: {
    color: PALETTE.muted,
    fontSize: 9,
    marginTop: 4,
  },
  ticketOrbit: {
    position: 'absolute',
    width: 250,
    height: 220,
    borderWidth: 1,
    borderColor: 'rgba(255, 183, 160, 0.35)',
    borderRadius: 130,
  },
  ticketOrbitInner: {
    position: 'absolute',
    width: 210,
    height: 180,
    borderWidth: 1,
    borderColor: 'rgba(196, 181, 253, 0.20)',
    borderRadius: 110,
  },
  phone: {
    width: 166,
    height: 224,
    paddingHorizontal: 10,
    paddingTop: 14,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: PALETTE.champagne,
    backgroundColor: PALETTE.backgroundSoft,
    alignItems: 'center',
    justifyContent: 'flex-start',
    elevation: 14,
    shadowColor: PALETTE.pink,
    shadowOpacity: 0.3,
    shadowRadius: 18,
    zIndex: 2,
  },
  phoneNotch: {
    position: 'absolute',
    top: 5,
    width: 43,
    height: 6,
    borderRadius: 10,
    backgroundColor: PALETTE.background,
  },
  phoneHeader: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 9,
  },
  brandDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: PALETTE.pink,
    marginRight: 5,
  },
  phoneBrand: {
    color: PALETTE.champagne,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
  },
  ticketCard: {
    width: '100%',
    flex: 1,
    padding: 9,
    borderRadius: 13,
    backgroundColor: '#38234F',
  },
  ticketHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  ticketLabel: {
    color: PALETTE.peach,
    fontSize: 6,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  ticketTitle: {
    color: PALETTE.white,
    fontSize: 10,
    fontWeight: '900',
    marginTop: 2,
  },
  ticketStatus: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: PALETTE.pink,
  },
  ticketArtwork: {
    height: 38,
    marginTop: 7,
    paddingLeft: 12,
    borderRadius: 7,
    overflow: 'hidden',
    justifyContent: 'center',
    backgroundColor: 'rgba(139, 92, 246, 0.28)',
  },
  artCircle: {
    position: 'absolute',
    width: 60,
    height: 60,
    top: -10,
    right: 12,
    borderRadius: 30,
    backgroundColor: 'rgba(255, 183, 160, 0.23)',
  },
  artLine: {
    width: 55,
    height: 3,
    borderRadius: 4,
    backgroundColor: PALETTE.champagne,
  },
  artLineShort: {
    width: 34,
    height: 3,
    marginTop: 5,
    borderRadius: 4,
    backgroundColor: PALETTE.pink,
  },
  eventTitle: {
    color: PALETTE.champagne,
    fontWeight: '800',
    fontSize: 9,
    marginTop: 7,
  },
  eventSubtitle: {
    color: PALETTE.muted,
    fontSize: 6,
    marginTop: 3,
    letterSpacing: 1,
  },
  ticketDivider: {
    width: '100%',
    marginVertical: 6,
    borderBottomWidth: 1,
    borderStyle: 'dashed',
    borderColor: PALETTE.peach,
  },
  qrSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  qrCode: {
    padding: 3,
    borderRadius: 3,
    backgroundColor: PALETTE.white,
  },
  qrRow: {
    flexDirection: 'row',
  },
  qrCell: {
    width: 3,
    height: 3,
    backgroundColor: PALETTE.white,
  },
  qrCellActive: {
    backgroundColor: PALETTE.background,
  },
  qrInfo: {
    width: 38,
    justifyContent: 'center',
    gap: 5,
  },
  qrInfoLine: {
    width: '100%',
    height: 3,
    borderRadius: 3,
    backgroundColor: PALETTE.champagne,
  },
  qrInfoLineShort: {
    width: '65%',
    height: 3,
    borderRadius: 3,
    backgroundColor: PALETTE.pink,
  },
  phoneBottom: {
    position: 'absolute',
    bottom: 5,
    width: 35,
    height: 3,
    borderRadius: 5,
    backgroundColor: PALETTE.champagne,
  },
  floatingTicket: {
    position: 'absolute',
    right: 30,
    bottom: 25,
    width: 45,
    height: 52,
    borderWidth: 1,
    borderColor: PALETTE.peach,
    borderRadius: 9,
    backgroundColor: '#38234F',
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '12deg' }],
    zIndex: 3,
  },
  floatingLine: {
    width: 25,
    height: 3,
    borderRadius: 3,
    backgroundColor: PALETTE.pink,
  },
  floatingLineShort: {
    width: 15,
    height: 2,
    borderRadius: 3,
    backgroundColor: PALETTE.champagne,
    marginTop: 5,
  },
  ticketDecoration: {
    position: 'absolute',
    left: 45,
    bottom: 32,
    width: 15,
    height: 15,
    borderRadius: 8,
    backgroundColor: PALETTE.peach,
    opacity: 0.85,
  },
  memoryGlow: {
    position: 'absolute',
    width: 210,
    height: 210,
    borderRadius: 110,
    backgroundColor: 'rgba(233, 30, 140, 0.12)',
  },
  memoryRing: {
    width: 165,
    height: 165,
    borderRadius: 85,
    borderWidth: 2,
    borderColor: PALETTE.champagne,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(139, 92, 246, 0.13)',
  },
  memoryInnerRing: {
    width: 140,
    height: 140,
    borderRadius: 75,
    borderWidth: 1,
    borderColor: 'rgba(255, 183, 160, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  memoryCenter: {
    width: 105,
    height: 105,
    borderRadius: 55,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(139, 92, 246, 0.20)',
  },
  memoryPulse: {
    position: 'absolute',
    width: 75,
    height: 75,
    borderRadius: 40,
    borderWidth: 1,
    borderColor: 'rgba(245, 212, 154, 0.55)',
  },
  memoryHeart: {
    width: 43,
    height: 43,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '-45deg' }],
  },
  heartLeft: {
    position: 'absolute',
    width: 22,
    height: 22,
    top: 0,
    left: 0,
    borderTopLeftRadius: 15,
    borderTopRightRadius: 15,
    backgroundColor: PALETTE.pink,
  },
  heartRight: {
    position: 'absolute',
    width: 22,
    height: 22,
    top: 0,
    right: 0,
    borderTopRightRadius: 15,
    borderBottomRightRadius: 15,
    backgroundColor: PALETTE.pink,
  },
  heartBottom: {
    position: 'absolute',
    width: 22,
    height: 22,
    bottom: 0,
    left: 10,
    backgroundColor: PALETTE.pink,
    transform: [{ rotate: '45deg' }],
  },
  memoryDecorations: {
    position: 'absolute',
    top: 7,
    width: 210,
    flexDirection: 'row',
    justifyContent: 'space-between',
    zIndex: 3,
  },
  memoryDecoration: {
    width: 39,
    height: 39,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: PALETTE.champagne,
    backgroundColor: '#38234F',
    alignItems: 'center',
    justifyContent: 'center',
  },
  decorationCircle: {
    width: 13,
    height: 13,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: PALETTE.peach,
  },
  decorationWave: {
    width: 16,
    height: 11,
    borderTopWidth: 2,
    borderBottomWidth: 2,
    borderColor: PALETTE.champagne,
    transform: [{ rotate: '-20deg' }],
  },
  decorationStar: {
    width: 12,
    height: 12,
    backgroundColor: PALETTE.peach,
    transform: [{ rotate: '45deg' }],
  },
  captionUnderline: {
    width: 35,
    height: 2,
    marginTop: 6,
    borderRadius: 3,
    backgroundColor: PALETTE.pink,
  },
  textSection: {
    alignItems: 'center',
    paddingHorizontal: 5,
    marginTop: 10,
  },
  compactTextSection: {
    marginTop: 0,
  },
  veryCompactTextSection: {
    marginTop: -5,
  },
  headline: {
    color: PALETTE.white,
    fontSize: 37,
    fontWeight: '900',
    letterSpacing: 1,
    textAlign: 'center',
  },
  headlineHighlight: {
    color: PALETTE.peach,
    fontSize: 39,
    fontWeight: '900',
    letterSpacing: 1,
    textAlign: 'center',
  },
  compactHeadline: {
    fontSize: 31,
    lineHeight: 37,
  },
  veryCompactHeadline: {
    fontSize: 27,
    lineHeight: 32,
  },
  description: {
    color: PALETTE.muted,
    fontSize: 15,
    lineHeight: 24,
    textAlign: 'center',
    marginTop: 17,
    maxWidth: 300,
  },
  compactDescription: {
    fontSize: 13,
    lineHeight: 20,
    marginTop: 10,
  },
  footer: {
    paddingBottom: 12,
  },
  footerCompact: {
    paddingBottom: 4,
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    marginBottom: 28,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: 'rgba(196, 181, 253, 0.28)',
  },
  activeDot: {
    width: 27,
    backgroundColor: PALETTE.pink,
  },
  navigation: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 58,
  },
  skipButton: {
    minWidth: 70,
    paddingVertical: 14,
  },
  skipText: {
    color: PALETTE.muted,
    fontSize: 16,
    fontWeight: '600',
  },
  nextButtonWrapper: {
    minWidth: 145,
    minHeight: 55,
    borderRadius: 30,
    overflow: 'hidden',
  },
  nextButton: {
    minWidth: 145,
    minHeight: 55,
    paddingHorizontal: 23,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextText: {
    color: PALETTE.white,
    fontSize: 16,
    fontWeight: '800',
  },
});
