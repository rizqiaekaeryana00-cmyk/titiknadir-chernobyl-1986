import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

export type CaptionSegment = {
  id: number;
  start_sec: number;
  end_sec: number;
  duration_sec: number;
  text: string;
  pause_after: boolean;
};

const CaptionLocalWrapper: React.FC<{
  localFrame: number;
  durationInFrames: number;
  text: string;
}> = ({ localFrame, durationInFrames, text }) => {
  const { width, height } = useVideoConfig();
  const isLandscape = width > height;
  const fadeFrames = Math.min(4, Math.floor(durationInFrames / 4));
  const opacity =
    durationInFrames < 4 || fadeFrames < 1
      ? 1
      : interpolate(
          localFrame,
          [0, fadeFrames, Math.max(fadeFrames + 1, durationInFrames - fadeFrames), durationInFrames],
          [0, 1, 1, 0],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        );

  const y = interpolate(localFrame, [0, 6], [10, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  return (
    <div
      style={{
        position: "absolute",
        bottom: isLandscape ? 56 : 290,
        left: isLandscape ? 160 : 72,
        right: isLandscape ? 160 : 110,
        display: "flex",
        justifyContent: "center",
        opacity,
        translate: `0px ${y}px`,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          backgroundColor: "rgba(6, 10, 16, 0.76)",
          border: "1px solid rgba(255, 255, 255, 0.16)",
          borderRadius: 14,
          padding: "14px 24px",
          fontFamily: "'Inter', 'Segoe UI', system-ui, sans-serif",
          fontSize: isLandscape ? 34 : 38,
          fontWeight: 700,
          lineHeight: 1.32,
          color: "#FFFFFF",
          textAlign: "center",
          textShadow: "0 2px 8px rgba(0, 0, 0, 0.95)",
        }}
      >
        {text}
      </div>
    </div>
  );
};

export const BottomCaptions: React.FC<{
  captions: CaptionSegment[];
}> = ({ captions }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentSec = frame / fps;

  const active = captions.find(
    (c) => currentSec >= c.start_sec && currentSec < c.end_sec
  );
  if (!active) return null;

  const startFrame = Math.round(active.start_sec * fps);
  const endFrame = Math.round(active.end_sec * fps);
  const localFrame = frame - startFrame;
  const dur = Math.max(1, endFrame - startFrame);

  return (
    <CaptionLocalWrapper localFrame={localFrame} durationInFrames={dur} text={active.text} />
  );
};
