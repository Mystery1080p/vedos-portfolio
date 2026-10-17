import { FileText, FolderOpen, Info } from "lucide-react";
import { formatFileDate } from "../../lib/fileSystem";

function PropertyField({ label, children }) {
  return (
    <div className="oxygen-glass-deep min-w-0 p-3">
      <p className="oxygen-label mb-2">{label}</p>

      <div className="break-words text-sm font-semibold text-[#075a84]">
        {children}
      </div>
    </div>
  );
}

function ItemPropertiesWindow({ item, parentName = "Unknown" }) {
  if (!item) {
    return (
      <section className="oxygen-glass-deep p-5 text-[#075a84]">
        <h2 className="m-0 text-lg font-bold">
          Item unavailable
        </h2>

        <p className="mt-3 text-sm leading-6">
          This file or folder no longer exists, or no item has been selected.
          Close this window and open Properties on an available item.
        </p>
      </section>
    );
  }

  const isFolder = item.type === "folder";
  const Icon = isFolder ? FolderOpen : FileText;

  const content = item.content ?? "";
  const textSizeBytes = new Blob([content]).size;

  return (
    <div className="flex min-h-full flex-col gap-5 text-[#075a84]">
      <header className="flex items-start gap-4">
        <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl border border-white/85 bg-sky-100/70 text-[#0878ad] shadow-[inset_0_1px_rgba(255,255,255,0.95),0_0.35rem_0.8rem_rgba(0,88,140,0.2)]">
          <Icon size={31} strokeWidth={1.4} />
        </span>

        <div className="min-w-0">
          <p className="oxygen-label mb-1">
            OxygenOS item properties
          </p>

          <h2 className="m-0 break-words text-xl font-bold">
            {item.name}
          </h2>

          <p className="mt-2 text-sm text-[#175c7a]">
            {isFolder ? "Folder" : "Plain text document"}
          </p>
        </div>
      </header>

      <div className="oxygen-divider" />

      <section className="grid gap-3 sm:grid-cols-2">
        <PropertyField label="Name">
          {item.name}
        </PropertyField>

        <PropertyField label="Type">
          {isFolder ? "Folder" : "Text document (.txt)"}
        </PropertyField>

        <PropertyField label="Parent folder">
          {parentName}
        </PropertyField>

        <PropertyField label="Protection">
          {item.isProtected
            ? "Protected OxygenOS item"
            : "Editable workspace item"}
        </PropertyField>

        <PropertyField label="Created">
          {formatFileDate(item.createdAt)}
        </PropertyField>

        <PropertyField label="Modified">
          {formatFileDate(item.updatedAt)}
        </PropertyField>

        {item.deletedAt && (
          <PropertyField label="Deleted">
            {formatFileDate(item.deletedAt)}
          </PropertyField>
        )}
      </section>

      <section className="oxygen-glass-deep p-4">
        <div className="flex items-center gap-2">
          <Info size={17} aria-hidden="true" />

          <h3 className="m-0 text-sm font-bold">
            {isFolder ? "Folder contents" : "Text content"}
          </h3>
        </div>

        {isFolder ? (
          <p className="mb-0 mt-3 text-sm">
            {(item.children ?? []).length} direct item(s)
          </p>
        ) : (
          <div className="mt-3 space-y-2 text-sm">
            <p className="m-0">
              {content.length.toLocaleString()} characters
            </p>

            <p className="m-0">
              {textSizeBytes.toLocaleString()} bytes of UTF-8 text
            </p>
          </div>
        )}
      </section>

      <footer className="rounded-xl border border-white/70 bg-white/50 p-4 text-sm leading-6 text-[#175c7a]">
        This item belongs to the local OxygenOS browser workspace.
        It is not a file on the visitor’s physical operating-system desktop.
      </footer>
    </div>
  );
}

export default ItemPropertiesWindow;