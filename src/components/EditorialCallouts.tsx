import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

export type MilestoneEvent = {
  id: string;
  startSec: number;
  endSec: number;
  tag: string;
  headline: string;
  detail: string;
  accent: string;
};

const MILESTONES: MilestoneEvent[] = [
  {
    id: "az5-0123",
    startSec: 127.26,
    endSec: 143.25,
    tag: "RUANG KENDALI UNIT 4 • 26 APRIL 1986",
    headline: "01:23:40 — TOMBOL AZ-5",
    detail: "211 Batang Kendali Ujung Grafit Dijatuhkan ke Teras RBMK-1000",
    accent: "#EF4444",
  },
  {
    id: "surge-30000mw",
    startSec: 158.21,
    endSec: 187.29,
    tag: "LONJAKAN DAYA 10X LIPAT • 4 DETIK",
    headline: "01:23:44 — LEDAKAN INTI",
    detail: "Tutup Biologis 1.000+ Ton Terlempar Menembus Atap Gedung",
    accent: "#FACC15",
  },
  {
    id: "evac-1000-bus",
    startSec: 256.32,
    endSec: 273.10,
    tag: "EVAKUASI PRIPYAT • 36 JAM PASCA LEDAKAN",
    headline: "1.000+ BUS & 50.000 WARGA",
    detail: "Diminta Membawa Bekal 3 Hari — Tak Pernah Kembali Selamanya",
    accent: "#38BDF8",
  },
  {
    id: "three-divers",
    startSec: 333.19,
    endSec: 365.28,
    tag: "MISI BAWAH TANAH • KOLAM PENAMPUNG",
    headline: "ANANENKO • BESPALOV • BARANOV",
    detail: "Membuka Katup Pembuangan Manual & Mencegah Ledakan Uap Kedua",
    accent: "#22C55E",
  },
  {
    id: "roentgen-12000",
    startSec: 384.32,
    endSec: 409.16,
    tag: "ZONA MERAH ATAP REAKTOR 3",
    headline: "12.000 ROENTGEN / JAM",
    detail: "Dosis Mematikan dalam Hitungan Menit • Robot Joker Lumpuh Seketika",
    accent: "#EF4444",
  },
  {
    id: "biorobot-90s",
    startSec: 431.97,
    endSec: 458.03,
    tag: "3.828 LIKUIDATOR • SHIFT MANUAL",
    headline: "BATAS WAKTU 90 DETIK",
    detail: "Lari • Sekop 2 Bongkah Grafit • Lemparkan ke Kawah Reaktor",
    accent: "#FACC15",
  },
];

export const EditorialCallouts: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isLandscape = width > height;
  const nowSec = frame / fps;

  const active = MILESTONES.find((m) => nowSec >= m.startSec && nowSec <= m.endSec);
  if (!active) return null;

  const localSec = nowSec - active.startSec;
  const totalSec = active.endSec - active.startSec;
  const fadeIn = interpolate(localSec, [0, 0.45], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const fadeOut = interpolate(localSec, [totalSec - 0.45, totalSec], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.cubic),
  });
  const opacity = Math.min(fadeIn, fadeOut);
  const slideY = interpolate(fadeIn, [0, 1], [22, 0]);

  return (
    <div
      style={{
        position: "absolute",
        top: isLandscape ? 92 : 210,
        left: isLandscape ? 64 : 44,
        right: isLandscape ? "auto" : 44,
        maxWidth: isLandscape ? 740 : undefined,
        opacity,
        transform: `translate3d(0px, ${slideY.toFixed(1)}px, 0px)`,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          background: "linear-gradient(135deg, rgba(6, 15, 24, 0.90), rgba(14, 28, 42, 0.82))",
          borderLeft: `6px solid ${active.accent}`,
          borderRadius: 14,
          padding: isLandscape ? "16px 24px" : "20px 26px",
          boxShadow: "0 14px 36px rgba(0, 0, 0, 0.74)",
        }}
      >
        <div
          style={{
            fontFamily: "Consolas, monospace",
            fontSize: isLandscape ? 20 : 24,
            fontWeight: 700,
            letterSpacing: 2.2,
            color: active.accent,
            marginBottom: 6,
          }}
        >
          {active.tag}
        </div>
        <div
          style={{
            fontFamily: "'Georgia', 'Times New Roman', serif",
            fontSize: isLandscape ? 40 : 52,
            fontWeight: 800,
            lineHeight: 1.08,
            color: "#FFFFFF",
            textShadow: "0 2px 10px rgba(0, 0, 0, 0.9)",
          }}
        >
          {active.headline}
        </div>
        <div
          style={{
            marginTop: 8,
            fontFamily: "'Inter', 'Segoe UI', sans-serif",
            fontSize: isLandscape ? 22 : 28,
            fontWeight: 600,
            color: "#E2E8F0",
            lineHeight: 1.28,
          }}
        >
          {active.detail}
        </div>
      </div>
    </div>
  );
};
