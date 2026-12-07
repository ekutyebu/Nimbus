import React from "react";
import { View } from "react-native";
import Svg, {
  Circle,
  Ellipse,
  G,
  Path,
  Rect,
} from "react-native-svg";

export const ActiveNodeArcRing: React.FC<{ color: string }> = ({ color }) => (
  <Svg width={98} height={86} viewBox="0 0 98 86" pointerEvents="none">
    {/* Soft outer track */}
    <Ellipse
      cx={49}
      cy={43}
      rx={43}
      ry={37}
      fill="none"
      stroke="rgba(206, 130, 255, 0.25)"
      strokeWidth={7}
    />
    {/* Primary segmented lavender/accent arc */}
    <Ellipse
      cx={49}
      cy={43}
      rx={43}
      ry={37}
      fill="none"
      stroke="#CE82FF"
      strokeWidth={7}
      strokeDasharray="135 120"
      strokeDashoffset={24}
      strokeLinecap="round"
    />
    {/* Accent sparkle dots */}
    <Circle cx={84} cy={22} r={3.5} fill="#CE82FF" />
    <Circle cx={16} cy={65} r={3} fill={color} opacity={0.8} />
    <Circle cx={74} cy={74} r={2.5} fill="#CE82FF" />
  </Svg>
);

export const GuidebookNotebookIcon: React.FC = () => (
  <Svg width={26} height={26} viewBox="0 0 26 26">
    {/* Spiral rings on left */}
    <Rect x={2} y={5} width={4} height={2.5} rx={1.2} fill="#FFFFFF" />
    <Rect x={2} y={11.5} width={4} height={2.5} rx={1.2} fill="#FFFFFF" />
    <Rect x={2} y={18} width={4} height={2.5} rx={1.2} fill="#FFFFFF" />
    {/* Notebook cover */}
    <Rect x={5} y={2} width={18} height={22} rx={3.5} fill="#FFFFFF" />
    {/* Lines inside */}
    <Rect x={9} y={7.5} width={10} height={2.2} rx={1.1} fill="rgba(0,0,0,0.25)" />
    <Rect x={9} y={12} width={10} height={2.2} rx={1.1} fill="rgba(0,0,0,0.25)" />
    <Rect x={9} y={16.5} width={7} height={2.2} rx={1.1} fill="rgba(0,0,0,0.25)" />
  </Svg>
);

export const TreasureChest3D: React.FC<{ unlocked?: boolean }> = ({
  unlocked = true,
}) => (
  <Svg width={68} height={58} viewBox="0 0 68 58">
    {/* Ground shadow */}
    <Ellipse cx={34} cy={53} rx={24} ry={4.5} fill="rgba(0,0,0,0.14)" />
    {/* Chest 3D lower wood body */}
    <Rect
      x={10}
      y={26}
      width={48}
      height={24}
      rx={5}
      fill={unlocked ? "#8B4513" : "#9CA3AF"}
    />
    {/* Wood plank shading */}
    <Rect
      x={10}
      y={36}
      width={48}
      height={14}
      rx={4}
      fill={unlocked ? "#6D330B" : "#6B7280"}
    />
    {/* Gold vertical straps on body */}
    <Rect
      x={16}
      y={26}
      width={6}
      height={24}
      fill={unlocked ? "#F59E0B" : "#CBD5E1"}
    />
    <Rect
      x={46}
      y={26}
      width={6}
      height={24}
      fill={unlocked ? "#F59E0B" : "#CBD5E1"}
    />
    {/* Curved 3D Lid */}
    <Path
      d="M8 26 C8 12, 60 12, 60 26 Z"
      fill={unlocked ? "#B45309" : "#9CA3AF"}
    />
    <Path
      d="M10 25 C12 14, 56 14, 58 25 Z"
      fill={unlocked ? "#D97706" : "#D1D5DB"}
    />
    {/* Lid gold bands */}
    <Rect
      x={16}
      y={15}
      width={6}
      height={12}
      rx={2}
      fill={unlocked ? "#FBBF24" : "#E5E7EB"}
    />
    <Rect
      x={46}
      y={15}
      width={6}
      height={12}
      rx={2}
      fill={unlocked ? "#FBBF24" : "#E5E7EB"}
    />
    {/* Rim trim */}
    <Rect
      x={8}
      y={24}
      width={52}
      height={5}
      rx={2.5}
      fill={unlocked ? "#FBBF24" : "#E5E7EB"}
    />
    {/* Center gold lock clasp */}
    <Circle cx={34} cy={28} r={6} fill={unlocked ? "#FDE68A" : "#F3F4F6"} />
    <Circle cx={34} cy={28} r={3} fill={unlocked ? "#D97706" : "#9CA3AF"} />
  </Svg>
);

export const UnitCharacterArt: React.FC<{
  variant: number;
  active: boolean;
}> = ({ variant, active }) => {
  const idx = variant % 5;

  // Color vs Grayscale palette (matches Duolingo locked greyed-out characters)
  const skin = active ? "#D97742" : "#B8BDC4";
  const primary = active
    ? ["#1CB0F6", "#0073BB", "#58CC02", "#CE82FF", "#9B6B43"][idx]
    : "#9CA3AF";
  const secondary = active
    ? ["#FF9600", "#B82B78", "#FF9900", "#FF9600", "#1CB0F6"][idx]
    : "#CBD5E1";
  const accent = active ? "#FFC800" : "#E2E8F0";

  return (
    <View style={{ alignItems: "center" }}>
      <Svg width={94} height={86} viewBox="0 0 94 86">
        {/* Oval ground shadow */}
        <Ellipse cx={47} cy={78} rx={34} ry={7} fill="rgba(0,0,0,0.1)" />

        {idx === 0 && (
          <G>
            {/* Campfire logs & flame */}
            <Rect x={56} y={71} width={22} height={5} rx={2.5} fill={active ? "#92400E" : "#9CA3AF"} transform="rotate(-12 67 73)" />
            <Rect x={56} y={71} width={22} height={5} rx={2.5} fill={active ? "#78350F" : "#9CA3AF"} transform="rotate(14 67 73)" />
            <Path
              d="M67 49 C74 58, 76 68, 67 71 C58 68, 60 58, 67 49 Z"
              fill={secondary}
            />
            <Path
              d="M67 56 C71 62, 72 68, 67 70 C62 68, 63 62, 67 56 Z"
              fill={accent}
            />
            {/* Character sitting on stump */}
            <Rect x={20} y={62} width={20} height={15} rx={4} fill={active ? "#92400E" : "#9CA3AF"} />
            <Circle cx={30} cy={46} r={14} fill={primary} />
            <Circle cx={30} cy={27} r={13} fill={skin} />
            <Path d="M17 24 C17 14, 43 14, 43 24 Z" fill={active ? "#374151" : "#6B7280"} />
            <Rect x={17} y={22} width={26} height={4} rx={2} fill={accent} />
            <Circle cx={26} cy={28} r={2} fill="#1F2937" />
            <Circle cx={35} cy={28} r={2} fill="#1F2937" />
            {/* Marshmallow stick */}
            <Rect x={38} y={45} width={24} height={2.5} rx={1.2} fill={active ? "#78350F" : "#9CA3AF"} transform="rotate(-10 38 45)" />
            <Rect x={59} y={39} width={7} height={7} rx={2} fill="#FFFFFF" />
          </G>
        )}

        {idx === 1 && (
          <G>
            {/* Character watering flowers */}
            <Circle cx={32} cy={48} r={15} fill={secondary} />
            <Circle cx={32} cy={28} r={13} fill={skin} />
            {/* Turban */}
            <Path d="M18 26 C18 11, 46 11, 46 26 Z" fill={primary} />
            <Circle cx={32} cy={17} r={4} fill={accent} />
            <Circle cx={28} cy={29} r={2} fill="#1F2937" />
            <Circle cx={37} cy={29} r={2} fill="#1F2937" />
            {/* Watering can & stream */}
            <Rect x={46} y={42} width={16} height={12} rx={3} fill={primary} />
            <Path d="M62 47 L73 56 L68 58 Z" fill={primary} />
            <Path d="M71 58 C75 63, 76 69, 73 74" stroke={active ? "#38BDF8" : "#CBD5E1"} strokeWidth={3} strokeLinecap="round" fill="none" />
            {/* Flowers */}
            <Ellipse cx={72} cy={75} rx={12} ry={5} fill={active ? "#58CC02" : "#9CA3AF"} />
            <Circle cx={68} cy={72} r={3.5} fill={active ? "#EC4899" : "#CBD5E1"} />
            <Circle cx={76} cy={71} r={3.5} fill={accent} />
          </G>
        )}

        {idx === 2 && (
          <G>
            {/* Nimbus Owl / Mascot with sunglasses */}
            <Circle cx={47} cy={46} r={24} fill={primary} />
            <Ellipse cx={47} cy={54} rx={15} ry={13} fill={active ? "#ECFDF5" : "#E5E7EB"} />
            {/* Sunglasses */}
            <Rect x={30} y={31} width={15} height={10} rx={3} fill="#1E293B" />
            <Rect x={49} y={31} width={15} height={10} rx={3} fill="#1E293B" />
            <Rect x={44} y={34} width={6} height={3} fill="#1E293B" />
            {/* Beak */}
            <Path d="M43 42 L51 42 L47 48 Z" fill={secondary} />
            {/* Coffee cup */}
            <Rect x={63} y={48} width={13} height={15} rx={3} fill="#FFFFFF" />
            <Rect x={63} y={46} width={13} height={4} rx={1.5} fill={accent} />
          </G>
        )}

        {idx === 3 && (
          <G>
            {/* Scooter + Rider */}
            <Circle cx={28} cy={69} r={8} fill="#334155" />
            <Circle cx={66} cy={69} r={8} fill="#334155" />
            <Rect x={26} y={56} width={40} height={8} rx={4} fill={primary} />
            <Rect x={58} y={34} width={5} height={26} rx={2.5} fill="#64748B" transform="rotate(-12 58 34)" />
            <Circle cx={44} cy={41} r={12} fill={secondary} />
            <Circle cx={44} cy={23} r={11} fill={skin} />
            <Path d="M32 22 C32 10, 56 10, 56 22 Z" fill={primary} />
          </G>
        )}

        {idx === 4 && (
          <G>
            {/* Cloud Bear */}
            <Circle cx={33} cy={21} r={6} fill={primary} />
            <Circle cx={61} cy={21} r={6} fill={primary} />
            <Rect x={27} y={36} width={40} height={38} rx={18} fill={primary} />
            <Circle cx={47} cy={31} r={17} fill={primary} />
            <Ellipse cx={47} cy={36} rx={9} ry={7} fill={active ? "#FDE68A" : "#CBD5E1"} />
            <Circle cx={41} cy={28} r={2.2} fill="#1F2937" />
            <Circle cx={53} cy={28} r={2.2} fill="#1F2937" />
            <Ellipse cx={47} cy={34} rx={3.5} ry={2.5} fill="#1F2937" />
            {/* Scarf */}
            <Rect x={32} y={44} width={30} height={7} rx={3.5} fill={secondary} />
          </G>
        )}
      </Svg>
    </View>
  );
};
