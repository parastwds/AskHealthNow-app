// AskHealthNow design tokens, taken from the logo (navy + green heart) and the
// AskHealthNow AI reference design (pale blue surfaces, bright blue actions).

export const colors = {
  // Text
  ink: "#0B1F4F",
  muted: "#53658C",
  faint: "#7787AA",
  // Brand
  navy: "#003284",
  green: "#02A41F",
  greenDeep: "#0A7F2B", // green dark enough for text and white labels
  greenTint: "#E4F6E8",
  // Actions
  blue: "#0B63F0",
  blueDeep: "#084FC4",
  blueTint: "#E9F2FF",
  bubble: "#CFE3FF",
  // Surfaces
  canvas: "#F3F8FF",
  card: "#FFFFFF",
  line: "#DBE6F6",
  // Status
  red: "#D92D3A",
  redTint: "#FDECEE",
  amber: "#9A5B00",
  amberTint: "#FFF3DC",
  white: "#FFFFFF",
} as const;

// Keys match the names registered with useFonts in the root layout.
export const fonts = {
  regular: "Figtree",
  medium: "Figtree-Medium",
  semibold: "Figtree-SemiBold",
  bold: "Figtree-Bold",
} as const;

export const type = {
  hero: { fontFamily: fonts.bold, fontSize: 34, lineHeight: 41, letterSpacing: -0.6 },
  title: { fontFamily: fonts.bold, fontSize: 26, lineHeight: 32, letterSpacing: -0.4 },
  heading: { fontFamily: fonts.bold, fontSize: 19, lineHeight: 25, letterSpacing: -0.2 },
  label: { fontFamily: fonts.semibold, fontSize: 16, lineHeight: 22 },
  body: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 24 },
  smallStrong: { fontFamily: fonts.semibold, fontSize: 14, lineHeight: 20 },
  small: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 20 },
  tiny: { fontFamily: fonts.medium, fontSize: 12, lineHeight: 16 },
} as const;

export const radius = { sm: 10, md: 14, lg: 18, pill: 999 } as const;

export const gutter = 16;
