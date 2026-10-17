import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  findNodeById,
  isNodeInRecycleBin,
} from "../../lib/fileSystem";
import { useFileSystemStore } from "../../store/useFileSystemStore";
import { useSystemStore } from "../../store/useSystemStore";
import { useWindowStore } from "../../store/useWindowStore";

function ActionDialog({
  title,
  description,
  initialValue,
  isRename,
  confirmLabel,
  dangerous,
  onCancel,
  onConfirm,
}) {
  const dialogRef = useRef(null);
  const [value, setValue] = useState(initialValue ?? "");
  const [error, setError] = useState("");

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();

    return () => {
      if (dialog.open) dialog.close();
    };
  }, []);

  const submit = (event) => {
    event.preventDefault();

    const result = onConfirm(value);

    if (result !== true) {
      setError(
        typeof result === "string"
          ? result
          : "The action could not be completed."
      );
    }
  };

  return createPortal(
    <dialog
      ref={dialogRef}
      className="oxygen-action-dialog oxygen-glass"
      aria-labelledby="oxygen-item-dialog-title"
      onCancel={(event) => {
        event.preventDefault();
        onCancel();
      }}
      onClick={(event) => event.stopPropagation()}
      onPointerDown={(event) => event.stopPropagation()}
      onContextMenu={(event) => {
        event.preventDefault();
        event.stopPropagation();
      }}
    >
      <form onSubmit={submit}>
        <h2
          id="oxygen-item-dialog-title"
          className="m-0 text-xl font-bold text-[#075a84]"
        >
          {title}
        </h2>

        <p className="my-4 text-sm leading-6 text-[#175c7a]">
          {description}
        </p>

        {isRename && (
          <label className="block">
            <span className="oxygen-label mb-2 block">New name</span>

            <input
              autoFocus
              className="oxygen-input"
              maxLength={120}
              value={value}
              onChange={(event) => setValue(event.target.value)}
              required
            />
          </label>
        )}

        {error && (
          <p
            role="alert"
            className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-800"
          >
            {error}
          </p>
        )}

        <footer className="mt-6 flex justify-end gap-2">
          <button
            autoFocus={!isRename}
            className="oxygen-button"
            onClick={onCancel}
            type="button"
          >
            Cancel
          </button>

          <button
            className={`oxygen-button ${
              dangerous ? "oxygen-button-danger" : ""
            }`}
            type="submit"
          >
            {confirmLabel}
          </button>
        </footer>
      </form>
    </dialog>,
    document.body
  );
}

function ItemMenu({ position, actions, onClose }) {
  const menuRef = useRef(null);
  const returnFocusRef = useRef(document.activeElement);

  useLayoutEffect(() => {
    const menu = menuRef.current;
    const rect = menu.getBoundingClientRect();
    const padding = 8;

    menu.style.left = `${Math.max(
      padding,
      Math.min(position.x, window.innerWidth - rect.width - padding)
    )}px`;

    menu.style.top = `${Math.max(
      padding,
      Math.min(position.y, window.innerHeight - rect.height - padding)
    )}px`;

    menu.querySelector("button")?.focus();

    return () => {
      const element = returnFocusRef.current;
      if (element?.isConnected) element.focus();
    };
  }, [position]);

  const onKeyDown = (event) => {
    event.stopPropagation();

    const buttons = [...menuRef.current.querySelectorAll("button")];
    const index = buttons.indexOf(document.activeElement);

    if (event.key === "Escape" || event.key === "Tab") {
      event.preventDefault();
      onClose();
      return;
    }

    let nextIndex;

    if (event.key === "ArrowDown") {
      nextIndex = (index + 1) % buttons.length;
    } else if (event.key === "ArrowUp") {
      nextIndex = (index - 1 + buttons.length) % buttons.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = buttons.length - 1;
    }

    if (nextIndex !== undefined) {
      event.preventDefault();
      buttons[nextIndex]?.focus();
    }
  };

  return createPortal(
    <div
      className="oxygen-item-menu-layer"
      onPointerDown={onClose}
      onClick={(event) => event.stopPropagation()}
      onContextMenu={(event) => {
        event.preventDefault();
        event.stopPropagation();
        onClose();
      }}
    >
      <div
        ref={menuRef}
        role="menu"
        aria-label="Item actions"
        className="oxygen-item-menu"
        style={{ left: position.x, top: position.y }}
        onPointerDown={(event) => event.stopPropagation()}
        onKeyDown={onKeyDown}
      >
        {actions.map((action) => (
          <button
            key={action.label}
            role="menuitem"
            type="button"
            className={action.dangerous ? "is-dangerous" : ""}
            onClick={() => {
              onClose();
              action.run();
            }}
          >
            {action.label}
          </button>
        ))}
      </div>
    </div>,
    document.body
  );
}

function ItemActions({
  nodeId,
  onOpen,
  isDesktopShortcut = false,
  children,
  className = "",
  style,
}) {
  const [menuPosition, setMenuPosition] = useState(null);
  const [dialogAction, setDialogAction] = useState(null);

  const fileSystem = useFileSystemStore((state) => state.fileSystem);
  const node = findNodeById(fileSystem.root, nodeId);
  const inBin = isNodeInRecycleBin(fileSystem.root, nodeId);

  if (!node) return null;

  const showProperties = () => {
    useSystemStore.getState().setSelectedPropertyItemId(node.id);
    useWindowStore.getState().openWindow("item-properties");
  };

  const actions = [];

  if (!inBin) {
    actions.push({ label: "Open", run: onOpen });

    if (!node.isProtected) {
      actions.push({
        label: "Rename",
        run: () => setDialogAction("rename"),
      });

      if (!isDesktopShortcut) {
        actions.push({
          label: "Add desktop shortcut",
          run: () =>
            useSystemStore.getState().addDesktopShortcut(node.id),
        });
      }

      actions.push({
        label: "Move to Recycle Bin",
        dangerous: true,
        run: () => setDialogAction("delete"),
      });
    }
  } else if (node.originalParentId) {
    actions.push({
      label: "Restore",
      run: () => setDialogAction("restore"),
    });

    actions.push({
      label: "Delete permanently",
      dangerous: true,
      run: () => setDialogAction("permanent"),
    });
  }

  if (isDesktopShortcut) {
    actions.push({
      label: "Remove shortcut only",
      run: () =>
        useSystemStore.getState().removeDesktopShortcut(node.id),
    });
  }

  actions.push({ label: "Properties", run: showProperties });

  const confirmAction = (value) => {
    const store = useFileSystemStore.getState();
    let success = false;

    if (dialogAction === "rename") {
      if (/[\\/\u0000-\u001f]/.test(value)) {
        return "Names cannot contain slashes or control characters.";
      }

      success = store.renameNode(node.id, value);
    } else if (dialogAction === "delete") {
      success = store.moveToRecycleBin(node.id);
    } else if (dialogAction === "restore") {
      success = store.restoreFromRecycleBin(node.id);
    } else if (dialogAction === "permanent") {
      success = store.permanentlyDelete(node.id);

      if (success) {
        useSystemStore.getState().removeDesktopShortcut(node.id);
      }
    }

    if (!success) {
      return (
        useFileSystemStore.getState().lastError ||
        "This action could not be completed."
      );
    }

    setDialogAction(null);
    return true;
  };

  const titles = {
    rename: "Rename item",
    delete: "Move item to Recycle Bin?",
    restore: "Restore item?",
    permanent: "Permanently delete item?",
  };

  const descriptions = {
    rename: `Choose a new name for "${node.name}".`,
    delete: `"${node.name}" will move to Recycle Bin. You can restore it later.`,
    restore: `"${node.name}" will return to its original folder, or My Files if that location is unavailable.`,
    permanent: `"${node.name}" and its contents will be permanently removed from this browser workspace. This cannot be undone.`,
  };

  return (
    <>
      <div
        className={className}
        style={style}
        onContextMenu={(event) => {
          event.preventDefault();
          event.stopPropagation();

          setMenuPosition({
            x: event.clientX,
            y: event.clientY,
          });
        }}
      >
        {children}
      </div>

      {menuPosition && (
        <ItemMenu
          position={menuPosition}
          actions={actions}
          onClose={() => setMenuPosition(null)}
        />
      )}

      {dialogAction && (
        <ActionDialog
          title={titles[dialogAction]}
          description={descriptions[dialogAction]}
          initialValue={node.name}
          isRename={dialogAction === "rename"}
          confirmLabel={
            dialogAction === "rename"
              ? "Save name"
              : dialogAction === "restore"
                ? "Restore"
                : dialogAction === "permanent"
                  ? "Delete permanently"
                  : "Move to Bin"
          }
          dangerous={["delete", "permanent"].includes(dialogAction)}
          onCancel={() => setDialogAction(null)}
          onConfirm={confirmAction}
        />
      )}
    </>
  );
}

export default ItemActions;