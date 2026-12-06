import React from "react";
import { Composition } from "remotion";
import timesheetData from "./data/cue_sheet_timesheet.json";
import { ChernobylStory } from "./Composition";
import { ChernobylPartComposition } from "./PartComposition";

export const RemotionRoot: React.FC = () => {
  const fps = timesheetData.fps || 30;
  const durationInFrames = Math.ceil(timesheetData.total_duration_sec * fps);

  return (
    <>
      <Composition
        id="ChernobylPortrait"
        component={ChernobylStory}
        durationInFrames={durationInFrames}
        fps={fps}
        width={1080}
        height={1920}
      />
      <Composition
        id="ChernobylLandscape"
        component={ChernobylStory}
        durationInFrames={durationInFrames}
        fps={fps}
        width={1920}
        height={1080}
      />
      {timesheetData.parts.map((p) => {
        const compId = `ChernobylPart${String(p.part).padStart(2, "0")}`;
        const durFrames = Math.max(1, Math.round((p.end_sec - p.start_sec) * fps));
        return (
          <Composition
            key={compId}
            id={compId}
            component={ChernobylPartComposition}
            durationInFrames={durFrames}
            fps={fps}
            width={1080}
            height={1920}
            defaultProps={p}
          />
        );
      })}
    </>
  );
};
