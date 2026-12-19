// ==================================================
// PLUGCODE PROJECT STORE
// Persistent virtual filesystem (IndexedDB + localStorage fallback)
// ==================================================

(() => {
  "use strict";

  const DB_NAME = "plugcode-projects-db";
  const DB_VERSION = 1;
  const FALLBACK_KEY = "plugcode.projects.v2";
  const ACTIVE_PROJECT_KEY = "plugcode.activeProjectId";
  const PROJECT_FORMAT = "PLUGcode Project";
  const PROJECT_VERSION = 2;

  const RESERVED_NAMES = new Set([
    "CON",
    "PRN",
    "AUX",
    "NUL",
    "COM1",
    "COM2",
    "COM3",
    "COM4",
    "COM5",
    "COM6",
    "COM7",
    "COM8",
    "COM9",
    "LPT1",
    "LPT2",
    "LPT3",
    "LPT4",
    "LPT5",
    "LPT6",
    "LPT7",
    "LPT8",
    "LPT9",
  ]);

  const DEFAULT_PYTHON = `from plug import *
import plug

plug.scriptDetails(
    scriptTitle = "My Script",
    scriptAuthor = "Your Name",
    scriptVersion = "1.0.0",
    scriptDescription = "My Robot program",
    scriptOrganization = "Organization Name",
    scriptLicense = "Private",
    scriptCategory = "Robotics",
    scriptFirmware = "1.0.0",
)

Serial("Hello from PLUGCode!")
led = LED(2)
led.on()
wait(0.5)
led.off()
`;

  const LEGACY_STARTER_README = `# My Robot Project

Welcome to **PLUGCode Project Explorer**!

Organize your project with folders, Python scripts (\`.py\`), configuration (\`.json\`), notes (\`.txt\`), and documentation (\`.md\`).

## Quick Tips

- Right-click any file or folder for quick actions.
- Drag and drop files and folders to reorganize.
- Set a **Project Entry Point** so the **Run** button executes it from any tab.
- Press \`Ctrl+S\` to save or \`Ctrl+Shift+S\` to save all files.
`;

  const LEGACY_STARTER_HELPER = `from plug import *

def blink(port=2, times=2, delay=0.25):
    led = LED(port)
    for _ in range(times):
        led.on()
        wait(delay)
        led.off()
        wait(delay)
`;

  function makeDefaultContentForExtension(ext, fileName) {
    const baseName = fileName.replace(/\.[^.]+$/, "") || "Script";
    switch (ext) {
      case ".py":
        return `from plug import *
import plug

plug.scriptDetails(
    scriptTitle = ${JSON.stringify(baseName)},
    scriptAuthor = "Your Name",
    scriptVersion = "1.0.0",
    scriptDescription = "PLUGCode Python module",
    scriptOrganization = "Organization Name",
    scriptLicense = "Private",
    scriptCategory = "Robotics",
    scriptFirmware = "1.0.0",
)

`;
      case ".json":
        return JSON.stringify(
          {
            name: baseName,
            version: "1.0.0",
            motors: { left: 1, right: 2 },
            settings: { defaultSpeed: 60 },
          },
          null,
          2,
        );
      case ".md":
        return `# ${baseName}

Describe your robot program, wiring, and notes here.

## Hardware

- Motor: Port 1
- LED: Port 2
`;
      case ".txt":
      default:
        return "";
    }
  }

  function generateId() {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return crypto.randomUUID();
    }
    return (
      "n_" +
      Date.now().toString(36) +
      "_" +
      Math.random().toString(36).slice(2, 10)
    );
  }

  function getExtension(name) {
    const clean = String(name || "");
    const dot = clean.lastIndexOf(".");
    if (dot <= 0) return "";
    return clean.slice(dot).toLowerCase();
  }

  function isRunnableExtension(name) {
    const ext = getExtension(name);
    return ext === ".py";
  }

  function validateName(rawName) {
    const name = String(rawName ?? "").trim();

    if (!name) {
      return { valid: false, error: "Name cannot be empty." };
    }
    if (name.length > 128) {
      return { valid: false, error: "Name must be 128 characters or fewer." };
    }
    if (name === "." || name === "..") {
      return { valid: false, error: 'Name cannot be "." or "..".' };
    }
    if (/[<>:"/\\|?*\x00-\x1f]/.test(name)) {
      return {
        valid: false,
        error: 'Name cannot contain < > : " / \\ | ? * or control characters.',
      };
    }
    if (/[. ]$/.test(name)) {
      return { valid: false, error: "Name cannot end with a dot or space." };
    }
    const base = name.split(".")[0].toUpperCase();
    if (RESERVED_NAMES.has(base)) {
      return {
        valid: false,
        error: `"${name}" is a reserved system name.`,
      };
    }
    return { valid: true, name };
  }

  function normalizePath(path) {
    return String(path || "")
      .replace(/\\/g, "/")
      .replace(/^\/+|\/+$/g, "")
      .replace(/\/{2,}/g, "/");
  }

  // ==================================================
  // STORAGE ADAPTER (IndexedDB with localStorage fallback)
  // ==================================================

  class StorageAdapter {
    constructor() {
      this.db = null;
      this.mode = "memory"; // "indexeddb" | "localstorage" | "memory"
      this.memorySnapshot = null;
    }

    async open() {
      if (typeof indexedDB !== "undefined") {
        try {
          this.db = await new Promise((resolve, reject) => {
            const req = indexedDB.open(DB_NAME, DB_VERSION);
            req.onupgradeneeded = () => {
              const db = req.result;
              if (!db.objectStoreNames.contains("projects")) {
                db.createObjectStore("projects", { keyPath: "id" });
              }
              if (!db.objectStoreNames.contains("nodes")) {
                const nodes = db.createObjectStore("nodes", { keyPath: "id" });
                nodes.createIndex("byProject", "projectId", { unique: false });
              }
              if (!db.objectStoreNames.contains("uiState")) {
                db.createObjectStore("uiState", { keyPath: "projectId" });
              }
            };
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => reject(req.error || new Error("IndexedDB open failed."));
            req.onblocked = () => reject(new Error("IndexedDB is blocked by another tab."));
          });
          this.mode = "indexeddb";
          return this.mode;
        } catch (err) {
          console.warn("[PLUGExplorer] IndexedDB unavailable, falling back to localStorage:", err);
        }
      }

      try {
        const testKey = "__plug_fs_test__";
        localStorage.setItem(testKey, "1");
        localStorage.removeItem(testKey);
        this.mode = "localstorage";
      } catch (err) {
        console.warn("[PLUGExplorer] localStorage unavailable, using in-memory storage:", err);
        this.mode = "memory";
      }
      return this.mode;
    }

    _readFallback() {
      if (this.mode === "memory") {
        return this.memorySnapshot || { projects: [], nodes: [], uiStates: [] };
      }
      try {
        const raw = localStorage.getItem(FALLBACK_KEY);
        if (!raw) return { projects: [], nodes: [], uiStates: [] };
        const parsed = JSON.parse(raw);
        return {
          projects: Array.isArray(parsed.projects) ? parsed.projects : [],
          nodes: Array.isArray(parsed.nodes) ? parsed.nodes : [],
          uiStates: Array.isArray(parsed.uiStates) ? parsed.uiStates : [],
        };
      } catch {
        return { projects: [], nodes: [], uiStates: [] };
      }
    }

    _writeFallback(data) {
      if (this.mode === "memory") {
        this.memorySnapshot = data;
        return;
      }
      try {
        localStorage.setItem(FALLBACK_KEY, JSON.stringify(data));
      } catch (err) {
        throw new Error("Storage quota exceeded or write denied: " + err.message);
      }
    }

    _idbTx(storeNames, mode, fn) {
      return new Promise((resolve, reject) => {
        let tx;
        try {
          tx = this.db.transaction(storeNames, mode);
        } catch (err) {
          reject(err);
          return;
        }
        let result;
        tx.oncomplete = () => resolve(result);
        tx.onerror = () => reject(tx.error || new Error("Database transaction failed."));
        tx.onabort = () => reject(tx.error || new Error("Database transaction aborted."));
        try {
          result = fn(tx);
        } catch (err) {
          try {
            tx.abort();
          } catch {}
          reject(err);
        }
      });
    }

    _reqPromise(req) {
      return new Promise((resolve, reject) => {
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error || new Error("Database request failed."));
      });
    }

    async listProjects() {
      if (this.mode === "indexeddb") {
        const tx = this.db.transaction("projects", "readonly");
        return this._reqPromise(tx.objectStore("projects").getAll());
      }
      return this._readFallback().projects;
    }

    async getProject(id) {
      if (this.mode === "indexeddb") {
        const tx = this.db.transaction("projects", "readonly");
        return this._reqPromise(tx.objectStore("projects").get(id));
      }
      return this._readFallback().projects.find((p) => p.id === id) || null;
    }

    async putProject(project) {
      if (this.mode === "indexeddb") {
        return this._idbTx("projects", "readwrite", (tx) => {
          tx.objectStore("projects").put(project);
        });
      }
      const data = this._readFallback();
      const idx = data.projects.findIndex((p) => p.id === project.id);
      if (idx >= 0) data.projects[idx] = project;
      else data.projects.push(project);
      this._writeFallback(data);
    }

    async deleteProject(projectId) {
      if (this.mode === "indexeddb") {
        return this._idbTx(["projects", "nodes", "uiState"], "readwrite", (tx) => {
          tx.objectStore("projects").delete(projectId);
          tx.objectStore("uiState").delete(projectId);
          const idx = tx.objectStore("nodes").index("byProject");
          const req = idx.openCursor(IDBKeyRange.only(projectId));
          req.onsuccess = () => {
            const cursor = req.result;
            if (cursor) {
              cursor.delete();
              cursor.continue();
            }
          };
        });
      }
      const data = this._readFallback();
      data.projects = data.projects.filter((p) => p.id !== projectId);
      data.nodes = data.nodes.filter((n) => n.projectId !== projectId);
      data.uiStates = data.uiStates.filter((u) => u.projectId !== projectId);
      this._writeFallback(data);
    }

    async listNodes(projectId) {
      if (this.mode === "indexeddb") {
        const tx = this.db.transaction("nodes", "readonly");
        const idx = tx.objectStore("nodes").index("byProject");
        return this._reqPromise(idx.getAll(projectId));
      }
      return this._readFallback().nodes.filter((n) => n.projectId === projectId);
    }

    async putNodes(nodes) {
      const list = Array.isArray(nodes) ? nodes : [nodes];
      if (list.length === 0) return;
      if (this.mode === "indexeddb") {
        return this._idbTx("nodes", "readwrite", (tx) => {
          const store = tx.objectStore("nodes");
          for (const node of list) {
            store.put(node);
          }
        });
      }
      const data = this._readFallback();
      const map = new Map(data.nodes.map((n) => [n.id, n]));
      for (const node of list) {
        map.set(node.id, node);
      }
      data.nodes = [...map.values()];
      this._writeFallback(data);
    }

    async deleteNodes(nodeIds) {
      const ids = new Set(Array.isArray(nodeIds) ? nodeIds : [nodeIds]);
      if (ids.size === 0) return;
      if (this.mode === "indexeddb") {
        return this._idbTx("nodes", "readwrite", (tx) => {
          const store = tx.objectStore("nodes");
          for (const id of ids) {
            store.delete(id);
          }
        });
      }
      const data = this._readFallback();
      data.nodes = data.nodes.filter((n) => !ids.has(n.id));
      this._writeFallback(data);
    }

    async getUiState(projectId) {
      if (this.mode === "indexeddb") {
        const tx = this.db.transaction("uiState", "readonly");
        return this._reqPromise(tx.objectStore("uiState").get(projectId));
      }
      return this._readFallback().uiStates.find((u) => u.projectId === projectId) || null;
    }

    async putUiState(state) {
      if (this.mode === "indexeddb") {
        return this._idbTx("uiState", "readwrite", (tx) => {
          tx.objectStore("uiState").put(state);
        });
      }
      const data = this._readFallback();
      const idx = data.uiStates.findIndex((u) => u.projectId === state.projectId);
      if (idx >= 0) data.uiStates[idx] = state;
      else data.uiStates.push(state);
      this._writeFallback(data);
    }
  }

  // ==================================================
  // PROJECT STORE
  // ==================================================

  class ProjectStore {
    constructor() {
      this.adapter = new StorageAdapter();
      this.project = null;
      this.projects = [];
      this.nodes = new Map(); // id -> node
      this.drafts = new Map(); // fileId -> unsaved string content
      this.uiState = {
        projectId: null,
        openTabIds: [],
        activeTabId: null,
        expandedFolderIds: [],
        sidebarWidth: 256,
        sidebarVisible: true,
      };
      this.listeners = new Set();
      this.ready = false;
      this._uiSaveTimer = null;
    }

    subscribe(listener) {
      this.listeners.add(listener);
      return () => this.listeners.delete(listener);
    }

    _emit(type, detail = {}) {
      for (const listener of this.listeners) {
        try {
          listener({ type, ...detail });
        } catch (err) {
          console.error("[PLUGExplorer] Listener error:", err);
        }
      }
    }

    get storageMode() {
      return this.adapter.mode;
    }

    async init(options = {}) {
      const preferBlocks = Boolean(options.preferBlocks);
      await this.adapter.open();
      this.projects = await this.adapter.listProjects();

      let activeId = null;
      try {
        activeId = localStorage.getItem(ACTIVE_PROJECT_KEY);
      } catch {}

      let project = this.projects.find((p) => p.id === activeId) || this.projects[0] || null;

      if (!project) {
        project = await this._seedDefaultProject(preferBlocks);
        this.projects = [project];
      } else {
        await this.loadProject(project.id);
      }

      // If Learn/Challenge passed pending code, apply it into the active project.
      this.ready = true;
      return this.project;
    }

    async _seedDefaultProject(preferBlocks) {
      const now = Date.now();
      const projectId = generateId();

      const mainPyId = generateId();
      const configId = generateId();

      const starterNodes = [
        {
          id: mainPyId,
          projectId,
          parentId: null,
          name: "main.py",
          type: "file",
          content: DEFAULT_PYTHON,
          createdAt: now,
          updatedAt: now,
        },
        {
          id: configId,
          projectId,
          parentId: null,
          name: "config.json",
          type: "file",
          content: JSON.stringify(
            {
              project: "My Robot Project",
              version: "1.0.0",
              ports: {
                driveMotor: 1,
                statusLed: 2,
              },
              speed: {
                normal: 60,
                turbo: 100,
              },
            },
            null,
            2,
          ),
          createdAt: now,
          updatedAt: now,
        },
      ];

      const entryNodeId = mainPyId;
      const project = {
        id: projectId,
        name: "My Robot Project",
        entryPointId: entryNodeId,
        format: PROJECT_FORMAT,
        version: PROJECT_VERSION,
        createdAt: now,
        updatedAt: now,
      };

      await this.adapter.putProject(project);
      await this.adapter.putNodes(starterNodes);

      const uiState = {
        projectId,
        openTabIds: [mainPyId],
        activeTabId: entryNodeId,
        expandedFolderIds: [],
        sidebarWidth: 256,
        sidebarVisible: true,
      };
      await this.adapter.putUiState(uiState);

      this.project = project;
      this.nodes = new Map(starterNodes.map((n) => [n.id, n]));
      this.drafts.clear();
      this.uiState = uiState;

      try {
        localStorage.setItem(ACTIVE_PROJECT_KEY, projectId);
      } catch {}

      return project;
    }

    async loadProject(projectId) {
      const project = await this.adapter.getProject(projectId);
      if (!project) {
        throw new Error("Project could not be found.");
      }
      let nodeList = await this.adapter.listNodes(projectId);

      const obsoleteIds = new Set(
        nodeList
          .filter(
            (node) =>
              node.type === "file" &&
              node.parentId === null &&
              node.name === "README.md" &&
              node.content === LEGACY_STARTER_README,
          )
          .map((node) => node.id),
      );
      const legacyPythonFolder = nodeList.find(
        (node) =>
          node.type === "folder" &&
          node.parentId === null &&
          node.name === "Python",
      );
      if (legacyPythonFolder) {
        const children = nodeList.filter(
          (node) => node.parentId === legacyPythonFolder.id,
        );
        if (
          children.length === 1 &&
          children[0].type === "file" &&
          children[0].name === "helpers.py" &&
          children[0].content === LEGACY_STARTER_HELPER
        ) {
          obsoleteIds.add(legacyPythonFolder.id);
          obsoleteIds.add(children[0].id);
        }
      }
      if (obsoleteIds.size > 0) {
        await this.adapter.deleteNodes([...obsoleteIds]);
        nodeList = nodeList.filter((node) => !obsoleteIds.has(node.id));
      }

      const savedUi = await this.adapter.getUiState(projectId);

      this.project = project;
      this.nodes = new Map(nodeList.map((n) => [n.id, n]));
      this.drafts.clear();

      // Reconcile open tabs and expanded folders against existing nodes.
      const validOpenTabs = (savedUi?.openTabIds || []).filter((id) => {
        const n = this.nodes.get(id);
        return n && n.type === "file";
      });

      const validExpanded = (savedUi?.expandedFolderIds || []).filter((id) => {
        const n = this.nodes.get(id);
        return n && n.type === "folder";
      });

      let activeTabId =
        savedUi?.activeTabId && validOpenTabs.includes(savedUi.activeTabId)
          ? savedUi.activeTabId
          : validOpenTabs[0] || null;

      if (!activeTabId) {
        const entry = this.getEntryPointNode();
        if (entry) {
          validOpenTabs.push(entry.id);
          activeTabId = entry.id;
        }
      }

      // Repair entry point if missing.
      if (!project.entryPointId || !this.nodes.has(project.entryPointId)) {
        const fallbackEntry = this.getAllFiles().find((f) => isRunnableExtension(f.name));
        project.entryPointId = fallbackEntry ? fallbackEntry.id : null;
        await this.adapter.putProject(project);
      }

      this.uiState = {
        projectId,
        openTabIds: validOpenTabs,
        activeTabId,
        expandedFolderIds: validExpanded,
        sidebarWidth: Math.max(180, Math.min(480, Number(savedUi?.sidebarWidth) || 256)),
        sidebarVisible: savedUi?.sidebarVisible !== false,
      };

      try {
        localStorage.setItem(ACTIVE_PROJECT_KEY, projectId);
      } catch {}

      this._emit("project-loaded", { project });
      return project;
    }

    async refresh() {
      if (!this.project) return;
      const projectId = this.project.id;
      const latestProject = await this.adapter.getProject(projectId);
      if (!latestProject) {
        this.projects = await this.adapter.listProjects();
        if (this.projects[0]) {
          await this.loadProject(this.projects[0].id);
        }
        return;
      }
      const nodeList = await this.adapter.listNodes(projectId);
      this.projects = await this.adapter.listProjects();
      this.project = latestProject;
      this.nodes = new Map(nodeList.map((n) => [n.id, n]));

      // Keep drafts only for files that still exist.
      for (const draftId of [...this.drafts.keys()]) {
        if (!this.nodes.has(draftId)) {
          this.drafts.delete(draftId);
        }
      }
      this.uiState.openTabIds = this.uiState.openTabIds.filter((id) => this.nodes.has(id));
      if (this.uiState.activeTabId && !this.nodes.has(this.uiState.activeTabId)) {
        this.uiState.activeTabId = this.uiState.openTabIds[0] || null;
      }
      this.uiState.expandedFolderIds = this.uiState.expandedFolderIds.filter((id) => {
        const n = this.nodes.get(id);
        return n && n.type === "folder";
      });

      this._emit("refreshed");
    }

    async renameProject(newName) {
      if (!this.project) return;
      const check = validateName(newName);
      if (!check.valid) throw new Error(check.error);
      this.project.name = check.name;
      this.project.updatedAt = Date.now();
      await this.adapter.putProject(this.project);
      const idx = this.projects.findIndex((p) => p.id === this.project.id);
      if (idx >= 0) this.projects[idx] = { ...this.project };
      this._emit("project-updated", { project: this.project });
      return this.project;
    }

    async createProject(name) {
      const check = validateName(name);
      if (!check.valid) throw new Error(check.error);

      const now = Date.now();
      const projectId = generateId();
      const entryId = generateId();
      const entryNode = {
        id: entryId,
        projectId,
        parentId: null,
        name: "main.py",
        type: "file",
        content: DEFAULT_PYTHON,
        createdAt: now,
        updatedAt: now,
      };
      const project = {
        id: projectId,
        name: check.name,
        entryPointId: entryId,
        format: PROJECT_FORMAT,
        version: PROJECT_VERSION,
        createdAt: now,
        updatedAt: now,
      };
      await this.adapter.putProject(project);
      await this.adapter.putNodes([entryNode]);
      const uiState = {
        projectId,
        openTabIds: [entryId],
        activeTabId: entryId,
        expandedFolderIds: [],
        sidebarWidth: this.uiState.sidebarWidth || 256,
        sidebarVisible: true,
      };
      await this.adapter.putUiState(uiState);

      this.projects = await this.adapter.listProjects();
      await this.loadProject(projectId);
      return project;
    }

    async deleteProject(projectId) {
      if (this.projects.length <= 1) {
        throw new Error("Cannot delete the only project.");
      }
      await this.adapter.deleteProject(projectId);
      this.projects = await this.adapter.listProjects();
      if (this.project?.id === projectId && this.projects[0]) {
        await this.loadProject(this.projects[0].id);
      } else {
        this._emit("projects-changed", { projects: this.projects });
      }
    }

    // ==================================================
    // NODE QUERIES
    // ==================================================

    getNode(id) {
      return this.nodes.get(id) || null;
    }

    getAllNodes() {
      return [...this.nodes.values()];
    }

    getAllFiles() {
      return [...this.nodes.values()].filter((n) => n.type === "file");
    }

    getAllFolders() {
      return [...this.nodes.values()].filter((n) => n.type === "folder");
    }

    listChildren(parentId = null) {
      const target = parentId || null;
      return [...this.nodes.values()]
        .filter((n) => (n.parentId || null) === target)
        .sort((a, b) => {
          if (a.type !== b.type) return a.type === "folder" ? -1 : 1;
          return a.name.localeCompare(b.name, undefined, {
            numeric: true,
            sensitivity: "base",
          });
        });
    }

    getPath(nodeId) {
      const parts = [];
      let current = this.nodes.get(nodeId);
      const seen = new Set();
      while (current && !seen.has(current.id)) {
        seen.add(current.id);
        parts.unshift(current.name);
        current = current.parentId ? this.nodes.get(current.parentId) : null;
      }
      return parts.join("/");
    }

    findByPath(path) {
      const normalized = normalizePath(path);
      if (!normalized) return null;
      const segments = normalized.split("/");
      let parentId = null;
      let found = null;
      for (const seg of segments) {
        found = [...this.nodes.values()].find(
          (n) =>
            (n.parentId || null) === parentId &&
            n.name.toLowerCase() === seg.toLowerCase(),
        );
        if (!found) return null;
        parentId = found.id;
      }
      return found;
    }

    getSubtreeIds(nodeId) {
      const result = [];
      const stack = [nodeId];
      const visited = new Set();
      while (stack.length) {
        const id = stack.pop();
        if (visited.has(id) || !this.nodes.has(id)) continue;
        visited.add(id);
        result.push(id);
        for (const node of this.nodes.values()) {
          if (node.parentId === id) {
            stack.push(node.id);
          }
        }
      }
      return result;
    }

    isDescendant(potentialDescendantId, ancestorId) {
      let current = this.nodes.get(potentialDescendantId);
      const seen = new Set();
      while (current && !seen.has(current.id)) {
        seen.add(current.id);
        if (current.id === ancestorId) return true;
        current = current.parentId ? this.nodes.get(current.parentId) : null;
      }
      return false;
    }

    hasSiblingNamed(parentId, name, excludeId = null) {
      const targetParent = parentId || null;
      const lower = name.toLowerCase();
      for (const node of this.nodes.values()) {
        if (
          node.id !== excludeId &&
          (node.parentId || null) === targetParent &&
          node.name.toLowerCase() === lower
        ) {
          return true;
        }
      }
      return false;
    }

    // ==================================================
    // FILE & FOLDER MUTATIONS
    // ==================================================

    async createFile(parentId, rawName, initialContent = undefined) {
      const check = validateName(rawName);
      if (!check.valid) throw new Error(check.error);

      const targetParent = parentId || null;
      if (targetParent) {
        const parent = this.nodes.get(targetParent);
        if (!parent || parent.type !== "folder") {
          throw new Error("Target folder does not exist.");
        }
      }
      if (this.hasSiblingNamed(targetParent, check.name)) {
        throw new Error(`A file or folder named "${check.name}" already exists here.`);
      }

      const ext = getExtension(check.name);
      const now = Date.now();
      const node = {
        id: generateId(),
        projectId: this.project.id,
        parentId: targetParent,
        name: check.name,
        type: "file",
        content:
          initialContent !== undefined
            ? String(initialContent)
            : makeDefaultContentForExtension(ext, check.name),
        createdAt: now,
        updatedAt: now,
      };

      await this.adapter.putNodes([node]);
      this.nodes.set(node.id, node);

      // If project has no entry point yet and this is runnable, set it.
      if (!this.project.entryPointId && isRunnableExtension(node.name)) {
        await this.setEntryPoint(node.id);
      }

      this._emit("node-created", { node });
      return node;
    }

    async createFolder(parentId, rawName) {
      const check = validateName(rawName);
      if (!check.valid) throw new Error(check.error);

      const targetParent = parentId || null;
      if (targetParent) {
        const parent = this.nodes.get(targetParent);
        if (!parent || parent.type !== "folder") {
          throw new Error("Target parent folder does not exist.");
        }
      }
      if (this.hasSiblingNamed(targetParent, check.name)) {
        throw new Error(`A file or folder named "${check.name}" already exists here.`);
      }

      const now = Date.now();
      const node = {
        id: generateId(),
        projectId: this.project.id,
        parentId: targetParent,
        name: check.name,
        type: "folder",
        content: "",
        createdAt: now,
        updatedAt: now,
      };

      await this.adapter.putNodes([node]);
      this.nodes.set(node.id, node);
      this.setFolderExpanded(node.id, true);
      this._emit("node-created", { node });
      return node;
    }

    async ensureFolderPath(folderPath) {
      const normalized = normalizePath(folderPath);
      if (!normalized) return null;
      const segments = normalized.split("/");
      let parentId = null;
      for (const seg of segments) {
        let existing = [...this.nodes.values()].find(
          (n) =>
            (n.parentId || null) === parentId &&
            n.name.toLowerCase() === seg.toLowerCase(),
        );
        if (!existing) {
          existing = await this.createFolder(parentId, seg);
        } else if (existing.type !== "folder") {
          throw new Error(`"${seg}" already exists as a file.`);
        }
        parentId = existing.id;
      }
      return parentId;
    }

    async renameNode(nodeId, rawNewName) {
      const node = this.nodes.get(nodeId);
      if (!node) throw new Error("Item not found.");

      const check = validateName(rawNewName);
      if (!check.valid) throw new Error(check.error);

      if (node.name === check.name) return node;

      if (this.hasSiblingNamed(node.parentId, check.name, node.id)) {
        throw new Error(
          `Another item named "${check.name}" already exists in this folder.`,
        );
      }

      const oldName = node.name;
      const oldPath = this.getPath(nodeId);
      const updated = { ...node, name: check.name, updatedAt: Date.now() };
      await this.adapter.putNodes([updated]);
      this.nodes.set(nodeId, updated);

      // If entry point was renamed to a non-runnable extension, clear it safely.
      if (
        this.project.entryPointId === nodeId &&
        updated.type === "file" &&
        !isRunnableExtension(updated.name)
      ) {
        const nextEntry = this.getAllFiles().find(
          (f) => f.id !== nodeId && isRunnableExtension(f.name),
        );
        this.project.entryPointId = nextEntry ? nextEntry.id : null;
        await this.adapter.putProject(this.project);
      }

      this._emit("node-renamed", { node: updated, oldName, oldPath });
      return updated;
    }

    async moveNode(nodeId, targetParentId) {
      const node = this.nodes.get(nodeId);
      if (!node) throw new Error("Item not found.");

      const newParent = targetParentId || null;
      if ((node.parentId || null) === newParent) return node;

      if (newParent) {
        const parent = this.nodes.get(newParent);
        if (!parent || parent.type !== "folder") {
          throw new Error("Destination must be a folder.");
        }
        if (node.type === "folder" && this.isDescendant(newParent, nodeId)) {
          throw new Error("Cannot move a folder into itself or one of its subfolders.");
        }
      }

      if (this.hasSiblingNamed(newParent, node.name, node.id)) {
        throw new Error(
          `An item named "${node.name}" already exists in the destination folder.`,
        );
      }

      const oldParentId = node.parentId || null;
      const oldPath = this.getPath(nodeId);
      const updated = { ...node, parentId: newParent, updatedAt: Date.now() };
      await this.adapter.putNodes([updated]);
      this.nodes.set(nodeId, updated);

      if (newParent) {
        this.setFolderExpanded(newParent, true);
      }

      this._emit("node-moved", { node: updated, oldParentId, oldPath });
      return updated;
    }

    async duplicateFile(nodeId) {
      const node = this.nodes.get(nodeId);
      if (!node || node.type !== "file") throw new Error("File not found.");

      const ext = getExtension(node.name);
      const base = ext ? node.name.slice(0, -ext.length) : node.name;
      let candidate = `${base} copy${ext}`;
      let counter = 2;
      while (this.hasSiblingNamed(node.parentId, candidate)) {
        candidate = `${base} copy ${counter}${ext}`;
        counter++;
      }

      const content = this.getWorkingContent(nodeId);
      return this.createFile(node.parentId, candidate, content);
    }

    async deleteNode(nodeId) {
      const node = this.nodes.get(nodeId);
      if (!node) throw new Error("Item not found.");

      const removedIds = this.getSubtreeIds(nodeId);
      const removedSet = new Set(removedIds);

      await this.adapter.deleteNodes(removedIds);

      for (const id of removedIds) {
        this.nodes.delete(id);
        this.drafts.delete(id);
      }

      this.uiState.openTabIds = this.uiState.openTabIds.filter(
        (id) => !removedSet.has(id),
      );
      this.uiState.expandedFolderIds = this.uiState.expandedFolderIds.filter(
        (id) => !removedSet.has(id),
      );
      if (removedSet.has(this.uiState.activeTabId)) {
        this.uiState.activeTabId =
          this.uiState.openTabIds[this.uiState.openTabIds.length - 1] || null;
      }

      if (this.project.entryPointId && removedSet.has(this.project.entryPointId)) {
        const nextEntry = this.getAllFiles().find((f) => isRunnableExtension(f.name));
        this.project.entryPointId = nextEntry ? nextEntry.id : null;
        await this.adapter.putProject(this.project);
      }

      this.scheduleUiStateSave();
      this._emit("node-deleted", { removedIds, node });
      return removedIds;
    }

    // ==================================================
    // CONTENT, DRAFTS, SAVE & SAVE ALL
    // ==================================================

    getWorkingContent(fileId) {
      if (this.drafts.has(fileId)) {
        return this.drafts.get(fileId);
      }
      const node = this.nodes.get(fileId);
      return node ? node.content : "";
    }

    isDirty(fileId) {
      if (!this.drafts.has(fileId)) return false;
      const node = this.nodes.get(fileId);
      if (!node) return false;
      return this.drafts.get(fileId) !== node.content;
    }

    getDirtyFileIds() {
      const dirty = [];
      for (const [id] of this.drafts) {
        if (this.isDirty(id)) dirty.push(id);
      }
      return dirty;
    }

    hasUnsavedChanges() {
      return this.getDirtyFileIds().length > 0;
    }

    setDraft(fileId, content) {
      const node = this.nodes.get(fileId);
      if (!node || node.type !== "file") return;
      const next = String(content);
      const wasDirty = this.isDirty(fileId);

      if (next === node.content) {
        this.drafts.delete(fileId);
      } else {
        this.drafts.set(fileId, next);
      }

      const nowDirty = this.isDirty(fileId);
      if (wasDirty !== nowDirty) {
        this._emit("dirty-changed", { fileId, dirty: nowDirty });
      }
    }

    discardDraft(fileId) {
      if (!this.drafts.has(fileId)) return;
      this.drafts.delete(fileId);
      this._emit("dirty-changed", { fileId, dirty: false });
    }

    async saveFile(fileId, explicitContent = undefined) {
      const node = this.nodes.get(fileId);
      if (!node || node.type !== "file") {
        throw new Error("File not found.");
      }
      const nextContent =
        explicitContent !== undefined
          ? String(explicitContent)
          : this.getWorkingContent(fileId);

      const updated = { ...node, content: nextContent, updatedAt: Date.now() };
      await this.adapter.putNodes([updated]);
      this.nodes.set(fileId, updated);
      this.drafts.delete(fileId);

      this.project.updatedAt = updated.updatedAt;
      await this.adapter.putProject(this.project);

      this._emit("file-saved", { node: updated });
      this._emit("dirty-changed", { fileId, dirty: false });
      return updated;
    }

    async saveAll() {
      const dirtyIds = this.getDirtyFileIds();
      if (dirtyIds.length === 0) return [];
      const now = Date.now();
      const updatedNodes = [];

      for (const id of dirtyIds) {
        const node = this.nodes.get(id);
        if (!node || node.type !== "file") continue;
        updatedNodes.push({
          ...node,
          content: this.drafts.get(id),
          updatedAt: now,
        });
      }

      await this.adapter.putNodes(updatedNodes);

      for (const updated of updatedNodes) {
        this.nodes.set(updated.id, updated);
        this.drafts.delete(updated.id);
        this._emit("file-saved", { node: updated });
        this._emit("dirty-changed", { fileId: updated.id, dirty: false });
      }

      if (updatedNodes.length > 0) {
        this.project.updatedAt = now;
        await this.adapter.putProject(this.project);
      }

      return updatedNodes;
    }

    // ==================================================
    // ENTRY POINT
    // ==================================================

    getEntryPointNode() {
      if (!this.project?.entryPointId) return null;
      const node = this.nodes.get(this.project.entryPointId);
      return node && node.type === "file" ? node : null;
    }

    getEntryPointPath() {
      const node = this.getEntryPointNode();
      return node ? this.getPath(node.id) : null;
    }

    async setEntryPoint(fileId) {
      if (fileId !== null) {
        const node = this.nodes.get(fileId);
        if (!node || node.type !== "file") {
          throw new Error("Entry point must be a file.");
        }
        if (!isRunnableExtension(node.name)) {
          throw new Error("Only .py files can be set as the entry point.");
        }
      }
      this.project.entryPointId = fileId;
      this.project.updatedAt = Date.now();
      await this.adapter.putProject(this.project);
      this._emit("entry-changed", { entryPointId: fileId });
    }

    // ==================================================
    // UI STATE (Tabs, expanded folders, sidebar width)
    // ==================================================

    isFolderExpanded(folderId) {
      return this.uiState.expandedFolderIds.includes(folderId);
    }

    setFolderExpanded(folderId, expanded) {
      const set = new Set(this.uiState.expandedFolderIds);
      if (expanded) set.add(folderId);
      else set.delete(folderId);
      this.uiState.expandedFolderIds = [...set];
      this.scheduleUiStateSave();
    }

    setAllFoldersExpanded(expanded) {
      this.uiState.expandedFolderIds = expanded
        ? this.getAllFolders().map((f) => f.id)
        : [];
      this.scheduleUiStateSave();
    }

    openTab(fileId) {
      const node = this.nodes.get(fileId);
      if (!node || node.type !== "file") return;
      if (!this.uiState.openTabIds.includes(fileId)) {
        this.uiState.openTabIds.push(fileId);
      }
      this.uiState.activeTabId = fileId;
      // Ensure parent folders are expanded so the file is visible.
      let parentId = node.parentId;
      const expanded = new Set(this.uiState.expandedFolderIds);
      while (parentId) {
        expanded.add(parentId);
        parentId = this.nodes.get(parentId)?.parentId || null;
      }
      this.uiState.expandedFolderIds = [...expanded];
      this.scheduleUiStateSave();
    }

    closeTab(fileId) {
      const idx = this.uiState.openTabIds.indexOf(fileId);
      if (idx < 0) return;
      this.uiState.openTabIds.splice(idx, 1);
      if (this.uiState.activeTabId === fileId) {
        const nextIdx = Math.min(idx, this.uiState.openTabIds.length - 1);
        this.uiState.activeTabId =
          nextIdx >= 0 ? this.uiState.openTabIds[nextIdx] : null;
      }
      this.scheduleUiStateSave();
    }

    setSidebarWidth(width) {
      this.uiState.sidebarWidth = Math.max(180, Math.min(480, Math.round(width)));
      this.scheduleUiStateSave();
    }

    setSidebarVisible(visible) {
      this.uiState.sidebarVisible = Boolean(visible);
      this.scheduleUiStateSave();
    }

    scheduleUiStateSave() {
      if (!this.project) return;
      clearTimeout(this._uiSaveTimer);
      this._uiSaveTimer = setTimeout(() => {
        this.adapter.putUiState({ ...this.uiState, projectId: this.project.id }).catch((err) => {
          console.warn("[PLUGExplorer] Could not persist UI state:", err);
        });
      }, 150);
    }

    async flushUiState() {
      if (!this.project) return;
      clearTimeout(this._uiSaveTimer);
      await this.adapter.putUiState({ ...this.uiState, projectId: this.project.id });
    }

    // ==================================================
    // VIRTUAL FS SNAPSHOT FOR PYODIDE
    // ==================================================

    getVirtualFilesMap() {
      const files = {};
      for (const node of this.nodes.values()) {
        if (node.type !== "file") continue;
        const path = this.getPath(node.id);
        files[path] = this.getWorkingContent(node.id);
      }
      return files;
    }

    // ==================================================
    // IMPORT / EXPORT (Compatible with .plugpy, .plugproj)
    // ==================================================

    exportBundle() {
      const nodes = this.getAllNodes().map((n) => ({
        path: this.getPath(n.id),
        type: n.type,
        content: n.type === "file" ? this.getWorkingContent(n.id) : undefined,
      }));
      return {
        format: PROJECT_FORMAT,
        version: PROJECT_VERSION,
        name: this.project.name,
        entryPoint: this.getEntryPointPath(),
        exportedAt: new Date().toISOString(),
        nodes,
      };
    }

    async importBundle(bundle, options = {}) {
      if (
        !bundle ||
        bundle.format !== PROJECT_FORMAT ||
        !Array.isArray(bundle.nodes)
      ) {
        throw new Error("Invalid PLUGcode project bundle.");
      }

      const name = options.name || bundle.name || "Imported Project";
      const now = Date.now();
      const projectId = generateId();

      const folderMap = new Map(); // lowercase path -> nodeId
      const createdNodes = [];
      let entryPointId = null;

      // Sort folders before files so parents exist first.
      const sorted = [...bundle.nodes].sort((a, b) => {
        if (a.type !== b.type) return a.type === "folder" ? -1 : 1;
        return normalizePath(a.path).length - normalizePath(b.path).length;
      });

      const ensureFolder = (folderPath) => {
        const norm = normalizePath(folderPath);
        if (!norm) return null;
        const key = norm.toLowerCase();
        if (folderMap.has(key)) return folderMap.get(key);
        const parts = norm.split("/");
        const folderName = parts.pop();
        const parentId = ensureFolder(parts.join("/"));
        const id = generateId();
        const node = {
          id,
          projectId,
          parentId,
          name: folderName,
          type: "folder",
          content: "",
          createdAt: now,
          updatedAt: now,
        };
        createdNodes.push(node);
        folderMap.set(key, id);
        return id;
      };

      for (const item of sorted) {
        const norm = normalizePath(item.path);
        if (!norm) continue;
        if (item.type === "folder") {
          ensureFolder(norm);
        } else if (item.type === "file") {
          const parts = norm.split("/");
          const fileName = parts.pop();
          const check = validateName(fileName);
          if (!check.valid) continue;
          const parentId = ensureFolder(parts.join("/"));
          const id = generateId();
          createdNodes.push({
            id,
            projectId,
            parentId,
            name: check.name,
            type: "file",
            content: typeof item.content === "string" ? item.content : "",
            createdAt: now,
            updatedAt: now,
          });
          if (
            bundle.entryPoint &&
            normalizePath(bundle.entryPoint).toLowerCase() === norm.toLowerCase()
          ) {
            entryPointId = id;
          }
        }
      }

      if (!entryPointId) {
        const firstRunnable = createdNodes.find(
          (n) => n.type === "file" && isRunnableExtension(n.name),
        );
        entryPointId = firstRunnable ? firstRunnable.id : null;
      }

      const project = {
        id: projectId,
        name: validateName(name).valid ? name.trim() : "Imported Project",
        entryPointId,
        format: PROJECT_FORMAT,
        version: PROJECT_VERSION,
        createdAt: now,
        updatedAt: now,
      };

      await this.adapter.putProject(project);
      await this.adapter.putNodes(createdNodes);

      const openTabIds = entryPointId ? [entryPointId] : [];
      await this.adapter.putUiState({
        projectId,
        openTabIds,
        activeTabId: entryPointId,
        expandedFolderIds: createdNodes
          .filter((n) => n.type === "folder" && n.parentId === null)
          .map((n) => n.id),
        sidebarWidth: this.uiState.sidebarWidth || 256,
        sidebarVisible: true,
      });

      this.projects = await this.adapter.listProjects();
      await this.loadProject(projectId);
      return project;
    }

    async importSingleFile(fileName, content, targetParentId = null) {
      let cleanName = String(fileName || "imported.txt").trim();
      // Preserve compatibility with legacy .plugpy files by saving them as .py
      if (cleanName.toLowerCase().endsWith(".plugpy")) {
        cleanName = cleanName.slice(0, -".plugpy".length) + ".py";
      }
      const check = validateName(cleanName);
      if (!check.valid) {
        throw new Error(check.error);
      }

      // Auto-deduplicate name if sibling already exists.
      let finalName = check.name;
      if (this.hasSiblingNamed(targetParentId, finalName)) {
        const fileExt = getExtension(finalName);
        const base = fileExt ? finalName.slice(0, -fileExt.length) : finalName;
        let idx = 2;
        while (this.hasSiblingNamed(targetParentId, `${base} (${idx})${fileExt}`)) {
          idx++;
        }
        finalName = `${base} (${idx})${fileExt}`;
      }

      return this.createFile(targetParentId, finalName, content);
    }
  }

  window.PLUGProjectStore = {
    ProjectStore,
    validateName,
    getExtension,
    isRunnableExtension,
    normalizePath,
    makeDefaultContentForExtension,
    PROJECT_FORMAT,
    PROJECT_VERSION,
    DEFAULT_PYTHON,
  };
})();
