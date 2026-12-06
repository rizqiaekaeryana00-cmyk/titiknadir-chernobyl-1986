import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";

const ASH_PARTICLES = [
  { x: 12, y: 20, size: 3.0, vx: 0.14, vy: -0.22, phase: 0.4, op: 0.28 },
  { x: 28, y: 46, size: 2.5, vx: -0.10, vy: -0.18, phase: 1.5, op: 0.24 },
  { x: 52, y: 30, size: 3.4, vx: 0.12, vy: -0.26, phase: 2.6, op: 0.26 },
  { x: 76, y: 62, size: 2.6, vx: -0.12, vy: -0.20, phase: 3.8, op: 0.22 },
  { x: 22, y: 78, size: 3.1, vx: 0.09, vy: -0.24, phase: 5.0, op: 0.25 },
  { x: 66, y: 82, size: 2.3, vx: -0.08, vy: -0.17, phase: 1.0, op: 0.20 },
  { x: 86, y: 36, size: 2.8, vx: -0.11, vy: -0.21, phase: 2.2, op: 0.24 },
];

export const CinematicAtmosphere: React.FC<{
  totalDurationInFrames?: number;
}> = ({ totalDurationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const effectiveTotalFrames = totalDurationInFrames ?? durationInFrames;
  const nowSec = frame / fps;

  const isHotZone =
    (nowSec >= 18 && nowSec <= 44) ||
    (nowSec >= 173 && nowSec <= 256) ||
    (nowSec >= 375 && nowSec <= 458);

  // Subtle cinema letterbox during explosion climax (173..208s) AND 90-second rooftop sprint (432..458s)
  const lbExplosion = interpolate(nowSec, [172, 174, 206, 209], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const lbSprint = interpolate(nowSec, [431, 434, 455, 458], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const letterboxProgress = Math.max(lbExplosion, lbSprint);

  // Cherenkov blue ionization pulse (195s..208s)
  const isCherenkovBeam = nowSec >= 195 && nowSec <= 208;
  const beamPulse = 0.16 + Math.sin(nowSec * 3.4) * 0.05;

  // Subterranean molten corium danger pulse (305s..333s)
  const isCoriumDanger = nowSec >= 305 && nowSec <= 333;
  const coriumPulse = 0.12 + Math.sin(nowSec * 2.2) * 0.05;

  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "hidden" }}>
      {isHotZone &&
        ASH_PARTICLES.map((p, idx) => {
          const px = (p.x + nowSec * p.vx + Math.sin(nowSec * 0.65 + p.phase) * 1.4 + 100) % 100;
          const py = (p.y + nowSec * p.vy + 100) % 100;
          return (
            <div
              key={idx}
              style={{
                position: "absolute",
                left: `${px.toFixed(2)}%`,
                top: `${py.toFixed(2)}%`,
                width: p.size,
                height: p.size,
                borderRadius: "50%",
                backgroundColor: `rgba(186, 230, 253, ${p.op})`,
                boxShadow: "0 0 6px rgba(125, 211, 252, 0.35)",
              }}
            />
          );
        })}

      {isCherenkovBeam && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `radial-gradient(ellipse 38% 78% at 50% 35%, rgba(96, 165, 250, ${beamPulse.toFixed(3)}) 0%, transparent 72%)`,
          }}
        />
      )}

      {isCoriumDanger && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `radial-gradient(ellipse 75% 42% at 50% 82%, rgba(239, 68, 68, ${coriumPulse.toFixed(3)}) 0%, transparent 72%)`,
          }}
        />
      )}

      {letterboxProgress > 0.01 && (
        <>
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: `${(letterboxProgress * 4.5).toFixed(2)}%`, backgroundColor: "#030712" }} />
          <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: `${(letterboxProgress * 4.5).toFixed(2)}%`, backgroundColor: "#030712" }} />
        </>
      )}

      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: 0.04,
          backgroundImage:
            "repeating-radial-gradient(circle at 20% 30%, rgba(255,255,255,0.35) 0, rgba(255,255,255,0.35) 1px, transparent 1px, transparent 4px)",
          backgroundSize: "6px 6px",
        }}
      />

      {frame > effectiveTotalFrames - Math.round(1.0 * fps) && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: "#040914",
            opacity: interpolate(
              frame,
              [effectiveTotalFrames - Math.round(1.0 * fps), effectiveTotalFrames],
              [0, 1],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
            ).toFixed(3),
          }}
        />
      )}
    </div>
  );
};
