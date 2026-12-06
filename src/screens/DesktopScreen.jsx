import { useState } from "react";
import CreateDesktopItemDialog from "../components/desktop/CreateDesktopItemDialog";
import DesktopContextMenu from "../components/desktop/DesktopContextMenu";
import DesktopIcon from "../components/desktop/DesktopIcon";
import DraggableDesktopShortcut from "../components/desktop/DraggableDesktopShortcut";
import Taskbar from "../components/desktop/Taskbar";
import CrtShell from "../components/effects/CrtShell";
import DesktopPropertiesWindow from "../components/windows/DesktopPropertiesWindow";
import DraggableWindow from "../components/windows/DraggableWindow";
import FileExplorerWindow from "../components/windows/FileExplorerWindow";
import ItemPropertiesWindow from "../components/windows/ItemPropertiesWindow";
import MusicPlayerWindow from "../components/windows/MusicPlayerWindow";
import PersonalizationWindow from "../components/windows/PersonalizationWindow";
import TerminalWindow from "../components/windows/TerminalWindow";
import { desktopApps, getDesktopApp } from "../data/desktopApps";
import AboutWindow from "../components/windows/AboutWindow";
import {
  findNodeById,
  findParentById,
  isNodeInRecycleBin,
} from "../lib/fileSystem";
import { useFileSystemStore } from "../store/useFileSystemStore";
import { useSystemStore } from "../store/useSystemStore";
import { useWindowStore } from "../store/useWindowStore";
import DesktopAssistant from "../components/desktop/DesktopAssistant";
import "../styles/assistant.css";
import FullscreenButton from "../components/desktop/FullscreenButton";
import "../styles/fullscreen.css";

function PlaceholderAppContent({ app }) {
  const Icon = app.icon;

  return (
    <div className="flex min-h-64 flex-col gap-5 text-[#075a84]">
      <header className="flex items-start gap-4">
        <div className="oxygen-glass grid h-16 w-16 shrink-0 place-items-center">
          {Icon && <Icon size={32} strokeWidth={1.4} />}
        </div>

        <div>
          <p className="oxygen-label mb-1">OxygenOS application</p>
          <h2 className="m-0 text-xl font-bold">{app.title}</h2>
          <p className="mt-2 text-sm leading-6 text-[#175c7a]">
            {app.description}
          </p>
        </div>
      </header>

      <div className="oxygen-divider" />

      <section className="oxygen-glass-deep p-4 text-sm leading-6">
        <p className="m-0">
          This portfolio module is ready for your personal content.
        </p>
      </section>
    </div>
  );
}

function DesktopScreen() {
  const [desktopRefreshVersion, setDesktopRefreshVersion] = useState(0);
  const [selectedAppId, setSelectedAppId] = useState(null);
  const [contextMenuPosition, setContextMenuPosition] = useState(null);
  const [createDialogType, setCreateDialogType] = useState(null);

  const closeStartMenu = useSystemStore((state) => state.closeStartMenu);
  const increaseFontScale = useSystemStore(
    (state) => state.increaseFontScale
  );
  const decreaseFontScale = useSystemStore(
    (state) => state.decreaseFontScale
  );
  const desktopShortcutIds = useSystemStore(
    (state) => state.desktopShortcutIds
  );
  const addDesktopShortcut = useSystemStore(
    (state) => state.addDesktopShortcut
  );
  const selectedPropertyItemId = useSystemStore(
    (state) => state.selectedPropertyItemId
  );

  const openWindow = useWindowStore((state) => state.openWindow);

  const fileSystem = useFileSystemStore((state) => state.fileSystem);
  const setCurrentFolderId = useFileSystemStore(
    (state) => state.setCurrentFolderId
  );
  const openFile = useFileSystemStore((state) => state.openFile);
  const createFolder = useFileSystemStore((state) => state.createFolder);
  const createTextFile = useFileSystemStore(
    (state) => state.createTextFile
  );
  const lastError = useFileSystemStore((state) => state.lastError);
  const clearLastError = useFileSystemStore(
    (state) => state.clearLastError
  );

  const refreshDesktop = () => {
  setSelectedAppId(null);
  closeStartMenu();
  closeDesktopContextMenu();

  // Trigger a desktop render without remounting app windows.
  setDesktopRefreshVersion((version) => version + 1);
};

  const closeDesktopContextMenu = () => setContextMenuPosition(null);

  const handleDesktopClick = () => {
    setSelectedAppId(null);
    closeStartMenu();
    closeDesktopContextMenu();
  };

  const launchWindow = (appId) => {
    closeStartMenu();
    closeDesktopContextMenu();
    openWindow(appId);
  };

  const handleOpenApp = (appId) => {
    setSelectedAppId(appId);
    
    if (appId === "about") {
      useSystemStore.getState().setAboutActiveTab("profile");
    }

    if (appId === "recycle-bin") {
      setCurrentFolderId("recycle-bin");
      launchWindow("file-manager");
      return;
    }

    if (appId === "file-manager") {
      setCurrentFolderId("my-files");
    }

    launchWindow(appId);
  };

  const handleDesktopContextMenu = (event) => {
    const target = event.target;

    if (
      target instanceof Element &&
      target.closest(
        ".oxygen-window-layer, .oxygen-taskbar, button, input, textarea, dialog"
      )
    ) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();

    setSelectedAppId(null);
    closeStartMenu();

    const padding = 12;
    const menuWidth = 240;
    const menuHeight = 540;

    setContextMenuPosition({
      x: Math.max(
        padding,
        Math.min(
          event.clientX,
          window.innerWidth - menuWidth - padding
        )
      ),
      y: Math.max(
        padding,
        Math.min(
          event.clientY,
          window.innerHeight - menuHeight - padding
        )
      ),
    });
  };

  const openCreateDialog = (type) => {
    closeDesktopContextMenu();
    clearLastError();
    setCreateDialogType(type);
  };

  const closeCreateDialog = () => {
    clearLastError();
    setCreateDialogType(null);
  };

  const createDesktopItem = (name) => {
    const rootBefore = useFileSystemStore.getState().fileSystem.root;
    const workspaceBefore = findNodeById(rootBefore, "my-files");

    const existingIds = new Set(
      (workspaceBefore?.children ?? []).map((node) => node.id)
    );

    const created =
      createDialogType === "folder"
        ? createFolder("my-files", name)
        : createTextFile("my-files", name);

    if (!created) return false;

    const rootAfter = useFileSystemStore.getState().fileSystem.root;
    const workspaceAfter = findNodeById(rootAfter, "my-files");

    const newNode = workspaceAfter?.children.find(
      (node) => !existingIds.has(node.id)
    );

    if (newNode) {
      addDesktopShortcut(newNode.id);
      setSelectedAppId(`shortcut-${newNode.id}`);
    }

    closeCreateDialog();
    return true;
  };

  const shortcutItems = desktopShortcutIds
    .map((id) => findNodeById(fileSystem.root, id))
    .filter(
      (node) =>
        node &&
        !node.isProtected &&
        !isNodeInRecycleBin(fileSystem.root, node.id)
    );

  const openShortcut = (node) => {
    const latestRoot = useFileSystemStore.getState().fileSystem.root;
    const latestNode = findNodeById(latestRoot, node.id);

    if (
      !latestNode ||
      isNodeInRecycleBin(latestRoot, latestNode.id)
    ) {
      return;
    }

    if (latestNode.type === "folder") {
      setCurrentFolderId(latestNode.id);
    } else {
      const parent = findParentById(latestRoot, latestNode.id);
      if (parent) setCurrentFolderId(parent.id);
      openFile(latestNode.id);
    }

    launchWindow("file-manager");
  };

  const selectedPropertyItem = selectedPropertyItemId
    ? findNodeById(fileSystem.root, selectedPropertyItemId)
    : null;

  const selectedPropertyParent = selectedPropertyItem
    ? findParentById(fileSystem.root, selectedPropertyItem.id)
    : null;

  const renderWindowContent = (app) => {
    switch (app.id) {
      case "about":
      return <AboutWindow />;

      case "terminal":
        return <TerminalWindow />;

      case "file-manager":
        return <FileExplorerWindow />;

      case "personalization":
        return <PersonalizationWindow />;

      case "music-player":
        return <MusicPlayerWindow />;

      case "desktop-properties":
        return <DesktopPropertiesWindow />;

      case "item-properties":
        return (
          <ItemPropertiesWindow
            item={selectedPropertyItem}
            parentName={selectedPropertyParent?.name ?? "OxygenOS"}
          />
        );

      default:
        return <PlaceholderAppContent app={app} />;
    }
  };

  const windowApps = [
    ...new Map(
      [
        ...desktopApps.filter(
  (app) =>
    app.id !== "recycle-bin" &&
    app.id !== "contact"
),
        getDesktopApp("file-manager"),
        getDesktopApp("personalization"),
        getDesktopApp("music-player"),
        getDesktopApp("desktop-properties"),
        getDesktopApp("item-properties"),
      ]
        .filter(Boolean)
        .map((app) => [app.id, app])
    ).values(),
  ];

  return (
    <CrtShell>
      <main
        className="oxygen-os relative min-h-screen overflow-visible pb-20"
        data-desktop-refresh={desktopRefreshVersion}
        onClick={handleDesktopClick}
        onContextMenu={handleDesktopContextMenu}
      >
        <section
          aria-label="OxygenOS desktop applications"
          className="relative z-20 flex max-h-[calc(100dvh-88px)] w-max flex-col gap-2 overflow-y-auto px-4 pt-5"
          onClick={(event) => event.stopPropagation()}
          onContextMenu={(event) => {
            event.preventDefault();
            event.stopPropagation();
          }}
        >
          {desktopApps
            .filter((app) => app.id !== "contact")
            .map((app) => (
            <DesktopIcon
              key={app.id}
              app={app}
              isSelected={selectedAppId === app.id}
              onClick={() => {
                setSelectedAppId(app.id);
                closeDesktopContextMenu();
              }}
              onDoubleClick={() => handleOpenApp(app.id)}
            />
          ))}
        </section>

        <section
          aria-label="Visitor desktop shortcuts"
          className="oxygen-shortcut-layer"
        >
          {shortcutItems.map((node, index) => (
            <DraggableDesktopShortcut
              key={node.id}
              node={node}
              index={index}
              selected={selectedAppId === `shortcut-${node.id}`}
              onSelect={() => {
                setSelectedAppId(`shortcut-${node.id}`);
                closeDesktopContextMenu();
              }}
              onOpen={() => openShortcut(node)}
            />
          ))}
        </section>

        <FullscreenButton />
        <DesktopAssistant />

        {windowApps.map((app) => (
          <DraggableWindow key={app.id} app={app}>
            {renderWindowContent(app)}
          </DraggableWindow>
        ))}

        <DesktopContextMenu
          position={contextMenuPosition}
          onRefresh={refreshDesktop}
          onClose={closeDesktopContextMenu}
          onCreateFolder={() => openCreateDialog("folder")}
          onCreateTextFile={() => openCreateDialog("file")}
          onOpenTerminal={() => launchWindow("terminal")}
          onOpenPersonalization={() => launchWindow("personalization")}
          onOpenDesktopProperties={() =>
            launchWindow("desktop-properties")
          }
          onIncreaseFont={() => {
            increaseFontScale();
            closeDesktopContextMenu();
          }}
          onDecreaseFont={() => {
            decreaseFontScale();
            closeDesktopContextMenu();
          }}
        />

        {createDialogType && (
          <CreateDesktopItemDialog
            type={createDialogType}
            errorMessage={lastError}
            onCreate={createDesktopItem}
            onCancel={closeCreateDialog}
          />
        )}

        <Taskbar />
      </main>
    </CrtShell>
  );
}

export default DesktopScreen;