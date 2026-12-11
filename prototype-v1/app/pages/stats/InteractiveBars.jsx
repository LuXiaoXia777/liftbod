/** @jsx localizedElement */
import React, { useEffect, useRef, useState } from "react";
import { localizedElement } from "../../i18n.js";
import { formatWorkoutDuration } from "../../engine.js";

export function InteractiveBars({ bins }) {
  const [selection, setSelection] = useState(null);
  const selected = bins.find(bin => bin.key === selection) || bins.findLast(bin => bin.seconds > 0) || bins[0];
  const bars = useRef(null);
  useEffect(() => {
    const track = bars.current;
    const current = track?.querySelector('[aria-pressed="true"]');
    if (current) track.scrollLeft = current.offsetLeft - (track.clientWidth - current.offsetWidth) / 2;
  }, []);
  const maximum = Math.max(1, ...bins.map(bin => bin.seconds));
  return (
    <div className="stats-duration-chart">
      <div className="stats-duration-readout" role="status">
        <time dateTime={selected.key}>{selected.key}</time>
        <strong>{formatWorkoutDuration(selected.seconds)}</strong>
      </div>
      <div ref={bars} className="stats-duration-bars" role="group" aria-label="Training duration chart">
        {bins.map((bin, index) => {
          const duration = formatWorkoutDuration(bin.seconds);
          const showTick = bins.length <= 12 || index === 0 || (index + 1) % 5 === 0 || bin.key === selected.key;
          return (
            <button key={bin.key} type="button" className="stats-duration-bar"
              aria-label={bin.key + " · " + duration}
              aria-pressed={bin.key === selected.key} disabled={bin.future}
              onClick={() => setSelection(bin.key)}>
              <span className="stats-duration-column" aria-hidden="true">
                <i style={{ height: Math.max(3, bin.seconds / maximum * 100) + "%" }} />
              </span>
              <small aria-hidden="true">{showTick ? bin.label : ""}</small>
            </button>
          );
        })}
      </div>
    </div>
  );
}
