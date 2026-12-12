/**
 * Official CuanTix mobile visual identity tokens.
 * Deep purple and vibrant purple (#7C3AED) MUST remain dominant;
 * Pink (#E91E8C) is reserved strictly for subtle stage accents and highlights.
 */
export const CUANTIX_BRAND = {
  name: 'CuanTix',
  tagline: 'Your Ticket, Your Moment.',
  colors: {
    // Deep & vibrant purple concert palette (dominant)
    primaryPurple: '#7C3AED',
    purpleVibrant: '#8B5CF6',
    purpleDeepest: '#0E0320',
    purpleNight: '#190736',
    purpleStage: '#2E1065',
    purpleBloom: '#4C1D95',
    purpleSoft: '#C4B5FD',
    purpleMist: '#EDE9FE',

    // Subtle Pink accents only (never dominant)
    accentPink: '#E91E8C',
    pinkTraceGlow: 'rgba(233, 30, 140, 0.14)',
    pinkBeam: 'rgba(233, 30, 140, 0.09)',

    // Typography & hairlines
    textPrimary: '#FFFFFF',
    textTagline: '#EDE9FE',
    textMuted: '#B8A8E8',
    hairlinePurple: 'rgba(167, 139, 250, 0.18)',
  },
  animation: {
    backgroundDelayMs: 0,
    backgroundDurationMs: 420,
    logoDelayMs: 180,
    logoDurationMs: 580,
    headlineDelayMs: 480,
    headlineDurationMs: 560,
    visualDelayMs: 740,
    visualDurationMs: 620,
    taglineDelayMs: 1040,
    taglineDurationMs: 500,
    exitDelayMs: 2420,
    exitDurationMs: 340,
  },
} as const;
