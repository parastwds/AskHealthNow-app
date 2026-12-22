import type { ComponentType } from "react";
import Svg, { Circle, Line, Path, Polyline, Rect } from "react-native-svg";

import { ICONS, type IconName } from "@/components/icon-data";

const TAGS = { path: Path, circle: Circle, rect: Rect, line: Line, polyline: Polyline } as const;

// Icon names from the API may be ones this version of the app doesn’t have.
export const toIconName = (name: string, fallback: IconName): IconName =>
  Object.hasOwn(ICONS, name) ? (name as IconName) : fallback;

type Props = { name: IconName; size?: number; color: string; strokeWidth?: number; fill?: string };

export function Icon({ name, size = 20, color, strokeWidth = 2, fill = "none" }: Props) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={fill}
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {ICONS[name].map(([tag, attrs], i) => {
        const Shape = TAGS[tag] as unknown as ComponentType<Record<string, string | number>>;
        return <Shape key={i} {...attrs} />;
      })}
    </Svg>
  );
}
