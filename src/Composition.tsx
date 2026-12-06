import React from "react";
import { AbsoluteFill, Sequence, useVideoConfig } from "remotion";
import timesheetData from "./data/cue_sheet_timesheet.json";
import availableList from "./data/available_visuals.json";
import availableLandscapeList from "./data/available_visuals_landscape.json";
import { VisualScene, type VisualCue } from "./components/VisualScene";
import { TitleOverlay } from "./components/TitleOverlay";
import { EditorialCallouts } from "./components/EditorialCallouts";
import { BottomCaptions, type CaptionSegment } from "./components/BottomCaptions";
import { AudioMixer } from "./components/AudioMixer";
import { CinematicAtmosphere } from "./components/CinematicAtmosphere";
import { ChannelBranding } from "./components/ChannelBranding";

const availablePortraitSet = new Set<string>(availableList as string[]);
const availableLandscapeSet = new Set<string>(availableLandscapeList as string[]);

export const ChernobylStory: React.FC<{
  hideMainTitleOverlay?: boolean;
  disableAudio?: boolean;
}> = ({ hideMainTitleOverlay = false, disableAudio = false }) => {
  const { fps, width, height } = useVideoConfig();
  const isLandscape = width > height;
  const visuals = timesheetData.visuals as VisualCue[];
  const captions = timesheetData.captions as CaptionSegment[];
  const activeSet = isLandscape ? availableLandscapeSet : availablePortraitSet;

  const hook1EndSec = visuals.length > 1 ? visuals[1].start_sec : 18.23;
  const fullStoryFrames = Math.ceil(timesheetData.total_duration_sec * fps);

  return (
    <AbsoluteFill style={{ backgroundColor: "#040914" }}>
      {visuals.map((cue, idx) => {
        const from = Math.round(cue.start_sec * fps);
        const nextStart =
          idx < visuals.length - 1
            ? Math.round(visuals[idx + 1].start_sec * fps)
            : fullStoryFrames;
        const durationInFrames = Math.max(1, nextStart - from);

        return (
          <Sequence
            key={`vis-${cue.index}`}
            name={`${String(cue.index).padStart(2, "0")} - ${cue.file}`}
            from={from}
            durationInFrames={durationInFrames}
          >
            <VisualScene
              cue={cue}
              isAvailable={activeSet.has(cue.file)}
              sceneDurationInFrames={durationInFrames}
            />
          </Sequence>
        );
      })}

      {!hideMainTitleOverlay && (
        <Sequence name="Title Overlay" durationInFrames={Math.round(hook1EndSec * fps)}>
          <TitleOverlay
            title={timesheetData.title_overlay_hook1 || "NERAKA RADIASI CHERNOBYL"}
            subtitle={timesheetData.subtitle_overlay_hook1 || "90 DETIK DI ATAP REAKTOR 4 • 1986"}
          />
        </Sequence>
      )}

      <EditorialCallouts />
      <CinematicAtmosphere totalDurationInFrames={fullStoryFrames} />
      <BottomCaptions captions={captions} />
      <ChannelBranding />

      {!disableAudio && (
        <AudioMixer visuals={visuals} voiceoverFile={timesheetData.voiceover_file} />
      )}
    </AbsoluteFill>
  );
};
