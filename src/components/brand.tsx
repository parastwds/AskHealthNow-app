import { Image } from "expo-image";
import Svg, { Circle, ClipPath, Defs, G, Path, Rect } from "react-native-svg";

const WORDMARK_RATIO = 900 / 162;
const MARK_RATIO = 358 / 315;

export function Logo({ height = 28 }: { height?: number }) {
  return (
    <Image
      source={require("@/assets/images/logo-wordmark.png")}
      style={{ height, width: height * WORDMARK_RATIO }}
      contentFit="contain"
      accessibilityLabel="AskHealthNow"
    />
  );
}

export function LogoMark({ height = 40 }: { height?: number }) {
  return (
    <Image
      source={require("@/assets/images/logo-mark.png")}
      style={{ height, width: height * MARK_RATIO }}
      contentFit="contain"
      accessibilityLabel="AskHealthNow"
    />
  );
}

// The assistant from the reference design: a blue-haired nurse with a headset.
// Drawn as vectors so it stays sharp from the 32pt chat avatar to the welcome hero.
export function AssistantAvatar({ size = 40 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 96 96" accessibilityLabel="AskHealthNow AI">
      <Defs>
        <ClipPath id="disc">
          <Circle cx={48} cy={48} r={48} />
        </ClipPath>
      </Defs>
      <G clipPath="url(#disc)">
        <Rect width={96} height={96} fill="#D6E8FF" />
        {/* Hair behind the face */}
        <Path d="M22 46C20 24 33 14 48 14s28 10 26 32c-.6 9-1 17-6 22H28c-5-5-5.400-13-6-22z" fill="#0B57C9" />
        {/* Shoulders, scrubs and collar */}
        <Path d="M12 98c1-17 13-24 27-26h18c14 2 26 9 27 26z" fill="#4C9BFF" />
        <Path d="M36 71l12 14 12-14 5 2.500-12 19h-10L31 73.500z" fill="#FFFFFF" />
        {/* Neck and face */}
        <Path d="M41 62h14v10c0 5-3 8-7 8s-7-3-7-8z" fill="#F2B99B" />
        <Path d="M29 44c0-13 8-20 19-20s19 7 19 20c0 14-8 24-19 24S29 58 29 44z" fill="#FFD3B8" />
        {/* Fringe */}
        <Path d="M28 46c-1-15 7-24 20-24s21 9 20 24c-3-3-5-7-6-11-8 1-18-1-23-6-2 7-6 13-11 17z" fill="#1669E0" />
        {/* Cap with cross */}
        <Path d="M30 23c1-9 8-14 18-14s17 5 18 14c-11-4-25-4-36 0z" fill="#FFFFFF" />
        <Path d="M46.200 12h3.600v2.700h2.700v3.600h-2.700V21h-3.600v-2.700h-2.700v-3.600h2.700z" fill="#0B63F0" />
        {/* Eyes, cheeks, smile */}
        <Circle cx={40.500} cy={47} r={2.500} fill="#0B1F4F" />
        <Circle cx={55.500} cy={47} r={2.500} fill="#0B1F4F" />
        <Circle cx={36} cy={53.500} r={3} fill="#FFB59A" />
        <Circle cx={60} cy={53.500} r={3} fill="#FFB59A" />
        <Path d="M42.500 55.500c1.500 3 3.300 4.200 5.500 4.200s4-1.200 5.500-4.200" stroke="#B4513C" strokeWidth={2} strokeLinecap="round" fill="none" />
        {/* Headset */}
        <Rect x={22} y={40} width={8} height={15} rx={4} fill="#0B3C94" />
        <Rect x={66} y={40} width={8} height={15} rx={4} fill="#0B3C94" />
        <Path d="M70 54c0 8-6 11-13 11" stroke="#0B3C94" strokeWidth={2.400} strokeLinecap="round" fill="none" />
        <Circle cx={56} cy={65} r={2.600} fill="#0B3C94" />
      </G>
    </Svg>
  );
}
