import { useCallback, useEffect, useState } from "react";
import {
  Cpu,
  Globe,
  HardDrive,
  Monitor,
  MonitorCog,
  RefreshCcw,
} from "lucide-react";

function formatBytes(value) {
  if (!Number.isFinite(value)) {
    return "Not available";
  }

  if (value < 1024) {
    return `${Math.round(value)} bytes`;
  }

  const units = ["KB", "MB", "GB", "TB"];
  let amount = value / 1024;
  let index = 0;

  while (amount >= 1024 && index < units.length - 1) {
    amount /= 1024;
    index += 1;
  }

  return `${amount.toFixed(2)} ${units[index]}`;
}

function readDeviceInformation() {
  const screen = window.screen;
  const userAgentData = navigator.userAgentData;

  return {
    platform:
      userAgentData?.platform ||
      "Not reliably exposed by this browser",

    browserBrands: userAgentData?.brands
      ?.map((brand) => `${brand.brand} ${brand.version}`)
      .join(", "),

    userAgent: navigator.userAgent,

    language: navigator.language || "Not available",

    languages:
      navigator.languages?.join(", ") || "Not available",

    logicalProcessors: navigator.hardwareConcurrency,

    approximateMemory: navigator.deviceMemory,

    screenWidth: screen.width,
    screenHeight: screen.height,

    availableWidth: screen.availWidth,
    availableHeight: screen.availHeight,

    viewportWidth: window.innerWidth,
    viewportHeight: window.innerHeight,

    pixelRatio: window.devicePixelRatio || 1,
    colorDepth: screen.colorDepth,

    touchPoints: navigator.maxTouchPoints ?? 0,

    timeZone:
      Intl.DateTimeFormat().resolvedOptions().timeZone ||
      "Not available",

    deviceTime: new Date().toLocaleString(),

    secureContext: window.isSecureContext,

    origin: window.location.origin,

    reducedMotion: window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches,
  };
}

function InformationCard({ icon: Icon, title, rows }) {
  return (
    <section className="oxygen-glass-deep min-w-0 p-4">
      <h3 className="m-0 flex items-center gap-2 text-base font-bold text-[#075a84]">
        <Icon size={19} aria-hidden="true" />
        {title}
      </h3>

      <dl className="mb-0 mt-4 space-y-3">
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt className="text-xs font-semibold text-[#175c7a]">
              {label}
            </dt>

            <dd className="m-0 mt-1 break-words text-sm font-semibold text-[#064568]">
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function DesktopPropertiesWindow() {
  const [device, setDevice] = useState(readDeviceInformation);

  const [storage, setStorage] = useState({
    loading: true,
    usage: null,
    quota: null,
    error: "",
  });

  const [lastUpdated, setLastUpdated] = useState(
    () => new Date().toLocaleTimeString()
  );

  const updateStorage = useCallback(async (isActive = () => true) => {
    if (!navigator.storage?.estimate) {
      if (isActive()) {
        setStorage({
          loading: false,
          usage: null,
          quota: null,
          error: "Storage estimates are not available in this browser.",
        });
      }

      return;
    }

    try {
      const estimate = await navigator.storage.estimate();

      if (isActive()) {
        setStorage({
          loading: false,
          usage: estimate.usage ?? null,
          quota: estimate.quota ?? null,
          error: "",
        });
      }
    } catch {
      if (isActive()) {
        setStorage({
          loading: false,
          usage: null,
          quota: null,
          error: "The browser could not provide a storage estimate.",
        });
      }
    }
  }, []);

  useEffect(() => {
    let active = true;

    void updateStorage(() => active);

    const updateDisplayInformation = () => {
      setDevice(readDeviceInformation());
      setLastUpdated(new Date().toLocaleTimeString());
    };

    window.addEventListener("resize", updateDisplayInformation);

    return () => {
      active = false;
      window.removeEventListener("resize", updateDisplayInformation);
    };
  }, [updateStorage]);

  const refreshInformation = () => {
    setDevice(readDeviceInformation());
    setLastUpdated(new Date().toLocaleTimeString());

    setStorage((current) => ({
      ...current,
      loading: true,
    }));

    void updateStorage();
  };

  return (
    <div className="flex min-h-full flex-col gap-5 text-[#075a84]">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <span className="oxygen-glass grid h-14 w-14 shrink-0 place-items-center">
            <MonitorCog size={29} aria-hidden="true" />
          </span>

          <div>
            <p className="oxygen-label mb-1">
              Visitor device information
            </p>

            <h2 className="m-0 text-xl font-bold">
              Desktop Properties
            </h2>

            <p className="mt-2 text-sm leading-6 text-[#175c7a]">
              Information reported by your current browser and device.
            </p>
          </div>
        </div>

        <button
          className="oxygen-button flex items-center gap-2"
          onClick={refreshInformation}
          type="button"
        >
          <RefreshCcw size={16} />
          Refresh information
        </button>
      </header>

      <p className="m-0 rounded-xl border border-white/80 bg-white/65 p-4 text-sm leading-6 text-[#175c7a]">
        This is not your operating system’s native settings panel.
        Browsers limit hardware access for privacy. Unavailable values
        are not guessed.
      </p>

      <div className="grid gap-4 sm:grid-cols-2">
        <InformationCard
          icon={Monitor}
          title="Display"
          rows={[
            [
              "Reported screen size",
              `${device.screenWidth} × ${device.screenHeight} CSS pixels`,
            ],
            [
              "Available screen area",
              `${device.availableWidth} × ${device.availableHeight} CSS pixels`,
            ],
            [
              "Browser viewport",
              `${device.viewportWidth} × ${device.viewportHeight} CSS pixels`,
            ],
            ["Device pixel ratio", `${device.pixelRatio}`],
            ["Reported color depth", `${device.colorDepth} bits`],
          ]}
        />

        <InformationCard
          icon={Cpu}
          title="Browser-exposed hardware"
          rows={[
            [
              "Logical processors available to browser",
              device.logicalProcessors ?? "Not available",
            ],
            [
              "Approximate device memory",
              Number.isFinite(device.approximateMemory)
                ? `Approximately ${device.approximateMemory} GB — privacy-limited`
                : "Not exposed by this browser",
            ],
            ["Supported simultaneous touch points", device.touchPoints],
            ["CPU model", "Not exposed by standard browser APIs"],
          ]}
        />

        <InformationCard
          icon={Globe}
          title="Browser and preferences"
          rows={[
            ["Reported operating-system platform", device.platform],
            [
              "Reported browser brands",
              device.browserBrands ||
                "Not exposed — see user-agent details below",
            ],
            ["Preferred language", device.language],
            ["Preferred language list", device.languages],
            ["Device time zone", device.timeZone],
            ["Device date/time at last refresh", device.deviceTime],
            [
              "Device reduced-motion preference",
              device.reducedMotion ? "Reduce motion" : "No preference",
            ],
          ]}
        />

        <InformationCard
          icon={HardDrive}
          title="Website storage estimate"
          rows={[
            [
              "Estimated origin storage usage",
              storage.loading
                ? "Checking…"
                : formatBytes(storage.usage),
            ],
            [
              "Estimated origin storage quota",
              storage.loading
                ? "Checking…"
                : formatBytes(storage.quota),
            ],
            ["Website origin", device.origin],
            ["Secure browser context", device.secureContext ? "Yes" : "No"],
          ]}
        />
      </div>

      {storage.error && (
        <p role="status" className="m-0 text-sm text-[#175c7a]">
          {storage.error}
        </p>
      )}

      <details className="oxygen-glass-deep p-4">
        <summary className="cursor-pointer text-sm font-bold">
          Browser user-agent details
        </summary>

        <p className="mb-0 mt-3 break-all text-sm leading-6">
          {device.userAgent}
        </p>
      </details>

      <footer className="rounded-xl border border-white/75 bg-white/55 p-4 text-sm leading-6 text-[#175c7a]">
        <p className="m-0">
          Storage figures describe this website’s browser-storage
          allocation, not your computer’s total or free disk space.
          Display measurements are reported in CSS pixels, not
          guaranteed physical monitor resolution.
        </p>

        <p className="mb-0 mt-2">
          Last updated: {lastUpdated}
        </p>
      </footer>
    </div>
  );
}

export default DesktopPropertiesWindow;