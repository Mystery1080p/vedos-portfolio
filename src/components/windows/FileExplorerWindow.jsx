import {
  ChevronLeft,
  FilePenLine,
  FileText,
  FolderOpen,
  FolderPlus,
  MoreHorizontal,
  Recycle,
  RefreshCcw,
  Save,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import ItemActions from "../files/ItemActions";
import {
  canCreateInFolder,
  findNodeById,
  findParentById,
  formatFileDate,
  getPathLabel,
  isNodeInRecycleBin,
} from "../../lib/fileSystem";
import { useFileSystemStore } from "../../store/useFileSystemStore";
import { useWindowStore } from "../../store/useWindowStore";

const PORTFOLIO_APP_IDS = new Set([
  "about",
  "projects",
  "terminal",
  "contact",
]);

function ErrorNotice({ message }) {
  if (!message) return null;

  return (
    <p
      role="alert"
      className="rounded-xl border border-red-200 bg-red-50/90 px-3 py-2 text-sm text-red-800"
    >
      {message}
    </p>
  );
}

function FileExplorerWindow() {
  const fileSystem = useFileSystemStore((state) => state.fileSystem);
  const currentFolderId = useFileSystemStore(
    (state) => state.currentFolderId
  );
  const openFileId = useFileSystemStore((state) => state.openFileId);
  const lastError = useFileSystemStore((state) => state.lastError);

  const setCurrentFolderId = useFileSystemStore(
    (state) => state.setCurrentFolderId
  );
  const openFile = useFileSystemStore((state) => state.openFile);
  const closeFile = useFileSystemStore((state) => state.closeFile);
  const createFolder = useFileSystemStore((state) => state.createFolder);
  const createTextFile = useFileSystemStore(
    (state) => state.createTextFile
  );
  const saveFileContent = useFileSystemStore(
    (state) => state.saveFileContent
  );
  const emptyRecycleBin = useFileSystemStore(
    (state) => state.emptyRecycleBin
  );
  const resetWorkspace = useFileSystemStore(
    (state) => state.resetWorkspace
  );

  const openWindow = useWindowStore((state) => state.openWindow);

  const [newFolderName, setNewFolderName] = useState("");
  const [newFileName, setNewFileName] = useState("");
  const [draftContent, setDraftContent] = useState("");
  const [saveMessage, setSaveMessage] = useState("");

  const currentFolder = findNodeById(
    fileSystem.root,
    currentFolderId
  );

  const openFileNode = openFileId
    ? findNodeById(fileSystem.root, openFileId)
    : null;

  const currentLocationInBin = isNodeInRecycleBin(
    fileSystem.root,
    currentFolderId
  );

  const isRecycleBin = currentFolderId === "recycle-bin";

  const canCreateItems = canCreateInFolder(
    fileSystem.root,
    currentFolderId
  );

  const parentFolder = currentFolder
    ? findParentById(fileSystem.root, currentFolder.id)
    : null;

  const canEditOpenFile = Boolean(
    openFileNode?.type === "file" &&
      !openFileNode.isProtected &&
      !isNodeInRecycleBin(fileSystem.root, openFileNode.id)
  );

  const sortedChildren = useMemo(() => {
    return [...(currentFolder?.children ?? [])].sort((a, b) => {
      if (a.type !== b.type) {
        return a.type === "folder" ? -1 : 1;
      }

      return a.name.localeCompare(b.name);
    });
  }, [currentFolder]);

  useEffect(() => {
    const root = useFileSystemStore.getState().fileSystem.root;
    const file = openFileId ? findNodeById(root, openFileId) : null;

    setDraftContent(file?.content ?? "");
    setSaveMessage("");
  }, [openFileId]);

  const handleOpenNode = (node) => {
    if (isNodeInRecycleBin(fileSystem.root, node.id)) return;

    if (PORTFOLIO_APP_IDS.has(node.id)) {
      openWindow(node.id);
      return;
    }

    if (node.type === "folder") {
      setCurrentFolderId(node.id);
    } else {
      openFile(node.id);
    }
  };

  const handleCreateFolder = (event) => {
    event.preventDefault();
    if (!canCreateItems) return;

    if (createFolder(currentFolderId, newFolderName)) {
      setNewFolderName("");
    }
  };

  const handleCreateFile = (event) => {
    event.preventDefault();
    if (!canCreateItems) return;

    if (createTextFile(currentFolderId, newFileName)) {
      setNewFileName("");
    }
  };

  const handleSaveFile = () => {
    if (!canEditOpenFile) return;

    if (saveFileContent(openFileNode.id, draftContent)) {
      setSaveMessage("Saved locally.");
    }
  };

  const handleEmptyBin = () => {
    if (
      window.confirm(
        "Permanently delete everything in Recycle Bin? This cannot be undone."
      )
    ) {
      emptyRecycleBin();
    }
  };

  const handleResetWorkspace = () => {
    if (
      window.confirm(
        "Reset My Files and Recycle Bin? All visitor-created workspace items will be removed. Music is not affected."
      )
    ) {
      resetWorkspace();
    }
  };

  if (!currentFolder || currentFolder.type !== "folder") {
    return (
      <section className="oxygen-glass-deep p-5 text-[#075a84]">
        <h2 className="text-lg font-bold">
          This folder is no longer available
        </h2>

        <button
          className="oxygen-button mt-3"
          onClick={() => setCurrentFolderId("my-files")}
          type="button"
        >
          Return to My Files
        </button>
      </section>
    );
  }

  if (openFileNode?.type === "file") {
    return (
      <div
        className="flex min-h-full flex-col gap-4 text-[#075a84]"
        onContextMenu={(event) => event.stopPropagation()}
      >
        <header className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="oxygen-label mb-1">OxygenOS Notepad</p>

            <h2 className="m-0 flex items-center gap-2 break-all text-xl font-bold">
              <FileText className="shrink-0" size={22} />
              {openFileNode.name}
            </h2>

            <p className="mt-2 text-sm text-[#175c7a]">
              Modified: {formatFileDate(openFileNode.updatedAt)}
            </p>
          </div>

          <div className="flex gap-2">
            {canEditOpenFile && (
              <button
                className="oxygen-button flex items-center gap-2"
                onClick={handleSaveFile}
                type="button"
              >
                <Save size={15} />
                Save
              </button>
            )}

            <button
              className="oxygen-button flex items-center gap-2"
              onClick={closeFile}
              type="button"
            >
              <X size={15} />
              Close editor
            </button>
          </div>
        </header>

        <ErrorNotice message={lastError} />

        {!canEditOpenFile && (
          <p className="rounded-xl bg-white/60 p-3 text-sm">
            This document is read-only. Restore deleted items before editing.
          </p>
        )}

        <textarea
          aria-label={`Editing ${openFileNode.name}`}
          className="oxygen-input min-h-72 flex-1 resize-y font-mono text-base leading-7"
          value={draftContent}
          readOnly={!canEditOpenFile}
          spellCheck={false}
          onChange={(event) => {
            setDraftContent(event.target.value);
            setSaveMessage("");
          }}
          onKeyDown={(event) => {
            if (
              (event.ctrlKey || event.metaKey) &&
              event.key.toLowerCase() === "s"
            ) {
              event.preventDefault();
              handleSaveFile();
            }
          }}
        />

        <footer className="flex flex-wrap justify-between gap-2 text-sm">
          <span role="status">{saveMessage || "Save before closing."}</span>
          <span>{draftContent.length} characters</span>
        </footer>
      </div>
    );
  }

  return (
    <div
      className="flex min-h-full flex-col gap-4 text-[#075a84]"
      onContextMenu={(event) => event.stopPropagation()}
    >
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="oxygen-label mb-1">OxygenOS File Explorer</p>

          <h2 className="m-0 flex items-center gap-2 text-xl font-bold">
            {isRecycleBin ? (
              <Recycle size={23} />
            ) : (
              <FolderOpen size={23} />
            )}
            {currentFolder.name}
          </h2>

          <p className="mt-2 break-words text-sm text-[#175c7a]">
            {getPathLabel(fileSystem.root, currentFolder.id)}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            className="oxygen-button"
            onClick={() => setCurrentFolderId("my-files")}
            type="button"
          >
            My Files
          </button>

          {parentFolder && (
            <button
              className="oxygen-button flex items-center gap-2"
              onClick={() => setCurrentFolderId(parentFolder.id)}
              type="button"
            >
              <ChevronLeft size={15} />
              Up
            </button>
          )}

          {isRecycleBin ? (
            <button
              className="oxygen-button oxygen-button-danger flex items-center gap-2"
              disabled={!sortedChildren.length}
              onClick={handleEmptyBin}
              type="button"
            >
              <Trash2 size={15} />
              Empty Bin
            </button>
          ) : currentFolder.id === "my-files" ? (
            <button
              className="oxygen-button flex items-center gap-2"
              onClick={handleResetWorkspace}
              type="button"
            >
              <RefreshCcw size={15} />
              Reset workspace
            </button>
          ) : null}
        </div>
      </header>

      <ErrorNotice message={lastError} />

      {canCreateItems && (
        <section className="grid gap-3 sm:grid-cols-2">
          <form
            className="oxygen-glass-deep p-3"
            onSubmit={handleCreateFolder}
          >
            <label
              className="oxygen-label mb-2 block"
              htmlFor="oxygen-new-folder"
            >
              New folder
            </label>

            <div className="flex gap-2">
              <input
                id="oxygen-new-folder"
                className="oxygen-input min-w-0 flex-1"
                placeholder="Folder name"
                value={newFolderName}
                onChange={(event) =>
                  setNewFolderName(event.target.value)
                }
                maxLength={120}
                required
              />

              <button
                aria-label="Create folder"
                className="oxygen-button"
                type="submit"
              >
                <FolderPlus size={18} />
              </button>
            </div>
          </form>

          <form
            className="oxygen-glass-deep p-3"
            onSubmit={handleCreateFile}
          >
            <label
              className="oxygen-label mb-2 block"
              htmlFor="oxygen-new-text-file"
            >
              New text file
            </label>

            <div className="flex gap-2">
              <input
                id="oxygen-new-text-file"
                className="oxygen-input min-w-0 flex-1"
                placeholder="notes.txt"
                value={newFileName}
                onChange={(event) =>
                  setNewFileName(event.target.value)
                }
                maxLength={120}
                required
              />

              <button
                aria-label="Create text file"
                className="oxygen-button"
                type="submit"
              >
                <FilePenLine size={18} />
              </button>
            </div>
          </form>
        </section>
      )}

      {!canCreateItems && (
        <p className="rounded-xl border border-white/70 bg-white/55 p-3 text-sm leading-6">
          {currentLocationInBin
            ? "Right-click a deleted item to restore it or delete it permanently. Deleted items cannot be edited here."
            : "This is a protected system location. Create new files and folders in My Files or your own workspace folders."}
        </p>
      )}

      <section className="oxygen-glass-deep min-h-64 flex-1 p-3">
        {!sortedChildren.length ? (
          <div className="grid min-h-52 place-items-center text-center">
            <div>
              {isRecycleBin ? (
                <Recycle className="mx-auto mb-3" size={42} />
              ) : (
                <FolderOpen className="mx-auto mb-3" size={42} />
              )}

              <p className="font-semibold">
                {isRecycleBin
                  ? "Recycle Bin is empty."
                  : "This folder is empty."}
              </p>
            </div>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {sortedChildren.map((node) => (
              <ItemActions
                key={node.id}
                nodeId={node.id}
                onOpen={() => handleOpenNode(node)}
              >
                <article className="flex h-full items-center gap-3 rounded-xl border border-white/75 bg-white/45 p-3">
                  <button
                    aria-label={`Open ${node.name}`}
                    className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-white/80 bg-sky-100/70 text-[#075a84]"
                    onClick={() => handleOpenNode(node)}
                    disabled={currentLocationInBin}
                    type="button"
                  >
                    {node.type === "folder" ? (
                      <FolderOpen size={23} />
                    ) : (
                      <FileText size={23} />
                    )}
                  </button>

                  <div className="min-w-0 flex-1">
                    <button
                      className="block max-w-full truncate text-left text-sm font-bold"
                      onClick={() => handleOpenNode(node)}
                      disabled={currentLocationInBin}
                      type="button"
                    >
                      {node.name}
                    </button>

                    <p className="mb-0 mt-1 text-xs leading-5 text-[#175c7a]">
                      {node.type === "folder" ? "Folder" : "Text file"}
                      {" · "}
                      {formatFileDate(
                        node.deletedAt ?? node.updatedAt
                      )}
                    </p>
                  </div>

                  <button
                    aria-label={`Actions for ${node.name}`}
                    title="Open item actions"
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-white/80 bg-white/60 text-[#075a84]"
                    onClick={(event) => {
                      event.stopPropagation();

                      const rect =
                        event.currentTarget.getBoundingClientRect();

                      event.currentTarget.dispatchEvent(
                        new MouseEvent("contextmenu", {
                          bubbles: true,
                          cancelable: true,
                          clientX: rect.left,
                          clientY: rect.bottom,
                        })
                      );
                    }}
                    type="button"
                  >
                    <MoreHorizontal size={18} />
                  </button>
                </article>
              </ItemActions>
            ))}
          </div>
        )}
      </section>

      <footer className="flex flex-wrap justify-between gap-2 text-sm">
        <span>{sortedChildren.length} item(s)</span>
        <span>Saved in this browser workspace</span>
      </footer>
    </div>
  );
}

export default FileExplorerWindow;