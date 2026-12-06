import { useEffect, useState } from "react";
import {
  ASSISTANT_STEP_DURATION_MS,
  assistantSteps,
} from "../../data/assistant";

function DesktopAssistant() {
  const [stepIndex, setStepIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const activeStep = assistantSteps[stepIndex];

  useEffect(() => {
    if (isPaused) return;

    const timer = setTimeout(() => {
      setStepIndex((current) => (current + 1) % assistantSteps.length);
    }, ASSISTANT_STEP_DURATION_MS);

    return () => clearTimeout(timer);
  }, [isPaused, stepIndex]);

  return (
    <aside
      className="pointer-events-auto absolute bottom-24 right-[7%] z-10 hidden lg:block"
      aria-label="OxygenOS desktop guide"
    >
      <div
        className="oxygen-assistant-dialogue"
        role="status"
        aria-live="polite"
        tabIndex={0}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onFocus={() => setIsPaused(true)}
        onBlur={() => setIsPaused(false)}
      >
        <p className="oxygen-assistant-title">OxygenOS Guide</p>
        <p className="oxygen-assistant-message">{activeStep.text}</p>
      </div>
    </aside>
  );
}

export default DesktopAssistant;