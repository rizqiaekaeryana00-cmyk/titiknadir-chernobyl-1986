import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

export const TitleOverlay: React.FC<{
  title: string;
  subtitle?: string;
}> = ({ title, subtitle = "90 DETIK DI ATAP REAKTOR 4 • 1986" }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames, width, height } = useVideoConfig();
  const isLandscape = width > height;

  const enterEnd = Math.round(0.8 * fps);
  const exitStart = Math.max(enterEnd + 1, durationInFrames - Math.round(0.7 * fps));

  const opacity = interpolate(
    frame,
    [0, enterEnd, exitStart, durationInFrames],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.22, 1, 0.36, 1) }
  );

  const scale = interpolate(frame, [0, enterEnd], [0.92, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.spring({ damping: 180, stiffness: 120 }),
  });

  const lineWidth = interpolate(frame, [Math.round(0.2 * fps), Math.round(1.1 * fps)], [0, 340], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  return (
    <div
      style={{
        position: "absolute",
        top: isLandscape ? 114 : 206,
        left: isLandscape ? 140 : 64,
        right: isLandscape ? 140 : 64,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        textAlign: "center",
        opacity,
        scale: String(scale),
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          fontFamily: "Consolas, 'Courier New', monospace",
          fontSize: isLandscape ? 20 : 22,
          letterSpacing: 4,
          color: "#FACC15",
          textTransform: "uppercase",
          marginBottom: 14,
          textShadow: "0 2px 14px rgba(0,0,0,0.95)",
          fontWeight: 700,
        }}
      >
        {subtitle}
      </div>
      <div
        style={{
          fontFamily: "'Georgia', 'Times New Roman', serif",
          fontSize: isLandscape ? 66 : 70,
          lineHeight: 1.12,
          fontWeight: 800,
          color: "#F8FAFC",
          letterSpacing: 2,
          textShadow: "0 6px 28px rgba(0,0,0,0.95), 0 2px 6px rgba(0,0,0,0.95)",
        }}
      >
        {title}
      </div>
      <div
        style={{
          marginTop: 20,
          height: 3,
          width: lineWidth,
          background: "linear-gradient(90deg, transparent, #38BDF8, transparent)",
        }}
      />
    </div>
  );
};
