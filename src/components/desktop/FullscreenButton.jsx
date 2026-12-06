import { Maximize2, Minimize2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useFullscreen } from "../../hooks/useFullscreen";

function FullscreenButton() {
  const {
    isSupported,
    isFullscreen,
    enterFullscreen,
    exitFullscreen,
  } = useFullscreen();

  const [showNotice, setShowNotice] = useState(false);
  const okButtonRef = useRef(null);

  useEffect(() => {
    if (!showNotice) return;

    okButtonRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === "Escape") setShowNotice(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showNotice]);

  if (!isSupported) return null;

  const handleButtonClick = () => {
    if (isFullscreen) {
      exitFullscreen();
    } else {
      setShowNotice(true);
    }
  };

  const handleConfirm = () => {
    setShowNotice(false);
    enterFullscreen();
  };

  const label = isFullscreen
    ? "Exit full screen"
    : "Enter full screen";

  return (
    <>
      <button
        type="button"
        className="oxygen-fullscreen-button"
        onClick={handleButtonClick}
        onContextMenu={(event) => event.stopPropagation()}
        aria-label={label}
        title={label}
      >
        {isFullscreen ? (
          <Minimize2 size={17} aria-hidden="true" />
        ) : (
          <Maximize2 size={17} aria-hidden="true" />
        )}
      </button>

      {showNotice && (
        <div
          className="oxygen-fullscreen-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShowNotice(false);
            }
          }}
        >
          <div
            className="oxygen-fullscreen-dialog"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="oxygen-fullscreen-title"
            aria-describedby="oxygen-fullscreen-description"
          >
            <div className="oxygen-fullscreen-dialog-title">
              <span id="oxygen-fullscreen-title">
                Full Screen Mode
              </span>
            </div>

            <div className="oxygen-fullscreen-dialog-body">
              <p id="oxygen-fullscreen-description">
                OxygenOS will fill your whole screen, hiding the
                browser bars. You can exit any time by clicking the
                same full screen button again.
              </p>

              <div className="oxygen-fullscreen-dialog-actions">
                <button
                  ref={okButtonRef}
                  type="button"
                  className="oxygen-fullscreen-ok"
                  onClick={handleConfirm}
                >
                  OK
                </button>

                <button
                  type="button"
                  className="oxygen-fullscreen-cancel"
                  onClick={() => setShowNotice(false)}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default FullscreenButton;