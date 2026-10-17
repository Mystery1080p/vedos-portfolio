export const FILE_SYSTEM_STORAGE_KEY = "oxygenos-virtual-file-system";

export const PROTECTED_ROOT_IDS = [
  "about",
  "projects",
  "terminal",
  "contact",
  "my-files",
  "recycle-bin",
];

export const createId = () =>
  `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

export function createInitialFileSystem() {
  const now = new Date().toISOString();

  const createSystemFolder = (id, name, extra = {}) => ({
    id,
    name,
    type: "folder",
    createdAt: now,
    updatedAt: now,
    isProtected: true,
    children: [],
    ...extra,
  });

  return {
    root: createSystemFolder("root", "OxygenOS", {
      children: [
        createSystemFolder("about", "About Me"),
        createSystemFolder("projects", "Projects"),
        createSystemFolder("terminal", "Terminal"),
        createSystemFolder("contact", "Contact Me"),

        createSystemFolder("my-files", "My Files", {
          children: [
            {
              id: "welcome-note",
              name: "welcome.txt",
              type: "file",
              createdAt: now,
              updatedAt: now,
              isProtected: false,
              content:
                "Welcome to My Files!\n\nCreate folders and text files here. Your workspace is saved locally in this browser.\n\nTip: Deleted files move to the OxygenOS Recycle Bin.",
            },
          ],
        }),

        createSystemFolder("recycle-bin", "Recycle Bin", {
          isRecycleBin: true,
        }),
      ],
    }),
  };
}

export function findNodeById(node, nodeId) {
  if (!node || !nodeId) return null;
  if (node.id === nodeId) return node;
  if (node.type !== "folder") return null;

  for (const child of node.children ?? []) {
    const found = findNodeById(child, nodeId);
    if (found) return found;
  }

  return null;
}

export function findParentById(node, childId) {
  if (!node || node.type !== "folder") return null;

  for (const child of node.children ?? []) {
    if (child.id === childId) return node;

    const parent = findParentById(child, childId);
    if (parent) return parent;
  }

  return null;
}

export function isNodeInRecycleBin(rootNode, nodeId) {
  const bin = findNodeById(rootNode, "recycle-bin");
  return Boolean(bin && findNodeById(bin, nodeId));
}

export function isNodeInWorkspace(rootNode, nodeId) {
  const workspace = findNodeById(rootNode, "my-files");
  return Boolean(workspace && findNodeById(workspace, nodeId));
}

export function canCreateInFolder(rootNode, folderId) {
  const folder = findNodeById(rootNode, folderId);

  return Boolean(
    folder?.type === "folder" &&
      isNodeInWorkspace(rootNode, folderId) &&
      (folder.id === "my-files" || !folder.isProtected)
  );
}

export function hasNameConflict(parentNode, name, excludedId = null) {
  const normalizedName = name.trim().toLowerCase();

  return (parentNode?.children ?? []).some(
    (child) =>
      child.id !== excludedId &&
      child.name.trim().toLowerCase() === normalizedName
  );
}

export function ensureTextExtension(fileName) {
  const name = fileName.trim();
  if (!name) return "";

  return name.toLowerCase().endsWith(".txt") ? name : `${name}.txt`;
}

export function formatFileDate(dateString) {
  const date = new Date(dateString);

  if (!dateString || Number.isNaN(date.getTime())) {
    return "Unknown";
  }

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function getFolderPath(rootNode, folderId) {
  function search(node, ancestors) {
    if (!node) return null;

    const path = [...ancestors, node];

    if (node.id === folderId) return path;
    if (node.type !== "folder") return null;

    for (const child of node.children ?? []) {
      const found = search(child, path);
      if (found) return found;
    }

    return null;
  }

  return search(rootNode, []) ?? [];
}

export function getPathLabel(rootNode, folderId) {
  const path = getFolderPath(rootNode, folderId);

  return path.length
    ? path.map((node) => node.name).join(" / ")
    : "OxygenOS";
}

export function findChildByName(folderNode, name) {
  if (!folderNode || folderNode.type !== "folder") return null;

  const normalizedName = name.trim().toLowerCase();

  return (
    folderNode.children?.find(
      (child) => child.name.trim().toLowerCase() === normalizedName
    ) ?? null
  );
}