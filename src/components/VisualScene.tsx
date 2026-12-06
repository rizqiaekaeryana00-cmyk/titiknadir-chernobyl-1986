import React from "react";
import { Video } from "@remotion/media";
import { Easing, Img, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

export type VisualCue = {
  index: number;
  file: string;
  type: "image" | "video";
  start_sec: number;
  end_sec: number;
  duration_sec: number;
  start_tc: string;
  end_tc: string;
  narration_text: string;
  camera_motion: string;
  ambient: string;
  music: string;
  sfx: string;
  notes: string;
};

const FALLBACK_COLORS = ["#07111a", "#0d1b2a", "#091622", "#101e2e", "#0b1724", "#0e2233"];

export const VisualScene: React.FC<{
  cue: VisualCue;
  isAvailable: boolean;
  sceneDurationInFrames?: number;
}> = ({ cue, isAvailable, sceneDurationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isLandscape = width > height;
  const durationInFrames = sceneDurationInFrames ?? Math.max(1, Math.round(cue.duration_sec * fps));

  const progress = durationInFrames > 1 ? frame / (durationInFrames - 1) : 0;
  const eased = Easing.inOut(Easing.quad)(progress);
  const easedOut = Easing.out(Easing.cubic)(progress);
  const tSec = frame / fps;

  // Hard cut for shockwave/snap impacts; silky dissolve for documentary transitions
  const isHardCut =
    cue.index === 1 ||
    cue.camera_motion === "explosion_shockwave" ||
    cue.camera_motion === "snap_punch_in" ||
    cue.camera_motion === "sprint_handheld";

  const fadeFrames = Math.min(9, Math.floor(durationInFrames / 3));
  const opacity = isHardCut
    ? 1
    : interpolate(
        frame,
        [0, fadeFrames, Math.max(fadeFrames + 1, durationInFrames - fadeFrames), durationInFrames],
        [0.15, 1, 1, 0.90],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
      );

  // Camera state (percentages for pan so it scales identically on 1080x1920 & 1920x1080)
  let scale = 1.06;
  let panX = 0; // percent
  let panY = 0; // percent
  let rotDeg = 0; // degrees
  let flashOpacity = 0;
  let flashColor = "rgba(255, 244, 214, 1)";

  const motion = cue.camera_motion || "dramatic_push_in";

  switch (motion) {
    case "hook_slow_push": {
      scale = interpolate(eased, [0, 1], [1.01, 1.08]);
      panY = interpolate(eased, [0, 1], [0.4, -0.4]);
      break;
    }

    case "dramatic_push_in": {
      scale = interpolate(easedOut, [0, 1], [1.02, 1.15]);
      rotDeg = interpolate(eased, [0, 1], [0, cue.index % 2 === 0 ? 0.75 : -0.75]);
      panY = interpolate(eased, [0, 1], [0.6, -0.6]);
      break;
    }

    case "dramatic_reveal_pull": {
      scale = interpolate(eased, [0, 1], [1.16, 1.02]);
      panY = interpolate(eased, [0, 1], [1.2, -0.8]);
      rotDeg = interpolate(eased, [0, 1], [cue.index % 2 === 0 ? -0.6 : 0.6, 0]);
      break;
    }

    case "aerial_pan_right": {
      scale = interpolate(eased, [0, 1], [1.11, 1.15]);
      panX = interpolate(eased, [0, 1], [-3.0, 3.0]);
      panY = Math.sin(progress * Math.PI) * -0.5;
      break;
    }

    case "pan_left_wide": {
      scale = interpolate(eased, [0, 1], [1.12, 1.15]);
      panX = interpolate(eased, [0, 1], [3.0, -3.0]);
      break;
    }

    case "ominous_push_in": {
      scale = interpolate(eased, [0, 1], [1.02, 1.13]);
      panX = interpolate(eased, [0, 1], [-1.0, 1.0]);
      rotDeg = interpolate(eased, [0, 1], [-0.4, 0.5]);
      break;
    }

    case "dutch_push_in": {
      scale = interpolate(easedOut, [0, 1], [1.05, 1.18]);
      const dir = cue.index % 2 === 0 ? -1 : 1;
      rotDeg = interpolate(eased, [0, 1], [0.4 * dir, 2.3 * dir]);
      panX = interpolate(eased, [0, 1], [0, -1.2 * dir]);
      break;
    }

    case "handheld_tension": {
      scale = interpolate(eased, [0, 1], [1.07, 1.15]);
      panX = Math.sin(tSec * 2.1) * 0.85 + Math.cos(tSec * 4.7) * 0.25;
      panY = Math.cos(tSec * 1.8) * 0.70 + Math.sin(tSec * 3.9) * 0.22;
      rotDeg = Math.sin(tSec * 1.45) * 0.85;
      break;
    }

    case "snap_punch_in": {
      const spr = spring({
        frame,
        fps,
        config: { damping: 13, stiffness: 210, mass: 0.75 },
      });
      scale = interpolate(spr, [0, 1], [1.01, 1.14]) + progress * 0.04;
      const decay = Math.exp(-tSec * 3.2);
      panX = Math.sin(frame * 2.2) * 0.7 * decay;
      panY = Math.cos(frame * 2.8) * 0.55 * decay;
      rotDeg = Math.sin(frame * 1.9) * 1.1 * decay;
      flashOpacity = interpolate(tSec, [0, 0.08, 0.35], [0, 0.28, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      flashColor = "rgba(254, 215, 170, 1)";
      break;
    }

    case "tilt_down_push": {
      scale = interpolate(eased, [0, 1], [1.09, 1.19]);
      panY = interpolate(eased, [0, 1], [3.2, -3.2]);
      // Subtle escalating tremor during subterranean corium danger
      if (cue.start_sec >= 305 && progress > 0.55) {
        const amp = (progress - 0.55) * 1.1;
        panX = Math.sin(frame * 1.9) * amp * 0.45;
        rotDeg = Math.cos(frame * 1.3) * amp * 0.55;
      }
      break;
    }

    case "tilt_up_reveal": {
      scale = interpolate(eased, [0, 1], [1.14, 1.07]);
      panY = interpolate(eased, [0, 1], [-3.2, 3.2]);
      break;
    }

    case "pressure_tremor_zoom": {
      const ramp = Math.pow(progress, 1.8);
      scale = interpolate(progress, [0, 1], [1.03, 1.18]);
      panX = Math.sin(frame * 2.6) * (0.15 + ramp * 1.25);
      panY = Math.cos(frame * 3.1) * (0.12 + ramp * 1.05);
      rotDeg = Math.sin(frame * 2.1) * (0.2 + ramp * 1.6);
      break;
    }

    case "explosion_shockwave": {
      const decay = Math.exp(-tSec * 2.4);
      scale = 1.08 + 0.14 * decay + progress * 0.05;
      panX = Math.sin(frame * 2.9) * 2.4 * decay;
      panY = Math.cos(frame * 3.4) * 2.0 * decay;
      rotDeg = Math.sin(frame * 2.3) * 3.2 * decay + interpolate(eased, [0, 1], [-1.2, 0.6]);
      flashOpacity = interpolate(tSec, [0, 0.06, 0.25, 0.75], [0.05, 0.72, 0.25, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      flashColor = "rgba(255, 240, 200, 1)";
      break;
    }

    case "sprint_handheld": {
      // Rhythmic running stride + adrenaline forward zoom + urgent Dutch slant
      scale = interpolate(easedOut, [0, 1], [1.06, 1.19]);
      panX = Math.sin(tSec * 6.2) * 0.95 + Math.cos(tSec * 2.4) * 0.45;
      panY = Math.abs(Math.sin(tSec * 6.2)) * 0.85 - 0.4;
      rotDeg = 1.4 + Math.sin(tSec * 6.2) * 0.95;
      break;
    }

    case "helicopter_hover": {
      // Slow aerial banking + rotor-wash vibration
      scale = interpolate(eased, [0, 1], [1.07, 1.16]);
      panX = Math.sin(tSec * 1.2) * 1.3 + Math.sin(frame * 3.8) * 0.16;
      panY = Math.cos(tSec * 1.5) * 1.1 + Math.cos(frame * 4.2) * 0.14;
      rotDeg = Math.sin(tSec * 0.9) * 1.25;
      break;
    }

    default: {
      scale = interpolate(eased, [0, 1], [1.02, 1.10]);
      break;
    }
  }

  // Color grading tailored per dramatic act
  const filterCss =
    cue.start_sec >= 173 && cue.start_sec <= 208
      ? "contrast(1.16) saturate(1.06) brightness(0.97)"
      : cue.start_sec >= 305 && cue.start_sec <= 365
        ? "contrast(1.14) saturate(0.88) brightness(0.92)"
        : cue.start_sec >= 379 && cue.start_sec <= 458
          ? "contrast(1.15) saturate(0.86) brightness(0.94)"
          : cue.start_sec >= 465
            ? "contrast(1.07) saturate(0.96) brightness(0.97)"
            : "contrast(1.09) saturate(1.00) brightness(0.97)";

  // Subtle authentic radiation film-spark flicker during high-radiation scenes
  const isHighRad = cue.ambient === "radiation_hot_zone" || cue.sfx === "geiger_counter_click";
  const radSparkActive = isHighRad && random(`rad-${cue.index}-${frame}`) > 0.84;

  const bgColor = FALLBACK_COLORS[cue.index % FALLBACK_COLORS.length];
  const visualFolder = isLandscape ? "visuals_landscape" : "visuals";
  const mediaSrc = staticFile(`${visualFolder}/${cue.file}`);

  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", backgroundColor: bgColor, opacity }}>
      <div
        style={{
          position: "absolute",
          inset: "-6%",
          width: "112%",
          height: "112%",
          transform: `translate3d(${panX.toFixed(2)}%, ${panY.toFixed(2)}%, 0px) rotate(${rotDeg.toFixed(2)}deg) scale(${scale.toFixed(4)})`,
          willChange: "transform",
          backfaceVisibility: "hidden",
          filter: filterCss,
        }}
      >
        {isAvailable ? (
          cue.type === "video" ? (
            <Video
              src={mediaSrc}
              muted
              playbackRate={Math.min(1, 8.0 / Math.max(0.1, durationInFrames / fps))}
              objectFit="cover"
              style={{ width: "100%", height: "100%", display: "block" }}
            />
          ) : (
            <Img src={mediaSrc} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
          )
        ) : (
          <div style={{ width: "100%", height: "100%", background: `radial-gradient(circle at 50% 40%, ${bgColor}, #040914 80%)` }} />
        )}
      </div>

      {/* Explosion / AZ-5 Impact Flash */}
      {flashOpacity > 0.01 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: flashColor,
            opacity: flashOpacity,
            mixBlendMode: "screen",
            pointerEvents: "none",
          }}
        />
      )}

      {/* Authentic High-Radiation Film Spark Artifacts */}
      {radSparkActive && (
        <div
          style={{
            position: "absolute",
            left: `${(random(`rx-${frame}`) * 92 + 4).toFixed(1)}%`,
            top: `${(random(`ry-${frame}`) * 84 + 8).toFixed(1)}%`,
            width: 3 + random(`rw-${frame}`) * 4,
            height: 2 + random(`rh-${frame}`) * 14,
            backgroundColor: "rgba(240, 249, 255, 0.65)",
            boxShadow: "0 0 8px rgba(125, 211, 252, 0.85)",
            pointerEvents: "none",
          }}
        />
      )}

      {/* Deep Cinematic Vignette */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 50% 45%, transparent 46%, rgba(4, 9, 16, 0.56) 100%), linear-gradient(to top, rgba(4, 9, 16, 0.78) 0%, rgba(4, 9, 16, 0.14) 30%, rgba(4, 9, 16, 0.26) 100%)",
          pointerEvents: "none",
        }}
      />
    </div>
  );
};
