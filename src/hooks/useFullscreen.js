import { useCallback, useEffect, useState } from "react";

const getFullscreenElement = () =>
  document.fullscreenElement ??
  document.webkitFullscreenElement ??
  null;

export function useFullscreen() {
  const [isFullscreen, setIsFullscreen] = useState(false);

  const isSupported =
    typeof document !== "undefined" &&
    Boolean(
      document.fullscreenEnabled ||
        document.webkitFullscreenEnabled
    );

  useEffect(() => {
    const sync = () => setIsFullscreen(Boolean(getFullscreenElement()));

    sync();
    document.addEventListener("fullscreenchange", sync);
    document.addEventListener("webkitfullscreenchange", sync);

    return () => {
      document.removeEventListener("fullscreenchange", sync);
      document.removeEventListener("webkitfullscreenchange", sync);
    };
  }, []);

  const enterFullscreen = useCallback(async () => {
    const root = document.documentElement;

    try {
      if (root.requestFullscreen) {
        await root.requestFullscreen();
      } else if (root.webkitRequestFullscreen) {
        root.webkitRequestFullscreen();
      }
    } catch {
      setIsFullscreen(Boolean(getFullscreenElement()));
    }
  }, []);

  const exitFullscreen = useCallback(async () => {
    try {
      if (document.exitFullscreen) {
        await document.exitFullscreen();
      } else if (document.webkitExitFullscreen) {
        document.webkitExitFullscreen();
      }
    } catch {
      setIsFullscreen(Boolean(getFullscreenElement()));
    }
  }, []);

  return { isSupported, isFullscreen, enterFullscreen, exitFullscreen };
}