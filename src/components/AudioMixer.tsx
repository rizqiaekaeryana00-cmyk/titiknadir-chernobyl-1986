import React from "react";
import { Audio } from "@remotion/media";
import { interpolate, Sequence, staticFile, useVideoConfig } from "remotion";
import type { VisualCue } from "./VisualScene";

const MUSIC_FILE_MAP: Record<string, string> = {
  dark_drone_intro: "audio/music/Lake_Jupiter_-_John_Patitucci.mp3",
  tension_pulse_loop: "audio/music/Lake_Jupiter_-_John_Patitucci.mp3",
  mystery_underscore_1: "audio/music/Missing_Persons_-_Jeremy_Blake.mp3",
  mystery_underscore_2: "audio/music/Missing_Persons_-_Jeremy_Blake.mp3",
  sad_cinematic_underscore: "audio/music/Heartbeat_Of_The_Wind_-_Asher_Fulero.mp3",
  action_tension_perc: "audio/music/Sagas_-_The_Grey_Room___Density_Time.mp3",
};

type Span = { key: string; label: string; src: string; startSec: number; endSec: number };

function mergeSpans(cues: VisualCue[], pickKey: (c: VisualCue) => string, resolveSrc: (key: string) => string | null): Span[] {
  const spans: Span[] = [];
  for (const c of cues) {
    const k = pickKey(c);
    const src = resolveSrc(k);
    if (!src) continue;
    const prev = spans[spans.length - 1];
    if (prev && prev.src === src && Math.abs(prev.endSec - c.start_sec) < 0.05) {
      prev.endSec = c.end_sec;
    } else {
      spans.push({ key: `${k}-${c.start_sec}`, label: k, src, startSec: c.start_sec, endSec: c.end_sec });
    }
  }
  return spans;
}

export const AudioMixer: React.FC<{
  visuals: VisualCue[];
  voiceoverFile: string;
  clipStartSec?: number;
  clipEndSec?: number;
}> = ({ visuals, voiceoverFile, clipStartSec = 0, clipEndSec }) => {
  const { fps, durationInFrames } = useVideoConfig();
  const effectiveEndSec = clipEndSec ?? durationInFrames / fps;
  const trimBeforeFrames = Math.max(0, Math.round(clipStartSec * fps));
  const clipDurationFrames = Math.max(1, Math.round((effectiveEndSec - clipStartSec) * fps));

  const ambientSpans = React.useMemo(
    () => mergeSpans(visuals, (c) => c.ambient, (k) => (k === "none" ? null : `audio/ambient/${k}.wav`)),
    [visuals]
  );
  const musicSpans = React.useMemo(
    () => mergeSpans(visuals, (c) => c.music, (k) => MUSIC_FILE_MAP[k] ?? null),
    [visuals]
  );
  const sfxCues = React.useMemo(() => visuals.filter((v) => v.sfx && v.sfx !== "none"), [visuals]);

  return (
    <>
      <Sequence name="VO - Narator Utama" from={0} durationInFrames={clipDurationFrames}>
        <Audio src={staticFile(voiceoverFile)} trimBefore={trimBeforeFrames} durationInFrames={clipDurationFrames} volume={1} />
      </Sequence>
      {ambientSpans.map((sp) => {
        const s0 = Math.max(sp.startSec, clipStartSec);
        const s1 = Math.min(sp.endSec, effectiveEndSec);
        if (s1 <= s0) return null;
        const from = Math.max(0, Math.round((s0 - clipStartSec) * fps));
        const dur = Math.max(1, Math.round((s1 - s0) * fps));
        const fade = Math.min(Math.round(0.7 * fps), Math.floor(dur / 3));
        return (
          <Sequence key={`amb-${sp.key}`} name={`AMBIENT - ${sp.label}`} from={from} durationInFrames={dur}>
            <Audio
              src={staticFile(sp.src)}
              loop
              volume={(f) => interpolate(f, [0, fade, Math.max(fade + 1, dur - fade), dur], [0, 0.22, 0.22, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
            />
          </Sequence>
        );
      })}
      {musicSpans.map((sp) => {
        const s0 = Math.max(sp.startSec, clipStartSec);
        const s1 = Math.min(sp.endSec, effectiveEndSec);
        if (s1 <= s0) return null;
        const from = Math.max(0, Math.round((s0 - clipStartSec) * fps));
        const dur = Math.max(1, Math.round((s1 - s0) * fps));
        const fade = Math.min(Math.round(1.2 * fps), Math.floor(dur / 3));
        return (
          <Sequence key={`mus-${sp.key}`} name={`MUSIC - ${sp.label}`} from={from} durationInFrames={dur}>
            <Audio
              src={staticFile(sp.src)}
              loop
              volume={(f) => interpolate(f, [0, fade, Math.max(fade + 1, dur - fade), dur], [0, 0.25, 0.25, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
            />
          </Sequence>
        );
      })}
      {sfxCues.map((v) => {
        const rawDur = Math.max(3.2, Math.min(4.5, v.duration_sec));
        const s0 = Math.max(v.start_sec, clipStartSec);
        const s1 = Math.min(v.start_sec + rawDur, effectiveEndSec);
        if (s1 <= s0) return null;
        const from = Math.max(0, Math.round((s0 - clipStartSec) * fps));
        const dur = Math.max(1, Math.round((s1 - s0) * fps));
        const trimSfx = Math.max(0, Math.round((s0 - v.start_sec) * fps));
        return (
          <Sequence key={`sfx-${v.index}-${v.sfx}`} name={`SFX ${String(v.index).padStart(2, "0")} - ${v.sfx}`} from={from} durationInFrames={dur}>
            <Audio src={staticFile(`audio/sfx/${v.sfx}.wav`)} trimBefore={trimSfx} volume={0.38} />
          </Sequence>
        );
      })}
    </>
  );
};
