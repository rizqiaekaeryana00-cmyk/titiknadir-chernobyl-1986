import React from "react";
import { AbsoluteFill, Sequence, useVideoConfig } from "remotion";
import timesheetData from "./data/cue_sheet_timesheet.json";
import { ChernobylStory } from "./Composition";
import { AudioMixer } from "./components/AudioMixer";
import { PartOverlays, type PartOverlayProps } from "./components/PartOverlays";
import type { VisualCue } from "./components/VisualScene";

export type ChernobylPartCompProps = PartOverlayProps & {
  start_sec: number;
  end_sec: number;
};

export const ChernobylPartComposition: React.FC<ChernobylPartCompProps> = (props) => {
  const { fps } = useVideoConfig();
  const offsetFrames = Math.round(props.start_sec * fps);
  const fullDurationInFrames = Math.ceil(timesheetData.total_duration_sec * fps);
  const visuals = timesheetData.visuals as VisualCue[];

  return (
    <AbsoluteFill style={{ backgroundColor: "#040914" }}>
      <Sequence from={-offsetFrames} durationInFrames={fullDurationInFrames}>
        <ChernobylStory hideMainTitleOverlay disableAudio />
      </Sequence>

      <AudioMixer
        visuals={visuals}
        voiceoverFile={timesheetData.voiceover_file}
        clipStartSec={props.start_sec}
        clipEndSec={props.end_sec}
      />

      <PartOverlays spec={props} />
    </AbsoluteFill>
  );
};
