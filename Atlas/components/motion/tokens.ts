export const MOTION = {
  duration: {
    fast: 0.12,
    base: 0.2,
    slow: 0.4,
    intro: 0.6,
  },
  ease: {
    outExpo: [0.16, 1, 0.3, 1] as const,
    inOut: [0.77, 0, 0.18, 1] as const,
  },
  stagger: {
    card: 0.07,
    char: 0.03,
    nav: 0.04,
  },
} as const;
