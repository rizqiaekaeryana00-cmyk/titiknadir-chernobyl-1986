import React from "react";
import { AbsoluteFill, Img, staticFile, useVideoConfig } from "remotion";

export const ChannelBranding: React.FC = () => {
  const { width, height } = useVideoConfig();
  const isLandscape = width > height;

  const logoSize = isLandscape ? 68 : 64;
  const logoOffset = isLandscape ? 28 : 26;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* Circular Channel Watermark (Top-Left) */}
      <div
        style={{
          position: "absolute",
          top: logoOffset,
          left: logoOffset,
          width: logoSize,
          height: logoSize,
          borderRadius: "50%",
          overflow: "hidden",
          opacity: 0.88,
          boxShadow: "0 4px 14px rgba(0, 0, 0, 0.65)",
          border: "1.5px solid rgba(255, 255, 255, 0.25)",
        }}
      >
        <Img
          src={staticFile("titik_nadir_logo.jpg")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />
      </div>

      {/* Mandatory Single-Line AI Disclaimer (Bottom-Right) */}
      <div
        style={{
          position: "absolute",
          right: isLandscape ? 24 : 20,
          bottom: isLandscape ? 16 : 18,
          fontFamily: "Inter, Arial, sans-serif",
          fontSize: isLandscape ? 17 : 18,
          fontWeight: 500,
          lineHeight: 1.2,
          color: "rgba(255, 255, 255, 0.75)",
          textShadow: "0 1px 4px rgba(0, 0, 0, 0.9)",
          whiteSpace: "nowrap",
          letterSpacing: "0.01em",
        }}
      >
        Visual &amp; audio dibuat oleh AI berdasarkan fakta &amp; berita sejarah.
      </div>
    </AbsoluteFill>
  );
};
