import { FileText, FolderOpen } from "lucide-react";
import { useRef } from "react";
import { useSystemStore } from "../../store/useSystemStore";
import DesktopIcon from "./DesktopIcon";
import ItemActions from "../files/ItemActions";

function clampPosition(position) {
  return {
    x: Math.max(0, Math.min(position.x, window.innerWidth - 100)),
    y: Math.max(0, Math.min(position.y, window.innerHeight - 190)),
  };
}

function DraggableDesktopShortcut({
  node,
  index,
  selected,
  onSelect,
  onOpen,
}) {
  const dragRef = useRef(null);
  const suppressClickRef = useRef(false);

  const savedPosition = useSystemStore(
    (state) => state.desktopShortcutPositions?.[node.id]
  );

  const setPosition = useSystemStore(
    (state) => state.setDesktopShortcutPosition
  );

  const position = clampPosition(
    savedPosition ?? {
      x: 340 + Math.floor(index / 4) * 108,
      y: 70 + (index % 4) * 108,
    }
  );

  const pointerDown = (event) => {
    if (event.button !== 0) return;

    suppressClickRef.current = false;

    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      origin: position,
      moved: false,
      captureTarget: event.target,
    };

    onSelect();
    event.stopPropagation();
  };

  const pointerMove = (event) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;

    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;

    if (!drag.moved && Math.hypot(dx, dy) < 6) return;

    if (!drag.moved) {
      drag.moved = true;
      drag.captureTarget.setPointerCapture(event.pointerId);
    }

    suppressClickRef.current = true;

    setPosition(
      node.id,
      clampPosition({
        x: drag.origin.x + dx,
        y: drag.origin.y + dy,
      })
    );

    event.preventDefault();
  };

  const finishDrag = (event) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;

    if (drag.captureTarget.hasPointerCapture(event.pointerId)) {
      drag.captureTarget.releasePointerCapture(event.pointerId);
    }

    dragRef.current = null;
  };

  return (
    <ItemActions
      nodeId={node.id}
      isDesktopShortcut
      onOpen={onOpen}
      className="oxygen-draggable-shortcut"
      style={{ left: position.x, top: position.y }}
    >
      <div
        onPointerDown={pointerDown}
        onPointerMove={pointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        onClickCapture={(event) => {
          if (suppressClickRef.current) {
            event.preventDefault();
            event.stopPropagation();
          }
        }}
        onDragStart={(event) => event.preventDefault()}
      >
        <DesktopIcon
          app={{
            id: `shortcut-${node.id}`,
            title: node.name,
            icon: node.type === "folder" ? FolderOpen : FileText,
          }}
          isSelected={selected}
          onClick={onSelect}
          onDoubleClick={() => {
            if (!suppressClickRef.current) onOpen();
          }}
        />
      </div>
    </ItemActions>
  );
}

export default DraggableDesktopShortcut;