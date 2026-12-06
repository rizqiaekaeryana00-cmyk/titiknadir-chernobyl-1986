import React from "react";
import { Easing, interpolate, Sequence, spring, useCurrentFrame, useVideoConfig } from "remotion";

export type PartOverlayProps = {
  part: number;
  total_parts: number;
  badge: string;
  part_title: string;
  outro_cta: string;
  outro_sub: string;
};

/**
 * Mahakam Editorial Chapter Stamp & Segmented Progress Rail (Storytelling Element)
 */
const ChapterHeaderOverlay: React.FC<{
  part: number;
  totalParts: number;
  badge: string;
  partTitle: string;
}> = ({ part, totalParts, badge, partTitle }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const enterSpr = spring({
    frame,
    fps,
    config: { damping: 20, stiffness: 160, mass: 0.8 },
  });

  const exitStart = Math.max(20, durationInFrames - Math.round(0.6 * fps));
  const exitOpacity = interpolate(frame, [exitStart, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const opacity = Math.min(enterSpr, exitOpacity);
  const slideY = interpolate(enterSpr, [0, 1], [-32, 0]);
  const lineExpand = interpolate(
    frame,
    [Math.round(0.15 * fps), Math.round(0.95 * fps)],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.bezier(0.16, 1, 0.3, 1),
    }
  );

  const charsVisible = Math.floor(
    interpolate(
      frame,
      [Math.round(0.18 * fps), Math.round(0.85 * fps)],
      [0, partTitle.length],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
    )
  );

  return (
    <div
      style={{
        position: "absolute",
        top: 280,
        left: 56,
        right: 56,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        opacity,
        transform: `translate3d(0px, ${slideY.toFixed(1)}px, 0px)`,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          width: "100%",
          background:
            "linear-gradient(135deg, rgba(6, 14, 28, 0.90) 0%, rgba(12, 26, 48, 0.84) 100%)",
          border: "1.5px solid rgba(250, 204, 21, 0.34)",
          borderRadius: 22,
          padding: "22px 30px 26px 30px",
          boxShadow: "0 18px 44px rgba(0, 0, 0, 0.80), inset 0 1px 0 rgba(255, 255, 255, 0.14)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 14,
            marginBottom: 12,
          }}
        >
          <span
            style={{
              fontFamily: "Consolas, 'Inter', monospace",
              fontSize: 20,
              fontWeight: 700,
              letterSpacing: 3.2,
              color: "#FDE68A",
              textTransform: "uppercase",
            }}
          >
            TITIK NADIR • CHERNOBYL 1986
          </span>
          <span
            style={{
              background: "linear-gradient(90deg, #DC2626 0%, #B91C1C 100%)",
              color: "#FFFFFF",
              fontFamily: "'Inter', 'Segoe UI', sans-serif",
              fontSize: 24,
              fontWeight: 900,
              letterSpacing: 2,
              padding: "6px 18px",
              borderRadius: 999,
              boxShadow: "0 4px 14px rgba(220, 38, 38, 0.55)",
              border: "1px solid rgba(255, 255, 255, 0.32)",
            }}
          >
            {badge}
          </span>
        </div>

        <div
          style={{
            display: "flex",
            gap: 8,
            width: "82%",
            marginBottom: 14,
          }}
        >
          {Array.from({ length: totalParts }).map((_, idx) => {
            const epNum = idx + 1;
            const isCurrent = epNum === part;
            const isDone = epNum < part;
            return (
              <div
                key={epNum}
                style={{
                  flex: 1,
                  height: isCurrent ? 7 : 5,
                  borderRadius: 999,
                  backgroundColor: isCurrent
                    ? "#FACC15"
                    : isDone
                      ? "#F97316"
                      : "rgba(255, 255, 255, 0.18)",
                  boxShadow: isCurrent ? "0 0 12px rgba(250, 204, 21, 0.85)" : "none",
                }}
              />
            );
          })}
        </div>

        <div
          style={{
            width: "90%",
            height: 2,
            background:
              "linear-gradient(90deg, transparent, rgba(250, 204, 21, 0.8), transparent)",
            transform: `scaleX(${lineExpand.toFixed(4)})`,
            marginBottom: 12,
          }}
        />

        <div
          style={{
            fontFamily: "'Georgia', 'Times New Roman', serif",
            fontSize: 36,
            fontWeight: 800,
            lineHeight: 1.18,
            color: "#F8FAFC",
            letterSpacing: 1.1,
            textShadow: "0 3px 12px rgba(0, 0, 0, 0.95)",
            minHeight: 44,
          }}
        >
          {partTitle.slice(0, charsVisible)}
          {charsVisible < partTitle.length && (
            <span style={{ color: "#FACC15", opacity: 0.9 }}>|</span>
          )}
        </div>
      </div>
    </div>
  );
};

/**
 * Interactive-Style Storytelling "Next Episode" Cliffhanger Card
 */
const CliffhangerOutroOverlay: React.FC<{
  part: number;
  totalParts: number;
  cta: string;
  sub: string;
}> = ({ part, totalParts, cta, sub }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const spr = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 150, mass: 0.85 },
  });

  const scale = interpolate(spr, [0, 1], [0.88, 1]);
  const slideY = interpolate(spr, [0, 1], [36, 0]);

  const sweepPct = interpolate(frame, [0, durationInFrames], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const arrowOffset = Math.sin((frame / fps) * Math.PI * 3.2) * 7;
  const isFinal = part >= totalParts;
  const cleanLabel = cta.replace("→", "").trim();

  return (
    <div
      style={{
        position: "absolute",
        top: "35%",
        left: 44,
        right: 44,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        opacity: spr,
        transform: `translate3d(0px, ${slideY.toFixed(1)}px, 0px) scale(${scale.toFixed(4)})`,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          width: "100%",
          background:
            "linear-gradient(160deg, rgba(6, 14, 28, 0.94) 0%, rgba(12, 26, 48, 0.90) 100%)",
          border: "2px solid rgba(250, 204, 21, 0.75)",
          borderRadius: 24,
          padding: "28px 32px 24px 32px",
          boxShadow:
            "0 22px 54px rgba(0, 0, 0, 0.88), 0 0 36px rgba(250, 204, 21, 0.18)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          overflow: "hidden",
          position: "relative",
        }}
      >
        <div
          style={{
            fontFamily: "Consolas, 'Inter', monospace",
            fontSize: 20,
            fontWeight: 700,
            letterSpacing: 3,
            color: "#FDE68A",
            marginBottom: 10,
          }}
        >
          {isFinal ? "AKHIR KISAH • TITIK NADIR" : `BERSAMBUNG • EPISODE ${part + 1} DARI ${totalParts}`}
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 14,
            fontFamily: "'Inter', 'Segoe UI', sans-serif",
            fontSize: 44,
            fontWeight: 900,
            color: "#FACC15",
            letterSpacing: 1.2,
            textShadow: "0 4px 16px rgba(0, 0, 0, 0.95)",
          }}
        >
          <span>{cleanLabel}</span>
          {!isFinal && (
            <span
              style={{
                display: "inline-block",
                transform: `translateX(${arrowOffset.toFixed(1)}px)`,
                color: "#FFFFFF",
              }}
            >
              →
            </span>
          )}
        </div>

        <div
          style={{
            marginTop: 12,
            fontFamily: "'Georgia', 'Segoe UI', serif",
            fontSize: 27,
            fontWeight: 700,
            color: "#F1F5F9",
            lineHeight: 1.32,
          }}
        >
          {sub}
        </div>

        <div
          style={{
            marginTop: 20,
            width: "100%",
            height: 6,
            borderRadius: 999,
            backgroundColor: "rgba(255, 255, 255, 0.14)",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${sweepPct.toFixed(1)}%`,
              height: "100%",
              background: "linear-gradient(90deg, #F97316, #FACC15)",
              borderRadius: 999,
            }}
          />
        </div>
      </div>
    </div>
  );
};

export const PartOverlays: React.FC<{ spec: PartOverlayProps }> = ({ spec }) => {
  const { fps, durationInFrames } = useVideoConfig();

  const introFrames = Math.min(durationInFrames, Math.round(4.8 * fps));
  const outroFrames = Math.min(durationInFrames, Math.round(4.8 * fps));
  const outroFrom = Math.max(0, durationInFrames - outroFrames);

  return (
    <>
      <Sequence name={`Chapter Intro - ${spec.badge}`} from={0} durationInFrames={introFrames}>
        <ChapterHeaderOverlay
          part={spec.part}
          totalParts={spec.total_parts}
          badge={spec.badge}
          partTitle={spec.part_title}
        />
      </Sequence>
      <Sequence name={`Cliffhanger Outro - ${spec.outro_cta}`} from={outroFrom} durationInFrames={outroFrames}>
        <CliffhangerOutroOverlay
          part={spec.part}
          totalParts={spec.total_parts}
          cta={spec.outro_cta}
          sub={spec.outro_sub}
        />
      </Sequence>
    </>
  );
};
