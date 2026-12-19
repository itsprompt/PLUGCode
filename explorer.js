// ==================================================
// PLUGCODE PROJECT EXPLORER
// Multi-tab IDE sidebar, file tree, context menus,
// drag & drop, search, multi-editor integration,
// entry point execution, and cross-editor bridge.
// ==================================================

(() => {
  "use strict";

  // ==================================================
  // ICONS (Clean inline SVG, no external assets)
  // ==================================================

  const ICONS = {
    chevron: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 4l4 4-4 4"/></svg>`,
    folderClosed: `<svg viewBox="0 0 20 20" fill="#f59e0b" stroke="#d97706" stroke-width="1"><path d="M2.5 5.5A1.5 1.5 0 0 1 4 4h4l1.8 2H16a1.5 1.5 0 0 1 1.5 1.5v7A1.5 1.5 0 0 1 16 16H4a1.5 1.5 0 0 1-1.5-1.5v-9z"/></svg>`,
    folderOpen: `<svg viewBox="0 0 20 20" fill="#fbbf24" stroke="#d97706" stroke-width="1"><path d="M2.5 5.5A1.5 1.5 0 0 1 4 4h3.8l1.7 2H15.5A1.5 1.5 0 0 1 17 7.5V9H4.2L2.5 14V5.5z"/><path d="M4.2 9h13.3l-1.5 6.2a1 1 0 0 1-1 .8H3.6a1 1 0 0 1-.96-1.27L4.2 9z" fill="#fde68a"/></svg>`,
    python: `<svg viewBox="0 0 20 20"><path d="M9.8 2.2c-3.1 0-2.9 1.35-2.9 1.35v1.4h3v.42H5.7s-2-.23-2 2.95 1.75 3.06 1.75 3.06H6.5V9.9s-.06-1.75 1.72-1.75h2.96s1.66.03 1.66-1.6V3.8s.25-1.6-3.04-1.6zm-1.66.93a.54.54 0 1 1 0 1.08.54.54 0 0 1 0-1.08z" fill="#2563eb"/><path d="M10.2 17.8c3.1 0 2.9-1.35 2.9-1.35v-1.4h-3v-.42h4.2s2 .23 2-2.95-1.75-3.06-1.75-3.06H13.5v1.48s.06 1.75-1.72 1.75H8.82s-1.66-.03-1.66 1.6v2.75s-.25 1.6 3.04 1.6zm1.66-.93a.54.54 0 1 1 0-1.08.54.54 0 0 1 0 1.08z" fill="#eab308"/></svg>`,
    blocks: `<svg viewBox="0 0 20 20" fill="none"><rect x="3" y="4" width="14" height="6" rx="2" fill="#7c3aed"/><rect x="3" y="10.5" width="10" height="5.5" rx="2" fill="#6366f1"/><circle cx="7" cy="4" r="1.4" fill="#7c3aed"/></svg>`,
    json: `<svg viewBox="0 0 20 20" fill="none" stroke="#0d9488" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7.5 4.2C6 4.2 5.5 5 5.5 6.4v1.7c0 .9-.5 1.5-1.5 1.9 1 .4 1.5 1 1.5 1.9v1.7c0 1.4.5 2.2 2 2.2"/><path d="M12.5 4.2c1.5 0 2 .8 2 2.2v1.7c0 .9.5 1.5 1.5 1.9-1 .4-1.5 1-1.5 1.9v1.7c0 1.4-.5 2.2-2 2.2"/></svg>`,
    markdown: `<svg viewBox="0 0 20 20" fill="none"><rect x="1.8" y="4.2" width="16.4" height="11.6" rx="2" stroke="#0284c7" stroke-width="1.5" fill="#e0f2fe"/><path d="M4.5 13V7l2.5 3.2L9.5 7v6M13.5 7v5.5m0 0-2-2m2 2 2-2" stroke="#0369a1" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    text: `<svg viewBox="0 0 20 20" fill="none"><path d="M4.5 2.8h7.8L15.5 6v11.2a1 1 0 0 1-1 1h-10a1 1 0 0 1-1-1V3.8a1 1 0 0 1 1-1z" fill="#f1f5f9" stroke="#64748b" stroke-width="1.3"/><path d="M6.5 8.5h7M6.5 11.5h7M6.5 14.5h4.5" stroke="#64748b" stroke-width="1.3" stroke-linecap="round"/></svg>`,
    newFile: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M11 2.8H5.2a1.4 1.4 0 0 0-1.4 1.4v11.6a1.4 1.4 0 0 0 1.4 1.4h9.6a1.4 1.4 0 0 0 1.4-1.4V8L11 2.8z"/><path d="M11 2.8V8h5.2M10 10.2v4.6M7.7 12.5h4.6"/></svg>`,
    newFolder: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2.8 5.5A1.5 1.5 0 0 1 4.3 4h3.5l1.7 2h6.2a1.5 1.5 0 0 1 1.5 1.5v7.2a1.5 1.5 0 0 1-1.5 1.5H4.3a1.5 1.5 0 0 1-1.5-1.5V5.5z"/><path d="M10 9v4.2M7.9 11.1h4.2"/></svg>`,
    refresh: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M16.5 10a6.5 6.5 0 1 1-1.9-4.6"/><path d="M16.5 3.5v3.5H13"/></svg>`,
    collapseAll: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="4" width="13" height="12" rx="2"/><path d="M7.5 10h5M7.5 7l2.5-2 2.5 2M7.5 13l2.5 2 2.5-2"/></svg>`,
    search: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="8.8" cy="8.8" r="5.3"/><path d="M13 13l4 4"/></svg>`,
    play: `<svg viewBox="0 0 16 16" fill="currentColor"><path d="M4.2 2.8l8.8 5.2-8.8 5.2V2.8z"/></svg>`,
    sidebar: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="3.5" width="15" height="13" rx="2"/><path d="M7.5 3.5v13"/></svg>`,
    more: `<svg viewBox="0 0 16 16" fill="currentColor"><circle cx="3.2" cy="8" r="1.2"/><circle cx="8" cy="8" r="1.2"/><circle cx="12.8" cy="8" r="1.2"/></svg>`,
    save: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 3h9l3 3v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M7 3v4h6V3M6.5 17v-5h7v5"/></svg>`,
    rename: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M13.5 3.5l3 3L7 16H4v-3l9.5-9.5z"/></svg>`,
    trash: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5h12M8 5.5V4h4v1.5M6 5.5l.8 10.5a1 1 0 0 0 1 .9h4.4a1 1 0 0 0 1-.9L14 5.5"/></svg>`,
    move: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10h13M12 6l4 4-4 4"/></svg>`,
    copy: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="7" width="9.5" height="9.5" rx="1.5"/><path d="M4.5 13H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v.5"/></svg>`,
    download: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3v9.5M6.5 9l3.5 3.5L13.5 9M4 15.5h12"/></svg>`,
    upload: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13V3.5M6.5 7L10 3.5 13.5 7M4 15.5h12"/></svg>`,
    plus: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M10 4v12M4 10h12"/></svg>`,
  };

  function getFileIcon(name, isFolder = false, isOpen = false) {
    if (isFolder) return isOpen ? ICONS.folderOpen : ICONS.folderClosed;
    const ext = window.PLUGProjectStore.getExtension(name);
    switch (ext) {
      case ".py":
        return ICONS.python;
      case ".plugblocks":
        return ICONS.blocks;
      case ".json":
        return ICONS.json;
      case ".md":
        return ICONS.markdown;
      case ".txt":
      default:
        return ICONS.text;
    }
  }

  function getMonacoLanguage(name) {
    const ext = window.PLUGProjectStore.getExtension(name);
    switch (ext) {
      case ".py":
        return "python";
      case ".json":
        return "json";
      case ".md":
        return "markdown";
      case ".txt":
      default:
        return "plaintext";
    }
  }

  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // ==================================================
  // SAFE LIGHTWEIGHT MARKDOWN RENDERER
  // ==================================================

  function renderMarkdown(source) {
    const lines = String(source || "").replace(/\r\n/g, "\n").split("\n");
    const out = [];
    let i = 0;

    function formatInline(raw) {
      let s = escapeHtml(raw);
      s = s.replace(/`([^`]+)`/g, "<code>$1</code>");
      s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
      s = s.replace(/\*([^*]+)\*/g, "<em>$1</em>");
      s = s.replace(/~~([^~]+)~~/g, "<del>$1</del>");
      s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, url) => {
        const safe = /^(https?:|mailto:|#)/i.test(url) ? url : "#";
        return `<a href="${safe}" target="_blank" rel="noopener noreferrer">${label}</a>`;
      });
      return s;
    }

    while (i < lines.length) {
      const line = lines[i];

      // Fenced code block
      const fence = line.match(/^```(\w*)/);
      if (fence) {
        const lang = escapeHtml(fence[1] || "");
        const buf = [];
        i++;
        while (i < lines.length && !/^```/.test(lines[i])) {
          buf.push(escapeHtml(lines[i]));
          i++;
        }
        i++;
        out.push(`<pre><code class="lang-${lang}">${buf.join("\n")}</code></pre>`);
        continue;
      }

      // Blank line
      if (!line.trim()) {
        i++;
        continue;
      }

      // Horizontal rule
      if (/^(\s*[-*_]\s*){3,}$/.test(line)) {
        out.push("<hr />");
        i++;
        continue;
      }

      // Heading
      const heading = line.match(/^(#{1,6})\s+(.*)$/);
      if (heading) {
        const level = heading[1].length;
        out.push(`<h${level}>${formatInline(heading[2])}</h${level}>`);
        i++;
        continue;
      }

      // Blockquote
      if (/^>\s?/.test(line)) {
        const quoteLines = [];
        while (i < lines.length && /^>\s?/.test(lines[i])) {
          quoteLines.push(formatInline(lines[i].replace(/^>\s?/, "")));
          i++;
        }
        out.push(`<blockquote>${quoteLines.join("<br />")}</blockquote>`);
        continue;
      }

      // Table
      if (
        line.includes("|") &&
        i + 1 < lines.length &&
        /^[\s|:-]+$/.test(lines[i + 1]) &&
        lines[i + 1].includes("-")
      ) {
        const splitRow = (row) =>
          row
            .trim()
            .replace(/^\|/, "")
            .replace(/\|$/, "")
            .split("|")
            .map((cell) => cell.trim());
        const headers = splitRow(line);
        i += 2;
        const bodyRows = [];
        while (i < lines.length && lines[i].includes("|") && lines[i].trim()) {
          bodyRows.push(splitRow(lines[i]));
          i++;
        }
        out.push(
          `<table><thead><tr>${headers.map((h) => `<th>${formatInline(h)}</th>`).join("")}</tr></thead><tbody>${bodyRows
            .map((r) => `<tr>${r.map((c) => `<td>${formatInline(c)}</td>`).join("")}</tr>`)
            .join("")}</tbody></table>`,
        );
        continue;
      }

      // Unordered list
      if (/^\s*[-*+]\s+/.test(line)) {
        const items = [];
        while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) {
          items.push(`<li>${formatInline(lines[i].replace(/^\s*[-*+]\s+/, ""))}</li>`);
          i++;
        }
        out.push(`<ul>${items.join("")}</ul>`);
        continue;
      }

      // Ordered list
      if (/^\s*\d+\.\s+/.test(line)) {
        const items = [];
        while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
          items.push(`<li>${formatInline(lines[i].replace(/^\s*\d+\.\s+/, ""))}</li>`);
          i++;
        }
        out.push(`<ol>${items.join("")}</ol>`);
        continue;
      }

      // Paragraph
      const paraLines = [];
      while (
        i < lines.length &&
        lines[i].trim() &&
        !/^(#{1,6}\s|```|>\s?|\s*[-*+]\s+|\s*\d+\.\s+)/.test(lines[i])
      ) {
        paraLines.push(formatInline(lines[i]));
        i++;
      }
      out.push(`<p>${paraLines.join("<br />")}</p>`);
    }

    return out.join("\n");
  }

  // ==================================================
  // MAIN EXPLORER CONTROLLER
  // ==================================================

  const HOST_MODE = document.body.classList.contains("blocks-page")
    ? "blocks"
    : "python";
  const store = new window.PLUGProjectStore.ProjectStore();
  const compactMQ = window.matchMedia(
    "(max-width: 900px), (max-width: 1366px) and (pointer: coarse)",
  );

  // State
  let monacoEditor = null;
  const monacoModels = new Map(); // fileId -> monaco model
  const monacoViewStates = new Map(); // fileId -> viewState
  let suppressMonacoChange = false;
  let suppressBlocklyChange = false;
  let blocklyLoadedFileId = null;

  // Embedded cross-editor iframe
  let embedFrame = null;
  let embedReady = false;
  let embedReadyPromise = null;
  let embedRequestCounter = 0;
  const embedPendingRequests = new Map();
  let embedLoadedFileId = null;

  // UI state
  let selectedNodeId = null;
  let searchQuery = "";
  let inlineEdit = null; // { mode: "new-file"|"new-folder"|"rename", parentId, targetId, value, error }
  let dragNodeId = null;
  let dragExpandTimer = null;
  let mdViewMode = "split"; // "edit" | "split" | "preview"
  let textWordWrap = true;
  let activeMenu = null;
  let toastContainer = null;

  // DOM refs
  let shellEl,
    sidebarEl,
    resizerEl,
    backdropEl,
    projectSelectEl,
    searchInputEl,
    searchClearEl,
    searchStatusEl,
    treeEl,
    tabScrollEl,
    saveBtnEl,
    saveAllBtnEl,
    entryPillEl,
    breadcrumbEl,
    editorToolsEl,
    editorStageEl,
    primaryEditorEl,
    textEditorWrapEl,
    textAreaEl,
    jsonErrorBarEl,
    mdPreviewEl,
    emptyStateEl,
    storageBadgeEl,
    importInputEl;

  // ==================================================
  // TOAST NOTIFICATIONS
  // ==================================================

  function toast(message, type = "info", duration = 2600) {
    if (!toastContainer) {
      toastContainer = document.createElement("div");
      toastContainer.className = "plug-toasts";
      toastContainer.setAttribute("aria-live", "polite");
      document.body.appendChild(toastContainer);
    }
    const el = document.createElement("div");
    el.className = `plug-toast is-${type}`;
    el.textContent = message;
    toastContainer.appendChild(el);
    setTimeout(() => {
      el.remove();
    }, duration);
  }

  // ==================================================
  // MODAL HELPERS (No native alert/confirm/prompt)
  // ==================================================

  function showModal({ title, bodyHtml, buttons, onOpen }) {
    return new Promise((resolve) => {
      const dialog = document.createElement("dialog");
      dialog.className = "plug-modal";
      dialog.innerHTML = `
        <div class="plug-modal-header">
          <h3>${escapeHtml(title)}</h3>
          <button type="button" class="plug-icon-btn" data-dismiss aria-label="Close">&times;</button>
        </div>
        <div class="plug-modal-body">${bodyHtml}</div>
        <div class="plug-modal-footer"></div>
      `;

      const footer = dialog.querySelector(".plug-modal-footer");
      let settled = false;
      const done = (value) => {
        if (settled) return;
        settled = true;
        if (dialog.open) dialog.close();
        dialog.remove();
        resolve(value);
      };

      dialog.querySelector("[data-dismiss]").addEventListener("click", () => done(null));
      dialog.addEventListener("cancel", (e) => {
        e.preventDefault();
        done(null);
      });

      for (const btn of buttons) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = `plug-btn ${btn.variant ? "plug-btn-" + btn.variant : ""}`;
        b.textContent = btn.label;
        b.addEventListener("click", () => {
          if (btn.onClick) {
            btn.onClick(dialog, done);
          } else {
            done(btn.value);
          }
        });
        footer.appendChild(b);
      }

      document.body.appendChild(dialog);
      dialog.showModal();
      onOpen?.(dialog, done);
    });
  }

  async function confirmDialog({ title, message, confirmLabel = "Confirm", variant = "danger" }) {
    const res = await showModal({
      title,
      bodyHtml: `<p style="margin:0;">${escapeHtml(message)}</p>`,
      buttons: [
        { label: "Cancel", value: false },
        { label: confirmLabel, value: true, variant },
      ],
    });
    return res === true;
  }

  async function promptNameDialog({ title, label, initialValue = "", confirmLabel = "OK" }) {
    return showModal({
      title,
      bodyHtml: `
        <label style="display:block;font-weight:600;color:#334155;">${escapeHtml(label)}</label>
        <input type="text" class="plug-modal-input" value="${escapeHtml(initialValue)}" autocomplete="off" spellcheck="false" />
        <div class="plug-modal-error" hidden></div>
      `,
      buttons: [
        { label: "Cancel", value: null },
        {
          label: confirmLabel,
          variant: "primary",
          onClick(dialog, done) {
            const input = dialog.querySelector(".plug-modal-input");
            const errEl = dialog.querySelector(".plug-modal-error");
            const check = window.PLUGProjectStore.validateName(input.value);
            if (!check.valid) {
              errEl.textContent = check.error;
              errEl.hidden = false;
              input.focus();
              return;
            }
            done(check.name);
          },
        },
      ],
      onOpen(dialog, done) {
        const input = dialog.querySelector(".plug-modal-input");
        const errEl = dialog.querySelector(".plug-modal-error");
        input.focus();
        input.select();
        input.addEventListener("keydown", (e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            const check = window.PLUGProjectStore.validateName(input.value);
            if (!check.valid) {
              errEl.textContent = check.error;
              errEl.hidden = false;
              return;
            }
            done(check.name);
          }
        });
      },
    });
  }

  async function showMoveDialog(node) {
    const folders = store.getAllFolders().sort((a, b) =>
      store.getPath(a.id).localeCompare(store.getPath(b.id)),
    );
    let chosenParentId = node.parentId || null;

    const options = [{ id: null, label: `${store.project.name} (root)`, depth: 0 }];
    for (const folder of folders) {
      const path = store.getPath(folder.id);
      const depth = path.split("/").length;
      const disabled =
        node.type === "folder" &&
        (folder.id === node.id || store.isDescendant(folder.id, node.id));
      options.push({
        id: folder.id,
        label: path,
        depth,
        disabled,
      });
    }

    const target = await showModal({
      title: `Move "${node.name}"`,
      bodyHtml: `
        <div>Select the destination folder:</div>
        <div class="plug-move-list" role="listbox"></div>
        <div class="plug-modal-error" hidden></div>
      `,
      buttons: [
        { label: "Cancel", value: undefined },
        { label: "Move Here", variant: "primary", onClick: (_, done) => done(chosenParentId) },
      ],
      onOpen(dialog) {
        const list = dialog.querySelector(".plug-move-list");
        const renderOptions = () => {
          list.replaceChildren();
          for (const opt of options) {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "plug-move-option";
            if (chosenParentId === opt.id) btn.classList.add("is-selected");
            btn.disabled = Boolean(opt.disabled);
            btn.innerHTML = `${ICONS.folderClosed}<span>${escapeHtml(opt.label)}</span>`;
            btn.addEventListener("click", () => {
              chosenParentId = opt.id;
              renderOptions();
            });
            list.appendChild(btn);
          }
        };
        renderOptions();
      },
    });

    if (target === undefined) return;
    try {
      await store.moveNode(node.id, target);
      toast(`Moved "${node.name}".`, "success");
      renderAll();
    } catch (err) {
      toast(err.message, "error", 3600);
    }
  }

  // ==================================================
  // CONTEXT MENU
  // ==================================================

  function closeContextMenu() {
    if (activeMenu) {
      activeMenu.remove();
      activeMenu = null;
    }
  }

  function showContextMenu(x, y, items) {
    closeContextMenu();
    const menu = document.createElement("div");
    menu.className = "plug-context-menu";
    menu.setAttribute("role", "menu");

    for (const item of items) {
      if (item.sep) {
        const sep = document.createElement("div");
        sep.className = "plug-ctx-sep";
        menu.appendChild(sep);
        continue;
      }
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `plug-ctx-item ${item.danger ? "is-danger" : ""}`;
      btn.setAttribute("role", "menuitem");
      btn.disabled = Boolean(item.disabled);
      btn.innerHTML = `
        ${item.icon || ""}
        <span class="plug-ctx-label">${escapeHtml(item.label)}</span>
        ${item.shortcut ? `<span class="plug-ctx-shortcut">${escapeHtml(item.shortcut)}</span>` : ""}
      `;
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        closeContextMenu();
        item.action?.();
      });
      menu.appendChild(btn);
    }

    document.body.appendChild(menu);
    const rect = menu.getBoundingClientRect();
    const clampedX = Math.max(6, Math.min(x, window.innerWidth - rect.width - 6));
    const clampedY = Math.max(6, Math.min(y, window.innerHeight - rect.height - 6));
    menu.style.left = `${clampedX}px`;
    menu.style.top = `${clampedY}px`;
    activeMenu = menu;
  }

  document.addEventListener("click", (e) => {
    if (activeMenu && !activeMenu.contains(e.target)) {
      closeContextMenu();
    }
  });
  window.addEventListener("blur", closeContextMenu);
  window.addEventListener("resize", closeContextMenu);

  // ==================================================
  // DOM SCAFFOLDING (Integrates into python.html & blocks.html)
  // ==================================================

  function mountShell() {
    document.documentElement.dataset.theme = "light";
    document.body.classList.add("plug-explorer-active");

    const workspace = document.querySelector(".workspace");
    if (!workspace) {
      throw new Error("PLUGCode workspace element not found.");
    }

    // Create IDE Shell replacing workspace in DOM flow
    shellEl = document.createElement("div");
    shellEl.className = "plug-ide-shell";

    // Sidebar
    sidebarEl = document.createElement("aside");
    sidebarEl.className = "plug-explorer";
    sidebarEl.setAttribute("aria-label", "Project Explorer");
    sidebarEl.innerHTML = `
      <div class="plug-explorer-header">
        <span class="plug-explorer-title">Project Explorer</span>
        <div class="plug-explorer-actions">
          <button type="button" class="plug-icon-btn" data-action="new-file" title="New File">${ICONS.newFile}</button>
          <button type="button" class="plug-icon-btn" data-action="new-folder" title="New Folder">${ICONS.newFolder}</button>
          <button type="button" class="plug-icon-btn" data-action="collapse-all" title="Collapse All Folders">${ICONS.collapseAll}</button>
          <button type="button" class="plug-icon-btn" data-action="refresh" title="Refresh Explorer">${ICONS.refresh}</button>
        </div>
      </div>
      <div class="plug-project-bar">
        <select class="plug-project-select" aria-label="Active project"></select>
        <button type="button" class="plug-icon-btn" data-action="new-project" title="New Project">${ICONS.plus}</button>
        <button type="button" class="plug-icon-btn" data-action="rename-project" title="Rename Project">${ICONS.rename}</button>
      </div>
      <div class="plug-search-wrap">
        <span class="plug-search-icon">${ICONS.search}</span>
        <input type="text" class="plug-search-input" placeholder="Filter files… (Ctrl+P)" aria-label="Search project files" autocomplete="off" spellcheck="false" />
        <button type="button" class="plug-search-clear" title="Clear search" aria-label="Clear search" hidden>&times;</button>
      </div>
      <div class="plug-search-status" hidden></div>
      <div class="plug-tree" role="tree" tabindex="0" aria-label="Project files"></div>
      <div class="plug-explorer-footer">
        <span class="plug-storage-badge"><span class="plug-storage-dot"></span><span class="plug-storage-label">Saved locally</span></span>
        <span class="plug-file-count"></span>
      </div>
    `;

    resizerEl = document.createElement("div");
    resizerEl.className = "plug-explorer-resizer";
    resizerEl.setAttribute("role", "separator");
    resizerEl.setAttribute("aria-orientation", "vertical");
    resizerEl.title = "Drag to resize explorer";

    backdropEl = document.createElement("div");
    backdropEl.className = "plug-explorer-backdrop";

    const mainEl = document.createElement("div");
    mainEl.className = "plug-explorer-main";

    // Tab bar
    const tabbarEl = document.createElement("div");
    tabbarEl.className = "plug-tabbar";
    tabbarEl.innerHTML = `
      <button type="button" class="plug-sidebar-toggle-btn" data-action="toggle-sidebar" title="Toggle Project Explorer (Ctrl+Shift+E)" aria-label="Toggle Project Explorer">${ICONS.sidebar}</button>
      <div class="plug-tabs-scroll" role="tablist" aria-label="Open files"></div>
      <div class="plug-tabbar-actions">
        <button type="button" class="plug-mini-btn" data-action="save-active" title="Save File (Ctrl+S)">${ICONS.save}<span>Save</span></button>
        <button type="button" class="plug-mini-btn" data-action="save-all" title="Save All (Ctrl+Shift+S)"><span>Save All</span></button>
      </div>
    `;

    // Wrap workspace inside shell
    workspace.parentNode.insertBefore(shellEl, workspace);
    shellEl.append(sidebarEl, resizerEl, backdropEl, mainEl);
    mainEl.append(tabbarEl, workspace);

    // Wrap primary editor inside .plug-editor-column
    primaryEditorEl = document.getElementById("editor");
    const editorCol = document.createElement("div");
    editorCol.className = "plug-editor-column";
    editorCol.innerHTML = `
      <div class="plug-editor-toolbar">
        <div class="plug-breadcrumb"></div>
        <div class="plug-editor-tools"></div>
      </div>
      <div class="plug-editor-stage"></div>
    `;
    primaryEditorEl.parentNode.insertBefore(editorCol, primaryEditorEl);
    editorStageEl = editorCol.querySelector(".plug-editor-stage");
    editorStageEl.appendChild(primaryEditorEl);

    breadcrumbEl = editorCol.querySelector(".plug-breadcrumb");
    editorToolsEl = editorCol.querySelector(".plug-editor-tools");

    // Built-in text / JSON / Markdown editor panel
    textEditorWrapEl = document.createElement("div");
    textEditorWrapEl.className = "plug-text-editor-wrap plug-pane-hidden";
    textEditorWrapEl.innerHTML = `
      <div class="plug-text-input-pane">
        <textarea class="plug-text-textarea" spellcheck="false" autocomplete="off" autocorrect="off" autocapitalize="off"></textarea>
        <div class="plug-json-error-bar" hidden></div>
      </div>
      <div class="plug-md-preview" hidden></div>
    `;
    editorStageEl.appendChild(textEditorWrapEl);
    textAreaEl = textEditorWrapEl.querySelector(".plug-text-textarea");
    jsonErrorBarEl = textEditorWrapEl.querySelector(".plug-json-error-bar");
    mdPreviewEl = textEditorWrapEl.querySelector(".plug-md-preview");

    // Empty editor state
    emptyStateEl = document.createElement("div");
    emptyStateEl.className = "plug-empty-state plug-pane-hidden";
    emptyStateEl.innerHTML = `
      <h3>No file open</h3>
      <p>Select a file from the Project Explorer, or create a new file to start building.</p>
      <div class="plug-empty-actions">
        <button type="button" class="plug-btn plug-btn-primary" data-action="empty-new-file">New File</button>
        <button type="button" class="plug-btn" data-action="empty-new-folder">New Folder</button>
      </div>
    `;
    editorStageEl.appendChild(emptyStateEl);

    // Cache sidebar DOM
    projectSelectEl = sidebarEl.querySelector(".plug-project-select");
    searchInputEl = sidebarEl.querySelector(".plug-search-input");
    searchClearEl = sidebarEl.querySelector(".plug-search-clear");
    searchStatusEl = sidebarEl.querySelector(".plug-search-status");
    treeEl = sidebarEl.querySelector(".plug-tree");
    storageBadgeEl = sidebarEl.querySelector(".plug-storage-label");
    tabScrollEl = tabbarEl.querySelector(".plug-tabs-scroll");
    saveBtnEl = tabbarEl.querySelector('[data-action="save-active"]');
    saveAllBtnEl = tabbarEl.querySelector('[data-action="save-all"]');

    // Hidden multi-file import input
    importInputEl = document.createElement("input");
    importInputEl.type = "file";
    importInputEl.multiple = true;
    importInputEl.accept = ".py,.plugpy,.json,.txt,.md,.plugproj";
    importInputEl.hidden = true;
    document.body.appendChild(importInputEl);

    // Add entry point indicator pill in menubar
    const menubar = document.querySelector(".menubar");
    if (menubar) {
      const meta = document.createElement("div");
      meta.className = "plug-menubar-meta";
      entryPillEl = document.createElement("button");
      entryPillEl.type = "button";
      entryPillEl.className = "plug-entry-pill";
      entryPillEl.hidden = true;
      entryPillEl.title = "Select project entry point executed by Run";
      meta.appendChild(entryPillEl);
      menubar.appendChild(meta);
    }

    upgradeFileMenu();
    bindShellEvents();
  }

  function upgradeFileMenu() {
    const fileMenu = document.getElementById("fileMenu");
    if (!fileMenu) return;

    fileMenu.innerHTML = `
      <a href="#" data-menu="new-file">New File…</a>
      <a href="#" data-menu="new-folder">New Folder…</a>
      <a href="#" data-menu="new-project">New Project…</a>
      <hr />
      <a href="python.html">New Python</a>
      <hr />
      <a href="#" data-menu="save">Save <span style="float:right;opacity:.55;font-size:11px">Ctrl+S</span></a>
      <a href="#" data-menu="save-all">Save All <span style="float:right;opacity:.55;font-size:11px">Ctrl+Shift+S</span></a>
      <hr />
      <a href="#" data-menu="import">Import Files / Project…</a>
      <a href="#" data-menu="export-file">Download Current File</a>
      <a href="#" data-menu="export-project">Export Project (.plugproj)</a>
    `;

    fileMenu.addEventListener("click", async (e) => {
      const link = e.target.closest("[data-menu]");
      if (!link) return;
      e.preventDefault();
      const action = link.dataset.menu;
      fileMenu.hidden = true;
      document.getElementById("fileMenuButton")?.setAttribute("aria-expanded", "false");

      switch (action) {
        case "new-file":
          startInlineCreate("file", getTargetParentForNew());
          break;
        case "new-folder":
          startInlineCreate("folder", getTargetParentForNew());
          break;
        case "new-project":
          await createNewProjectFlow();
          break;
        case "save":
          await saveActiveFile();
          break;
        case "save-all":
          await saveAllFiles();
          break;
        case "import":
          importInputEl.click();
          break;
        case "export-file":
          downloadCurrentFile();
          break;
        case "export-project":
          exportCurrentProject();
          break;
      }
    });
  }

  function getTargetParentForNew() {
    if (!selectedNodeId) return null;
    const node = store.getNode(selectedNodeId);
    if (!node) return null;
    return node.type === "folder" ? node.id : node.parentId || null;
  }

  function bindShellEvents() {
    // Explorer header buttons
    sidebarEl.addEventListener("click", async (e) => {
      const btn = e.target.closest("[data-action]");
      if (!btn) return;
      switch (btn.dataset.action) {
        case "new-file":
          startInlineCreate("file", getTargetParentForNew());
          break;
        case "new-folder":
          startInlineCreate("folder", getTargetParentForNew());
          break;
        case "collapse-all":
          store.setAllFoldersExpanded(false);
          renderTree();
          break;
        case "refresh":
          await refreshExplorer();
          break;
        case "new-project":
          await createNewProjectFlow();
          break;
        case "rename-project":
          await renameProjectFlow();
          break;
      }
    });

    // Empty state actions
    emptyStateEl.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-action]");
      if (!btn) return;
      if (btn.dataset.action === "empty-new-file") {
        startInlineCreate("file", null);
      } else if (btn.dataset.action === "empty-new-folder") {
        startInlineCreate("folder", null);
      }
    });

    // Project switcher
    projectSelectEl.addEventListener("change", async () => {
      const nextId = projectSelectEl.value;
      if (!nextId || nextId === store.project?.id) return;
      if (store.hasUnsavedChanges()) {
        const choice = await showModal({
          title: "Unsaved changes",
          bodyHtml: `<p style="margin:0;">You have unsaved changes in <strong>${escapeHtml(store.project.name)}</strong>. Save them before switching projects?</p>`,
          buttons: [
            { label: "Cancel", value: "cancel" },
            { label: "Discard & Switch", value: "discard", variant: "danger" },
            { label: "Save All & Switch", value: "save", variant: "primary" },
          ],
        });
        if (!choice || choice === "cancel") {
          projectSelectEl.value = store.project.id;
          return;
        }
        if (choice === "save") {
          await saveAllFiles();
        }
      }
      disposeAllMonacoModels();
      blocklyLoadedFileId = null;
      embedLoadedFileId = null;
      await store.loadProject(nextId);
      renderAll();
      await syncEditorWithActiveTab();
      toast(`Opened "${store.project.name}".`, "info");
    });

    // Search input
    searchInputEl.addEventListener("input", () => {
      searchQuery = searchInputEl.value;
      searchClearEl.hidden = !searchQuery;
      renderTree();
    });
    searchInputEl.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        searchQuery = "";
        searchInputEl.value = "";
        searchClearEl.hidden = true;
        renderTree();
      }
    });
    searchClearEl.addEventListener("click", () => {
      searchQuery = "";
      searchInputEl.value = "";
      searchClearEl.hidden = true;
      searchInputEl.focus();
      renderTree();
    });

    // Tab bar controls
    document
      .querySelector('[data-action="toggle-sidebar"]')
      ?.addEventListener("click", () => toggleSidebar());
    saveBtnEl.addEventListener("click", () => saveActiveFile());
    saveAllBtnEl.addEventListener("click", () => saveAllFiles());
    backdropEl.addEventListener("click", () => setSidebarVisible(false));

    // Entry point pill click -> choose entry point modal
    entryPillEl?.addEventListener("click", () => showEntryPointPicker());

    // Tree root context menu & drag/drop onto empty area
    treeEl.addEventListener("contextmenu", (e) => {
      if (e.target.closest(".plug-tree-row")) return;
      e.preventDefault();
      showContextMenu(e.clientX, e.clientY, getRootContextMenuItems());
    });

    treeEl.addEventListener("dragover", (e) => {
      if (!dragNodeId) return;
      if (e.target.closest(".plug-tree-row[data-type='folder']")) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = "move";
      treeEl.classList.add("is-drop-root");
    });
    treeEl.addEventListener("dragleave", (e) => {
      if (e.target === treeEl) {
        treeEl.classList.remove("is-drop-root");
      }
    });
    treeEl.addEventListener("drop", async (e) => {
      if (!dragNodeId) return;
      if (e.target.closest(".plug-tree-row[data-type='folder']")) return;
      e.preventDefault();
      treeEl.classList.remove("is-drop-root");
      const draggedId = dragNodeId;
      dragNodeId = null;
      await handleDropMove(draggedId, null);
    });

    // Tree keyboard navigation
    treeEl.addEventListener("keydown", (e) => handleTreeKeydown(e));

    // Resizer drag
    let resizing = false;
    resizerEl.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      resizing = true;
      resizerEl.classList.add("is-dragging");
      resizerEl.setPointerCapture(e.pointerId);
    });
    resizerEl.addEventListener("pointermove", (e) => {
      if (!resizing) return;
      const rect = shellEl.getBoundingClientRect();
      const width = Math.max(180, Math.min(480, e.clientX - rect.left));
      shellEl.style.setProperty("--exp-sidebar-width", `${width}px`);
      resizeActiveEditors();
    });
    const endResize = () => {
      if (!resizing) return;
      resizing = false;
      resizerEl.classList.remove("is-dragging");
      const width = sidebarEl.getBoundingClientRect().width;
      store.setSidebarWidth(width);
      resizeActiveEditors();
    };
    resizerEl.addEventListener("pointerup", endResize);
    resizerEl.addEventListener("pointercancel", endResize);

    // Built-in textarea editor events
    textAreaEl.addEventListener("input", () => {
      const fileId = store.uiState.activeTabId;
      if (!fileId) return;
      const file = store.getNode(fileId);
      if (!file) return;
      const val = textAreaEl.value;
      store.setDraft(fileId, val);
      const ext = window.PLUGProjectStore.getExtension(file.name);
      if (ext === ".json") {
        updateJsonValidationUI(val);
      } else if (ext === ".md") {
        mdPreviewEl.innerHTML = renderMarkdown(val);
      }
      renderTabs();
      renderTree();
      updateSaveButtons();
    });

    textAreaEl.addEventListener("keydown", (e) => {
      if (e.key === "Tab") {
        e.preventDefault();
        const start = textAreaEl.selectionStart;
        const end = textAreaEl.selectionEnd;
        const val = textAreaEl.value;
        textAreaEl.value = val.slice(0, start) + "  " + val.slice(end);
        textAreaEl.selectionStart = textAreaEl.selectionEnd = start + 2;
        textAreaEl.dispatchEvent(new Event("input"));
      }
    });

    // Multi-file import
    importInputEl.addEventListener("change", async () => {
      const files = [...(importInputEl.files || [])];
      importInputEl.value = "";
      if (files.length === 0) return;

      for (const file of files) {
        try {
          const text = await file.text();
          if (file.name.toLowerCase().endsWith(".plugproj")) {
            const parsed = JSON.parse(text);
            disposeAllMonacoModels();
            blocklyLoadedFileId = null;
            embedLoadedFileId = null;
            await store.importBundle(parsed);
            toast(`Imported project "${store.project.name}".`, "success");
          } else {
            const node = await store.importSingleFile(
              file.name,
              text,
              getTargetParentForNew(),
            );
            store.openTab(node.id);
            toast(`Imported "${node.name}".`, "success");
          }
        } catch (err) {
          toast(`Failed to import "${file.name}": ${err.message}`, "error", 4000);
        }
      }
      renderAll();
      await syncEditorWithActiveTab();
    });

    // Global keyboard shortcuts (capture phase so we cleanly supersede legacy handlers)
    document.addEventListener(
      "keydown",
      (e) => {
        const mod = e.ctrlKey || e.metaKey;
        const key = e.key.toLowerCase();

        if (mod && key === "s" && e.shiftKey) {
          e.preventDefault();
          e.stopPropagation();
          saveAllFiles();
          return;
        }
        if (mod && key === "s") {
          e.preventDefault();
          e.stopPropagation();
          saveActiveFile();
          return;
        }
        if (mod && e.shiftKey && key === "e") {
          e.preventDefault();
          setSidebarVisible(true);
          treeEl.focus();
          return;
        }
        if (mod && key === "p") {
          e.preventDefault();
          setSidebarVisible(true);
          searchInputEl.focus();
          searchInputEl.select();
          return;
        }
        if (e.altKey && key === "w") {
          e.preventDefault();
          if (store.uiState.activeTabId) {
            closeTabWithConfirm(store.uiState.activeTabId);
          }
          return;
        }
        if (e.key === "Escape" && activeMenu) {
          closeContextMenu();
        }
      },
      true,
    );

    // Unsaved changes guard on page close/refresh
    window.addEventListener("beforeunload", (e) => {
      if (store.hasUnsavedChanges()) {
        e.preventDefault();
        e.returnValue = "";
      }
    });

    // Listen to embed iframe messages
    window.addEventListener("message", (event) => {
      if (SAME_ORIGIN !== "*" && event.origin !== ORIGIN) return;
      if (!embedFrame || event.source !== embedFrame.contentWindow) return;
      const data = event.data;
      if (!data || data.source !== "plug-embed") return;

      if (data.type === "ready") {
        embedReady = true;
        embedReadyPromise = null;
        return;
      }
      if (data.type === "content-changed" && data.fileId) {
        store.setDraft(data.fileId, data.content);
        renderTabs();
        renderTree();
        updateSaveButtons();
        return;
      }
      if (data.type === "response" && data.requestId) {
        const pending = embedPendingRequests.get(data.requestId);
        if (pending) {
          embedPendingRequests.delete(data.requestId);
          clearTimeout(pending.timer);
          pending.resolve(data);
        }
        return;
      }
      if (data.type === "error" && data.requestId) {
        const pending = embedPendingRequests.get(data.requestId);
        if (pending) {
          embedPendingRequests.delete(data.requestId);
          clearTimeout(pending.timer);
          pending.reject(new Error(data.message));
        }
      }
    });

    // Respond to compact viewport changes
    compactMQ.addEventListener("change", () => {
      if (compactMQ.matches) {
        shellEl.classList.add("sidebar-collapsed");
      } else {
        shellEl.classList.toggle("sidebar-collapsed", !store.uiState.sidebarVisible);
      }
      resizeActiveEditors();
    });

    // Wire mobile nav "Files" button if present (added by responsive.js)
    setTimeout(() => installMobileFilesButton(), 120);
  }

  function installMobileFilesButton() {
    const mobileNav = document.querySelector(".mobile-nav");
    if (!mobileNav || mobileNav.querySelector('[data-view="files"]')) return;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.dataset.view = "files";
    btn.title = "Files";
    btn.setAttribute("aria-label", "Files");
    btn.innerHTML = `
      <span>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z"/>
        </svg>
      </span>
    `;
    btn.addEventListener("click", () => {
      toggleSidebar();
    });
    mobileNav.insertBefore(btn, mobileNav.firstChild);
  }

  function setSidebarVisible(visible) {
    shellEl.classList.toggle("sidebar-collapsed", !visible);
    if (!compactMQ.matches) {
      store.setSidebarVisible(visible);
    }
    resizeActiveEditors();
  }

  function toggleSidebar() {
    const collapsed = shellEl.classList.contains("sidebar-collapsed");
    setSidebarVisible(collapsed);
  }

  function resizeActiveEditors() {
    requestAnimationFrame(() => {
      if (monacoEditor) {
        monacoEditor.layout();
      }
      if (typeof Blockly !== "undefined" && Blockly.getMainWorkspace?.()) {
        Blockly.svgResize(Blockly.getMainWorkspace());
      }
      if (embedFrame?.contentWindow && embedReady) {
        embedFrame.contentWindow.postMessage(
          { target: "plug-embed", type: "resize" },
          SAME_ORIGIN,
        );
      }
    });
  }

  // ==================================================
  // EMBED IFRAME BRIDGE CLIENT
  // ==================================================

  function ensureEmbedFrame() {
    const targetMode = HOST_MODE === "python" ? "blocks" : "python";
    if (embedFrame) {
      if (embedReady) return Promise.resolve(embedFrame);
      if (embedReadyPromise) return embedReadyPromise;
    }

    embedFrame = document.createElement("iframe");
    embedFrame.className = "plug-embed-frame plug-pane-hidden";
    embedFrame.title =
      targetMode === "blocks" ? "PLUGCode Blockly Editor" : "PLUGCode Python Editor";
    embedFrame.src = `${targetMode}.html?embed=1`;
    editorStageEl.appendChild(embedFrame);

    embedReadyPromise = new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        if (!embedReady) {
          reject(new Error(`Timed out loading embedded ${targetMode} editor.`));
        }
      }, 15000);
      const check = () => {
        if (embedReady) {
          clearTimeout(timeout);
          resolve(embedFrame);
        } else {
          setTimeout(check, 60);
        }
      };
      check();
    });
    return embedReadyPromise;
  }

  function requestEmbed(type, payload = {}) {
    return new Promise((resolve, reject) => {
      if (!embedFrame?.contentWindow || !embedReady) {
        reject(new Error("Embedded editor is not ready."));
        return;
      }
      const requestId = `req_${++embedRequestCounter}`;
      const timer = setTimeout(() => {
        embedPendingRequests.delete(requestId);
        reject(new Error("Embedded editor request timed out."));
      }, 8000);
      embedPendingRequests.set(requestId, { resolve, reject, timer });
      embedFrame.contentWindow.postMessage(
        { target: "plug-embed", type, requestId, ...payload },
        SAME_ORIGIN,
      );
    });
  }

  // ==================================================
  // TREE RENDERING & SEARCH
  // ==================================================

  function getFilteredMatches() {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return null;
    const matchedIds = new Set();
    const ancestorIds = new Set();
    let count = 0;

    for (const node of store.getAllNodes()) {
      const path = store.getPath(node.id).toLowerCase();
      if (node.name.toLowerCase().includes(q) || path.includes(q)) {
        matchedIds.add(node.id);
        if (node.type === "file") count++;
        let p = node.parentId;
        while (p) {
          ancestorIds.add(p);
          p = store.getNode(p)?.parentId || null;
        }
      }
    }
    return { matchedIds, ancestorIds, query: q, count };
  }

  function highlightMatch(text, query) {
    if (!query) return escapeHtml(text);
    const lower = text.toLowerCase();
    const idx = lower.indexOf(query);
    if (idx < 0) return escapeHtml(text);
    return (
      escapeHtml(text.slice(0, idx)) +
      "<mark>" +
      escapeHtml(text.slice(idx, idx + query.length)) +
      "</mark>" +
      escapeHtml(text.slice(idx + query.length))
    );
  }

  function renderAll() {
    renderProjectBar();
    renderEntryPill();
    renderTree();
    renderTabs();
    updateSaveButtons();
    updateBreadcrumbAndTools();
    if (storageBadgeEl) {
      const labels = {
        indexeddb: "Saved (IndexedDB)",
        localstorage: "Saved (Local)",
        memory: "Memory only",
      };
      storageBadgeEl.textContent = labels[store.storageMode] || "Saved";
    }
  }

  function renderProjectBar() {
    projectSelectEl.replaceChildren();
    for (const proj of store.projects) {
      const opt = document.createElement("option");
      opt.value = proj.id;
      opt.textContent = proj.name;
      opt.selected = proj.id === store.project?.id;
      projectSelectEl.appendChild(opt);
    }
    const countEl = sidebarEl.querySelector(".plug-file-count");
    if (countEl) {
      const files = store.getAllFiles().length;
      countEl.textContent = `${files} file${files === 1 ? "" : "s"}`;
    }
  }

  function renderEntryPill() {
    if (!entryPillEl) return;
    entryPillEl.hidden = false;
    const entryPath = store.getEntryPointPath();
    if (entryPath) {
      entryPillEl.classList.remove("is-empty");
      entryPillEl.innerHTML = `${ICONS.play}<span class="plug-entry-pill-text">Entry: ${escapeHtml(entryPath)}</span>`;
    } else {
      entryPillEl.classList.add("is-empty");
      entryPillEl.innerHTML = `${ICONS.play}<span class="plug-entry-pill-text">No entry point</span>`;
    }
  }

  function renderTree() {
    const filter = getFilteredMatches();
    treeEl.replaceChildren();

    if (filter) {
      searchStatusEl.hidden = false;
      searchStatusEl.textContent =
        filter.count > 0
          ? `${filter.count} matching file${filter.count === 1 ? "" : "s"}`
          : filter.matchedIds.size > 0
            ? `${filter.matchedIds.size} matching folder(s)`
            : "No matching files or folders";
    } else {
      searchStatusEl.hidden = true;
    }

    const renderLevel = (parentId, depth) => {
      const children = store.listChildren(parentId);

      // Show inline creator at top of this folder level if active
      if (
        inlineEdit &&
        (inlineEdit.mode === "new-file" || inlineEdit.mode === "new-folder") &&
        (inlineEdit.parentId || null) === (parentId || null)
      ) {
        treeEl.appendChild(buildInlineInputRow(depth, inlineEdit.mode === "new-folder"));
      }

      for (const node of children) {
        if (filter && !filter.matchedIds.has(node.id) && !filter.ancestorIds.has(node.id)) {
          continue;
        }

        const isFolder = node.type === "folder";
        const isExpanded =
          isFolder && (filter ? true : store.isFolderExpanded(node.id));
        const isSelected = selectedNodeId === node.id;
        const isActive = store.uiState.activeTabId === node.id;
        const isDirty = !isFolder && store.isDirty(node.id);
        const isEntry = !isFolder && store.project?.entryPointId === node.id;

        if (inlineEdit && inlineEdit.mode === "rename" && inlineEdit.targetId === node.id) {
          treeEl.appendChild(buildInlineInputRow(depth, isFolder));
          if (isFolder && isExpanded) {
            renderLevel(node.id, depth + 1);
          }
          continue;
        }

        const row = document.createElement("div");
        row.className = "plug-tree-row";
        if (isSelected) row.classList.add("is-selected");
        if (isActive) row.classList.add("is-active");
        row.dataset.id = node.id;
        row.dataset.type = node.type;
        row.dataset.depth = String(depth);
        row.setAttribute("role", "treeitem");
        row.setAttribute("aria-selected", String(isSelected));
        if (isFolder) row.setAttribute("aria-expanded", String(isExpanded));
        row.draggable = true;

        // Indent guides
        const guides = document.createElement("span");
        guides.className = "plug-indent-guides";
        for (let g = 0; g < depth; g++) {
          const line = document.createElement("span");
          line.className = "plug-indent-guide";
          guides.appendChild(line);
        }
        row.appendChild(guides);

        // Chevron
        const chevron = document.createElement("span");
        chevron.className = "plug-tree-chevron";
        if (isFolder) {
          if (isExpanded) chevron.classList.add("is-open");
          chevron.innerHTML = ICONS.chevron;
        } else {
          chevron.classList.add("is-spacer");
        }
        row.appendChild(chevron);

        // Icon
        const icon = document.createElement("span");
        icon.className = "plug-file-icon";
        icon.innerHTML = getFileIcon(node.name, isFolder, isExpanded);
        row.appendChild(icon);

        // Name
        const nameEl = document.createElement("span");
        nameEl.className = "plug-tree-name";
        nameEl.innerHTML = highlightMatch(node.name, filter?.query || "");
        nameEl.title = store.getPath(node.id);
        row.appendChild(nameEl);

        // Entry point play badge
        if (isEntry) {
          const badge = document.createElement("span");
          badge.className = "plug-entry-badge";
          badge.title = "Project Entry Point";
          badge.innerHTML = ICONS.play;
          row.appendChild(badge);
        }

        // Unsaved indicator dot
        if (isDirty) {
          const dot = document.createElement("span");
          dot.className = "plug-dirty-dot";
          dot.title = "Unsaved changes";
          row.appendChild(dot);
        }

        // Overflow menu button (for easy touch & mouse access)
        const moreBtn = document.createElement("button");
        moreBtn.type = "button";
        moreBtn.className = "plug-row-more";
        moreBtn.title = "More actions";
        moreBtn.setAttribute("aria-label", `Actions for ${node.name}`);
        moreBtn.innerHTML = ICONS.more;
        moreBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          selectedNodeId = node.id;
          const rect = moreBtn.getBoundingClientRect();
          showContextMenu(
            rect.left,
            rect.bottom + 4,
            isFolder ? getFolderContextMenuItems(node) : getFileContextMenuItems(node),
          );
        });
        row.appendChild(moreBtn);

        // Click handling
        row.addEventListener("click", async (e) => {
          e.stopPropagation();
          selectedNodeId = node.id;
          if (isFolder) {
            store.setFolderExpanded(node.id, !store.isFolderExpanded(node.id));
            renderTree();
          } else {
            await openFile(node.id);
            if (compactMQ.matches) setSidebarVisible(false);
          }
        });

        // Right-click context menu
        row.addEventListener("contextmenu", (e) => {
          e.preventDefault();
          e.stopPropagation();
          selectedNodeId = node.id;
          renderTree();
          showContextMenu(
            e.clientX,
            e.clientY,
            isFolder ? getFolderContextMenuItems(node) : getFileContextMenuItems(node),
          );
        });

        // Drag & Drop
        row.addEventListener("dragstart", (e) => {
          dragNodeId = node.id;
          row.classList.add("is-dragging");
          e.dataTransfer.effectAllowed = "move";
          try {
            e.dataTransfer.setData("text/plain", node.id);
          } catch {}
        });
        row.addEventListener("dragend", () => {
          dragNodeId = null;
          clearTimeout(dragExpandTimer);
          treeEl
            .querySelectorAll(".is-dragging, .is-drop-target, .is-drop-root")
            .forEach((el) =>
              el.classList.remove("is-dragging", "is-drop-target", "is-drop-root"),
            );
        });

        if (isFolder) {
          row.addEventListener("dragover", (e) => {
            if (!dragNodeId || dragNodeId === node.id) return;
            const dragged = store.getNode(dragNodeId);
            if (!dragged) return;
            if (dragged.type === "folder" && store.isDescendant(node.id, dragged.id)) {
              return;
            }
            e.preventDefault();
            e.stopPropagation();
            e.dataTransfer.dropEffect = "move";
            row.classList.add("is-drop-target");
            treeEl.classList.remove("is-drop-root");
            if (!store.isFolderExpanded(node.id)) {
              clearTimeout(dragExpandTimer);
              dragExpandTimer = setTimeout(() => {
                store.setFolderExpanded(node.id, true);
                renderTree();
              }, 600);
            }
          });
          row.addEventListener("dragleave", () => {
            row.classList.remove("is-drop-target");
            clearTimeout(dragExpandTimer);
          });
          row.addEventListener("drop", async (e) => {
            e.preventDefault();
            e.stopPropagation();
            clearTimeout(dragExpandTimer);
            row.classList.remove("is-drop-target");
            const draggedId = dragNodeId;
            dragNodeId = null;
            if (draggedId) {
              await handleDropMove(draggedId, node.id);
            }
          });
        }

        treeEl.appendChild(row);

        if (isFolder && isExpanded) {
          renderLevel(node.id, depth + 1);
        }
      }
    };

    renderLevel(null, 0);

    if (treeEl.children.length === 0) {
      const empty = document.createElement("div");
      empty.className = "plug-tree-empty";
      empty.textContent = filter
        ? "No files match your filter."
        : "This project is empty. Use the buttons above to create files and folders.";
      treeEl.appendChild(empty);
    }
  }

  function buildInlineInputRow(depth, isFolder) {
    const frag = document.createDocumentFragment();
    const row = document.createElement("div");
    row.className = "plug-tree-row is-selected";
    row.dataset.inline = "true";

    const guides = document.createElement("span");
    guides.className = "plug-indent-guides";
    for (let g = 0; g < depth; g++) {
      const line = document.createElement("span");
      line.className = "plug-indent-guide";
      guides.appendChild(line);
    }
    row.appendChild(guides);

    const spacer = document.createElement("span");
    spacer.className = "plug-tree-chevron is-spacer";
    row.appendChild(spacer);

    const icon = document.createElement("span");
    icon.className = "plug-file-icon";
    icon.innerHTML = isFolder
      ? ICONS.folderClosed
      : getFileIcon(inlineEdit.value || "file.py", false, false);
    row.appendChild(icon);

    const input = document.createElement("input");
    input.type = "text";
    input.className = "plug-inline-input";
    if (inlineEdit.error) input.classList.add("is-error");
    input.value = inlineEdit.value;
    input.placeholder = isFolder ? "folder-name" : "script.py";
    input.spellcheck = false;
    input.autocomplete = "off";
    row.appendChild(input);

    let finalized = false;
    const cancel = () => {
      if (finalized) return;
      finalized = true;
      inlineEdit = null;
      renderTree();
    };

    const commit = async () => {
      if (finalized || !inlineEdit) return;
      const raw = input.value.trim();
      if (!raw) {
        cancel();
        return;
      }

      const mode = inlineEdit.mode;
      const parentId = inlineEdit.parentId;
      const targetId = inlineEdit.targetId;

      try {
        if (mode === "new-file") {
          const created = await store.createFile(parentId, raw);
          finalized = true;
          inlineEdit = null;
          selectedNodeId = created.id;
          await openFile(created.id);
          renderAll();
          toast(`Created "${created.name}".`, "success");
        } else if (mode === "new-folder") {
          const created = await store.createFolder(parentId, raw);
          finalized = true;
          inlineEdit = null;
          selectedNodeId = created.id;
          renderAll();
          toast(`Created folder "${created.name}".`, "success");
        } else if (mode === "rename") {
          const oldNode = store.getNode(targetId);
          const renamed = await store.renameNode(targetId, raw);
          finalized = true;
          inlineEdit = null;
          // Update Monaco model language if extension changed
          if (renamed.type === "file" && monacoModels.has(renamed.id) && typeof monaco !== "undefined") {
            monaco.editor.setModelLanguage(
              monacoModels.get(renamed.id),
              getMonacoLanguage(renamed.name),
            );
          }
          renderAll();
          if (store.uiState.activeTabId === renamed.id) {
            await syncEditorWithActiveTab();
          }
          if (oldNode && oldNode.name !== renamed.name) {
            toast(`Renamed to "${renamed.name}".`, "success");
          }
        }
      } catch (err) {
        inlineEdit.value = raw;
        inlineEdit.error = err.message;
        renderTree();
      }
    };

    input.addEventListener("input", () => {
      if (inlineEdit) inlineEdit.value = input.value;
      if (!isFolder) {
        icon.innerHTML = getFileIcon(input.value || "file.txt", false, false);
      }
    });

    input.addEventListener("keydown", (e) => {
      e.stopPropagation();
      if (e.key === "Enter") {
        e.preventDefault();
        commit();
      } else if (e.key === "Escape") {
        e.preventDefault();
        cancel();
      }
    });

    input.addEventListener("blur", () => {
      setTimeout(() => {
        if (!finalized && inlineEdit && !inlineEdit.error) {
          commit();
        }
      }, 100);
    });

    frag.appendChild(row);

    if (inlineEdit.error) {
      const errEl = document.createElement("div");
      errEl.className = "plug-inline-error";
      errEl.textContent = inlineEdit.error;
      frag.appendChild(errEl);
    }

    setTimeout(() => {
      input.focus();
      if (inlineEdit?.mode === "rename" && !isFolder) {
        const dot = input.value.lastIndexOf(".");
        input.setSelectionRange(0, dot > 0 ? dot : input.value.length);
      } else {
        input.select();
      }
    }, 0);

    return frag;
  }

  function startInlineCreate(kind, parentId) {
    setSidebarVisible(true);
    if (parentId) {
      store.setFolderExpanded(parentId, true);
    }
    searchQuery = "";
    searchInputEl.value = "";
    searchClearEl.hidden = true;
    inlineEdit = {
      mode: kind === "folder" ? "new-folder" : "new-file",
      parentId: parentId || null,
      targetId: null,
      value: "",
      error: null,
    };
    renderTree();
  }

  function startInlineRename(nodeId) {
    const node = store.getNode(nodeId);
    if (!node) return;
    setSidebarVisible(true);
    inlineEdit = {
      mode: "rename",
      parentId: node.parentId || null,
      targetId: node.id,
      value: node.name,
      error: null,
    };
    renderTree();
  }

  async function handleDropMove(draggedId, targetFolderId) {
    const dragged = store.getNode(draggedId);
    if (!dragged) return;
    if ((dragged.parentId || null) === (targetFolderId || null)) return;
    try {
      await store.moveNode(draggedId, targetFolderId);
      const destLabel = targetFolderId
        ? `"${store.getPath(targetFolderId)}"`
        : "project root";
      toast(`Moved "${dragged.name}" to ${destLabel}.`, "success");
      renderAll();
    } catch (err) {
      toast(err.message, "error", 3600);
    }
  }

  // ==================================================
  // CONTEXT MENU ITEMS
  // ==================================================

  function getFileContextMenuItems(node) {
    const runnable = window.PLUGProjectStore.isRunnableExtension(node.name);
    const isEntry = store.project?.entryPointId === node.id;
    const isDirty = store.isDirty(node.id);
    return [
      {
        label: "Open",
        icon: getFileIcon(node.name),
        action: () => openFile(node.id),
      },
      ...(runnable
        ? [
            {
              label: isEntry ? "Entry Point (Active)" : "Set as Entry Point",
              icon: ICONS.play,
              disabled: isEntry,
              action: async () => {
                await store.setEntryPoint(node.id);
                renderAll();
                toast(`Entry point set to "${store.getPath(node.id)}".`, "success");
              },
            },
            {
              label: "Run as Entry Point",
              icon: ICONS.play,
              action: async () => {
                await store.setEntryPoint(node.id);
                renderAll();
                document.getElementById("run")?.click();
              },
            },
          ]
        : []),
      ...(isDirty
        ? [
            {
              label: "Save",
              icon: ICONS.save,
              shortcut: "Ctrl+S",
              action: () => saveFileById(node.id),
            },
          ]
        : []),
      { sep: true },
      {
        label: "Rename",
        icon: ICONS.rename,
        shortcut: "F2",
        action: () => startInlineRename(node.id),
      },
      {
        label: "Move to…",
        icon: ICONS.move,
        action: () => showMoveDialog(node),
      },
      {
        label: "Duplicate",
        icon: ICONS.copy,
        action: async () => {
          try {
            const copy = await store.duplicateFile(node.id);
            renderAll();
            await openFile(copy.id);
            toast(`Created "${copy.name}".`, "success");
          } catch (err) {
            toast(err.message, "error");
          }
        },
      },
      {
        label: "Copy Path",
        icon: ICONS.copy,
        action: async () => {
          const p = store.getPath(node.id);
          try {
            await navigator.clipboard.writeText(p);
            toast(`Copied "${p}".`, "info", 1800);
          } catch {
            toast(p, "info", 2400);
          }
        },
      },
      {
        label: "Download File",
        icon: ICONS.download,
        action: () => downloadNode(node),
      },
      { sep: true },
      {
        label: "Delete",
        icon: ICONS.trash,
        shortcut: "Del",
        danger: true,
        action: () => deleteNodeWithConfirm(node),
      },
    ];
  }

  function getFolderContextMenuItems(node) {
    return [
      {
        label: "New File",
        icon: ICONS.newFile,
        action: () => startInlineCreate("file", node.id),
      },
      {
        label: "New Folder",
        icon: ICONS.newFolder,
        action: () => startInlineCreate("folder", node.id),
      },
      { sep: true },
      {
        label: store.isFolderExpanded(node.id) ? "Collapse" : "Expand",
        icon: ICONS.chevron,
        action: () => {
          store.setFolderExpanded(node.id, !store.isFolderExpanded(node.id));
          renderTree();
        },
      },
      {
        label: "Rename",
        icon: ICONS.rename,
        shortcut: "F2",
        action: () => startInlineRename(node.id),
      },
      {
        label: "Move to…",
        icon: ICONS.move,
        action: () => showMoveDialog(node),
      },
      { sep: true },
      {
        label: "Delete Folder",
        icon: ICONS.trash,
        shortcut: "Del",
        danger: true,
        action: () => deleteNodeWithConfirm(node),
      },
    ];
  }

  function getRootContextMenuItems() {
    return [
      {
        label: "New File",
        icon: ICONS.newFile,
        action: () => startInlineCreate("file", null),
      },
      {
        label: "New Folder",
        icon: ICONS.newFolder,
        action: () => startInlineCreate("folder", null),
      },
      { sep: true },
      {
        label: "Expand All",
        icon: ICONS.folderOpen,
        action: () => {
          store.setAllFoldersExpanded(true);
          renderTree();
        },
      },
      {
        label: "Collapse All",
        icon: ICONS.collapseAll,
        action: () => {
          store.setAllFoldersExpanded(false);
          renderTree();
        },
      },
      {
        label: "Refresh",
        icon: ICONS.refresh,
        action: () => refreshExplorer(),
      },
      { sep: true },
      {
        label: "Import Files / Project…",
        icon: ICONS.upload,
        action: () => importInputEl.click(),
      },
      {
        label: "Export Project (.plugproj)",
        icon: ICONS.download,
        action: () => exportCurrentProject(),
      },
    ];
  }

  function handleTreeKeydown(e) {
    if (inlineEdit) return;
    const rows = [...treeEl.querySelectorAll(".plug-tree-row[data-id]")];
    if (rows.length === 0) return;

    const currentIdx = rows.findIndex((r) => r.dataset.id === selectedNodeId);
    const currentNode = selectedNodeId ? store.getNode(selectedNodeId) : null;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      const next = rows[Math.min(rows.length - 1, currentIdx + 1)];
      selectedNodeId = next.dataset.id;
      renderTree();
      treeEl.querySelector(`.plug-tree-row[data-id="${selectedNodeId}"]`)?.scrollIntoView({ block: "nearest" });
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const prev = rows[Math.max(0, currentIdx - 1)];
      selectedNodeId = prev.dataset.id;
      renderTree();
      treeEl.querySelector(`.plug-tree-row[data-id="${selectedNodeId}"]`)?.scrollIntoView({ block: "nearest" });
    } else if (e.key === "ArrowRight" && currentNode?.type === "folder") {
      e.preventDefault();
      store.setFolderExpanded(currentNode.id, true);
      renderTree();
    } else if (e.key === "ArrowLeft" && currentNode?.type === "folder") {
      e.preventDefault();
      store.setFolderExpanded(currentNode.id, false);
      renderTree();
    } else if (e.key === "Enter" && currentNode) {
      e.preventDefault();
      if (currentNode.type === "folder") {
        store.setFolderExpanded(currentNode.id, !store.isFolderExpanded(currentNode.id));
        renderTree();
      } else {
        openFile(currentNode.id);
      }
    } else if (e.key === "F2" && currentNode) {
      e.preventDefault();
      startInlineRename(currentNode.id);
    } else if (e.key === "Delete" && currentNode) {
      e.preventDefault();
      deleteNodeWithConfirm(currentNode);
    }
  }

  // ==================================================
  // TAB BAR & EDITOR SWITCHING
  // ==================================================

  function renderTabs() {
    tabScrollEl.replaceChildren();
    for (const fileId of store.uiState.openTabIds) {
      const node = store.getNode(fileId);
      if (!node) continue;
      const isActive = store.uiState.activeTabId === fileId;
      const isDirty = store.isDirty(fileId);
      const isEntry = store.project?.entryPointId === fileId;

      const tab = document.createElement("div");
      tab.className = "plug-tab";
      if (isActive) tab.classList.add("is-active");
      if (isDirty) tab.classList.add("is-dirty");
      tab.setAttribute("role", "tab");
      tab.setAttribute("aria-selected", String(isActive));
      tab.title = store.getPath(fileId);

      const icon = document.createElement("span");
      icon.className = "plug-file-icon";
      icon.innerHTML = getFileIcon(node.name);
      tab.appendChild(icon);

      const name = document.createElement("span");
      name.className = "plug-tab-name";
      name.textContent = node.name;
      tab.appendChild(name);

      if (isEntry) {
        const entry = document.createElement("span");
        entry.className = "plug-tab-entry";
        entry.title = "Project Entry Point";
        entry.innerHTML = ICONS.play;
        tab.appendChild(entry);
      }

      const closeSlot = document.createElement("span");
      closeSlot.className = "plug-tab-close-slot";
      closeSlot.title = isDirty ? "Unsaved changes — Click to close" : "Close tab";
      if (isDirty) {
        const dot = document.createElement("span");
        dot.className = "plug-tab-dot";
        closeSlot.appendChild(dot);
      }
      const x = document.createElement("span");
      x.className = "plug-tab-close-icon";
      x.innerHTML = "&times;";
      closeSlot.appendChild(x);

      closeSlot.addEventListener("click", (e) => {
        e.stopPropagation();
        closeTabWithConfirm(fileId);
      });

      tab.appendChild(closeSlot);

      tab.addEventListener("click", () => {
        openFile(fileId);
      });
      tab.addEventListener("auxclick", (e) => {
        if (e.button === 1) {
          e.preventDefault();
          closeTabWithConfirm(fileId);
        }
      });
      tab.addEventListener("contextmenu", (e) => {
        e.preventDefault();
        showContextMenu(e.clientX, e.clientY, [
          ...getFileContextMenuItems(node),
          { sep: true },
          {
            label: "Close Tab",
            shortcut: "Alt+W",
            action: () => closeTabWithConfirm(fileId),
          },
          {
            label: "Close Other Tabs",
            action: async () => {
              for (const otherId of [...store.uiState.openTabIds]) {
                if (otherId !== fileId) {
                  await closeTabWithConfirm(otherId);
                }
              }
            },
          },
        ]);
      });

      tabScrollEl.appendChild(tab);
      if (isActive) {
        tab.scrollIntoView({ block: "nearest", inline: "nearest" });
      }
    }
  }

  function updateSaveButtons() {
    const activeId = store.uiState.activeTabId;
    const activeDirty = activeId ? store.isDirty(activeId) : false;
    const dirtyCount = store.getDirtyFileIds().length;
    saveBtnEl.disabled = !activeDirty;
    saveBtnEl.classList.toggle("is-primary", activeDirty);
    saveAllBtnEl.disabled = dirtyCount === 0;
    const span = saveAllBtnEl.querySelector("span");
    if (span) {
      span.textContent = dirtyCount > 0 ? `Save All (${dirtyCount})` : "Save All";
    }
  }

  function updateBreadcrumbAndTools() {
    const fileId = store.uiState.activeTabId;
    const node = fileId ? store.getNode(fileId) : null;

    if (!node) {
      breadcrumbEl.innerHTML = `<span>${escapeHtml(store.project?.name || "Project")}</span>`;
      editorToolsEl.replaceChildren();
      return;
    }

    const path = store.getPath(fileId);
    const parts = path.split("/");
    const last = parts.pop();
    const crumbs = [store.project?.name || "Project", ...parts]
      .map((p) => `<span>${escapeHtml(p)}</span>`)
      .join(`<span>/</span>`);
    breadcrumbEl.innerHTML = `${crumbs}<span>/</span><strong>${escapeHtml(last)}</strong>`;

    editorToolsEl.replaceChildren();
    const ext = window.PLUGProjectStore.getExtension(node.name);
    const content = store.getWorkingContent(fileId);

    // Entry point button for runnable files
    if (window.PLUGProjectStore.isRunnableExtension(node.name)) {
      const isEntry = store.project?.entryPointId === node.id;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `plug-tool-btn ${isEntry ? "is-active" : ""}`;
      btn.textContent = isEntry ? "★ Entry Point" : "Set Entry Point";
      btn.addEventListener("click", async () => {
        await store.setEntryPoint(node.id);
        renderAll();
        toast(`Entry point set to "${path}".`, "success");
      });
      editorToolsEl.appendChild(btn);
    }

    // JSON tools
    if (ext === ".json") {
      const badge = document.createElement("span");
      badge.className = "plug-tool-badge";
      badge.dataset.role = "json-badge";
      editorToolsEl.appendChild(badge);

      const fmtBtn = document.createElement("button");
      fmtBtn.type = "button";
      fmtBtn.className = "plug-tool-btn";
      fmtBtn.textContent = "Format";
      fmtBtn.addEventListener("click", () => formatActiveJson());
      editorToolsEl.appendChild(fmtBtn);

      const minBtn = document.createElement("button");
      minBtn.type = "button";
      minBtn.className = "plug-tool-btn";
      minBtn.textContent = "Minify";
      minBtn.addEventListener("click", () => minifyActiveJson());
      editorToolsEl.appendChild(minBtn);

      updateJsonValidationUI(content);
    }

    // Markdown view switcher
    if (ext === ".md") {
      for (const [mode, label] of [
        ["edit", "Edit"],
        ["split", "Split"],
        ["preview", "Preview"],
      ]) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = `plug-tool-btn ${mdViewMode === mode ? "is-active" : ""}`;
        b.textContent = label;
        b.addEventListener("click", () => {
          mdViewMode = mode;
          syncEditorWithActiveTab();
        });
        editorToolsEl.appendChild(b);
      }
    }

    // TXT word wrap toggle
    if (ext === ".txt") {
      const b = document.createElement("button");
      b.type = "button";
      b.className = `plug-tool-btn ${textWordWrap ? "is-active" : ""}`;
      b.textContent = "Word Wrap";
      b.addEventListener("click", () => {
        textWordWrap = !textWordWrap;
        syncEditorWithActiveTab();
      });
      editorToolsEl.appendChild(b);
    }
  }

  function updateJsonValidationUI(text) {
    const badge = editorToolsEl.querySelector('[data-role="json-badge"]');
    try {
      JSON.parse(text);
      if (badge) {
        badge.className = "plug-tool-badge is-valid";
        badge.textContent = "Valid JSON";
      }
      jsonErrorBarEl.hidden = true;
    } catch (err) {
      if (badge) {
        badge.className = "plug-tool-badge is-invalid";
        badge.textContent = "Invalid JSON";
      }
      jsonErrorBarEl.textContent = `JSON Syntax Error: ${err.message}`;
      jsonErrorBarEl.hidden = false;
    }
  }

  async function formatActiveJson() {
    const fileId = store.uiState.activeTabId;
    if (!fileId) return;

    const model = monacoModels.get(fileId);
    if (
      !monacoEditor ||
      !model ||
      model.isDisposed() ||
      monacoEditor.getModel() !== model
    ) {
      toast("Open the JSON file in the code editor before formatting.", "error");
      return;
    }

    try {
      const action = monacoEditor.getAction("editor.action.formatDocument");
      if (!action) {
        throw new Error("Monaco's document formatter is unavailable.");
      }
      await action.run();
    } catch (err) {
      toast(`Cannot format JSON: ${err.message}`, "error", 3600);
    }
  }

  function minifyActiveJson() {
    const fileId = store.uiState.activeTabId;
    if (!fileId) return;

    try {
      const parsed = JSON.parse(store.getWorkingContent(fileId));
      const formatted = JSON.stringify(parsed);
      store.setDraft(fileId, formatted);
      const model = monacoModels.get(fileId);
      if (HOST_MODE === "python" && model && !model.isDisposed()) {
        model.setValue(formatted);
      } else {
        textAreaEl.value = formatted;
      }
      updateJsonValidationUI(formatted);
      renderTabs();
      renderTree();
      updateSaveButtons();
    } catch (err) {
      toast(`Cannot format invalid JSON: ${err.message}`, "error", 3600);
    }
  }

  function hideAllPanes() {
    primaryEditorEl.classList.add("plug-pane-hidden");
    textEditorWrapEl.classList.add("plug-pane-hidden");
    emptyStateEl.classList.add("plug-pane-hidden");
    if (embedFrame) embedFrame.classList.add("plug-pane-hidden");
  }

  function getOrCreateMonacoModel(node) {
    if (typeof monaco === "undefined") return null;
    let model = monacoModels.get(node.id);
    const lang = getMonacoLanguage(node.name);
    if (!model || model.isDisposed()) {
      model = monaco.editor.createModel(store.getWorkingContent(node.id), lang);
      model.onDidChangeContent(() => {
        if (suppressMonacoChange) return;
        const val = model.getValue();
        store.setDraft(node.id, val);
        const ext = window.PLUGProjectStore.getExtension(node.name);
        if (store.uiState.activeTabId === node.id) {
          if (ext === ".json") updateJsonValidationUI(val);
          if (ext === ".md") mdPreviewEl.innerHTML = renderMarkdown(val);
        }
        renderTabs();
        renderTree();
        updateSaveButtons();
      });
      monacoModels.set(node.id, model);
    } else {
      if (model.getLanguageId() !== lang) {
        monaco.editor.setModelLanguage(model, lang);
      }
    }
    return model;
  }

  function disposeMonacoModel(fileId) {
    const model = monacoModels.get(fileId);
    if (model && !model.isDisposed()) {
      if (monacoEditor && monacoEditor.getModel() === model) {
        monacoEditor.setModel(null);
      }
      model.dispose();
    }
    monacoModels.delete(fileId);
    monacoViewStates.delete(fileId);
  }

  function disposeAllMonacoModels() {
    for (const id of [...monacoModels.keys()]) {
      disposeMonacoModel(id);
    }
  }

  function saveCurrentMonacoViewState() {
    if (!monacoEditor) return;
    const currentModel = monacoEditor.getModel();
    if (!currentModel) return;
    for (const [id, model] of monacoModels) {
      if (model === currentModel) {
        monacoViewStates.set(id, monacoEditor.saveViewState());
        break;
      }
    }
  }

  async function syncEditorWithActiveTab() {
    const fileId = store.uiState.activeTabId;
    const node = fileId ? store.getNode(fileId) : null;

    hideAllPanes();
    updateBreadcrumbAndTools();

    if (!node) {
      emptyStateEl.classList.remove("plug-pane-hidden");
      return;
    }

    const ext = window.PLUGProjectStore.getExtension(node.name);
    const content = store.getWorkingContent(node.id);

    // .py editor
    if (ext === ".py") {
      primaryEditorEl.classList.remove("plug-pane-hidden");
      if (monacoEditor) {
        saveCurrentMonacoViewState();
        const model = getOrCreateMonacoModel(node);
        suppressMonacoChange = true;
        try {
          if (model.getValue() !== content) model.setValue(content);
          monacoEditor.setModel(model);
          monacoEditor.updateOptions({ wordWrap: "off" });
          const vs = monacoViewStates.get(node.id);
          if (vs) monacoEditor.restoreViewState(vs);
          monacoEditor.layout();
        } finally {
          suppressMonacoChange = false;
        }
      }
      return;
    }

    // .md editor (Edit / Split / Preview)
    if (ext === ".md") {
      textEditorWrapEl.classList.remove("plug-pane-hidden");
      const inputPane = textEditorWrapEl.querySelector(".plug-text-input-pane");
      jsonErrorBarEl.hidden = true;
      textAreaEl.classList.add("is-wrapped");
      if (textAreaEl.value !== content) textAreaEl.value = content;
      mdPreviewEl.innerHTML = renderMarkdown(content);

      if (mdViewMode === "preview") {
        textEditorWrapEl.classList.remove("is-split");
        inputPane.style.display = "none";
        mdPreviewEl.hidden = false;
        mdPreviewEl.classList.add("is-solo");
      } else if (mdViewMode === "split") {
        textEditorWrapEl.classList.add("is-split");
        inputPane.style.display = "flex";
        mdPreviewEl.hidden = false;
        mdPreviewEl.classList.remove("is-solo");
      } else {
        textEditorWrapEl.classList.remove("is-split");
        inputPane.style.display = "flex";
        mdPreviewEl.hidden = true;
        mdPreviewEl.classList.remove("is-solo");
      }
      return;
    }

    // .json and .txt editors
    if (monacoEditor && ext === ".json") {
      primaryEditorEl.classList.remove("plug-pane-hidden");
      saveCurrentMonacoViewState();
      const model = getOrCreateMonacoModel(node);
      suppressMonacoChange = true;
      try {
        if (model.getValue() !== content) model.setValue(content);
        monacoEditor.setModel(model);
        monacoEditor.updateOptions({ wordWrap: "off" });
        const vs = monacoViewStates.get(node.id);
        if (vs) monacoEditor.restoreViewState(vs);
        monacoEditor.layout();
      } finally {
        suppressMonacoChange = false;
      }
      updateJsonValidationUI(content);
      return;
    }

    // Fallback/Blocks mode clean monospace editor for .json / .txt
    textEditorWrapEl.classList.remove("plug-pane-hidden", "is-split");
    textEditorWrapEl.querySelector(".plug-text-input-pane").style.display = "flex";
    mdPreviewEl.hidden = true;
    textAreaEl.classList.toggle("is-wrapped", ext === ".txt" && textWordWrap);
    if (textAreaEl.value !== content) textAreaEl.value = content;
    if (ext === ".json") {
      updateJsonValidationUI(content);
    } else {
      jsonErrorBarEl.hidden = true;
    }
  }

  function loadContentIntoNativeBlockly(fileId, content) {
    const ws = window.PLUGBlocks?.workspace;
    if (!ws || typeof Blockly === "undefined") return;
    if (blocklyLoadedFileId === fileId) {
      Blockly.svgResize(ws);
      return;
    }
    let state = window.PLUGProjectStore.DEFAULT_BLOCKS_WORKSPACE;
    if (content) {
      try {
        const parsed = JSON.parse(content);
        if (parsed?.workspace && typeof parsed.workspace === "object") {
          state = parsed.workspace;
        }
      } catch (err) {
        toast(`Could not parse .plugblocks file: ${err.message}`, "error", 3600);
      }
    }
    suppressBlocklyChange = true;
    try {
      ws.clear();
      Blockly.serialization.workspaces.load(state, ws);
      blocklyLoadedFileId = fileId;
      Blockly.svgResize(ws);
    } finally {
      setTimeout(() => {
        suppressBlocklyChange = false;
      }, 60);
    }
  }

  function attachNativeBlocklyChangeListener() {
    const ws = window.PLUGBlocks?.workspace;
    if (!ws) {
      setTimeout(attachNativeBlocklyChangeListener, 120);
      return;
    }
    ws.addChangeListener((event) => {
      if (suppressBlocklyChange || event.isUiEvent || !blocklyLoadedFileId) return;
      try {
        const state = Blockly.serialization.workspaces.save(ws);
        const serialized = window.PLUGProjectStore.serializeBlocksContent(state);
        store.setDraft(blocklyLoadedFileId, serialized);
        renderTabs();
        renderTree();
        updateSaveButtons();
      } catch (err) {
        console.warn("[PLUGExplorer] Blockly serialize error:", err);
      }
    });
  }

  async function openFile(fileId) {
    const node = store.getNode(fileId);
    if (!node || node.type !== "file") return;
    selectedNodeId = fileId;
    store.openTab(fileId);
    renderTabs();
    renderTree();
    updateSaveButtons();
    await syncEditorWithActiveTab();
  }

  async function closeTabWithConfirm(fileId) {
    const node = store.getNode(fileId);
    if (!node) return;
    if (store.isDirty(fileId)) {
      const choice = await showModal({
        title: "Unsaved changes",
        bodyHtml: `<p style="margin:0;">Save changes to <strong>${escapeHtml(node.name)}</strong> before closing?</p>`,
        buttons: [
          { label: "Cancel", value: "cancel" },
          { label: "Don't Save", value: "discard", variant: "danger" },
          { label: "Save", value: "save", variant: "primary" },
        ],
      });
      if (!choice || choice === "cancel") return;
      if (choice === "save") {
        await saveFileById(fileId);
      } else {
        store.discardDraft(fileId);
        disposeMonacoModel(fileId);
        if (blocklyLoadedFileId === fileId) blocklyLoadedFileId = null;
        if (embedLoadedFileId === fileId) embedLoadedFileId = null;
      }
    }
    store.closeTab(fileId);
    renderTabs();
    renderTree();
    updateSaveButtons();
    await syncEditorWithActiveTab();
  }

  // ==================================================
  // SAVE / SAVE ALL / DELETE / REFRESH / PROJECTS
  // ==================================================

  async function saveFileById(fileId) {
    const node = store.getNode(fileId);
    if (!node) return;
    try {
      await store.saveFile(fileId);
      renderTabs();
      renderTree();
      updateSaveButtons();
      toast(`Saved "${node.name}".`, "success", 1800);
    } catch (err) {
      toast(`Save failed: ${err.message}`, "error", 4000);
    }
  }

  async function saveActiveFile() {
    const fileId = store.uiState.activeTabId;
    if (!fileId) return;
    await saveFileById(fileId);
  }

  async function saveAllFiles() {
    const count = store.getDirtyFileIds().length;
    if (count === 0) {
      toast("All files are already saved.", "info", 1600);
      return;
    }
    try {
      await store.saveAll();
      renderTabs();
      renderTree();
      updateSaveButtons();
      toast(`Saved ${count} file${count === 1 ? "" : "s"}.`, "success", 2000);
    } catch (err) {
      toast(`Save All failed: ${err.message}`, "error", 4000);
    }
  }

  async function deleteNodeWithConfirm(node) {
    const isFolder = node.type === "folder";
    const descendants = isFolder ? store.getSubtreeIds(node.id).length - 1 : 0;
    const msg = isFolder
      ? descendants > 0
        ? `Delete folder "${node.name}" and its ${descendants} nested item${descendants === 1 ? "" : "s"}? This cannot be undone.`
        : `Delete empty folder "${node.name}"?`
      : `Delete "${node.name}"? This cannot be undone.`;

    const ok = await confirmDialog({
      title: isFolder ? "Delete Folder" : "Delete File",
      message: msg,
      confirmLabel: "Delete",
      variant: "danger",
    });
    if (!ok) return;

    try {
      const removedIds = await store.deleteNode(node.id);
      for (const id of removedIds) {
        disposeMonacoModel(id);
        if (blocklyLoadedFileId === id) blocklyLoadedFileId = null;
        if (embedLoadedFileId === id) embedLoadedFileId = null;
      }
      if (removedIds.includes(selectedNodeId)) selectedNodeId = null;
      renderAll();
      await syncEditorWithActiveTab();
      toast(`Deleted "${node.name}".`, "info", 2200);
    } catch (err) {
      toast(`Delete failed: ${err.message}`, "error", 4000);
    }
  }

  async function refreshExplorer() {
    try {
      await store.refresh();
      renderAll();
      await syncEditorWithActiveTab();
      toast("Project Explorer refreshed.", "info", 1500);
    } catch (err) {
      toast(`Refresh failed: ${err.message}`, "error", 3600);
    }
  }

  async function createNewProjectFlow() {
    if (store.hasUnsavedChanges()) {
      const save = await confirmDialog({
        title: "Unsaved changes",
        message: "Save all unsaved changes before creating a new project?",
        confirmLabel: "Save All",
        variant: "primary",
      });
      if (save) await saveAllFiles();
    }
    const name = await promptNameDialog({
      title: "New Project",
      label: "Project name",
      initialValue: "New Robot Project",
      confirmLabel: "Create Project",
    });
    if (!name) return;
    try {
      disposeAllMonacoModels();
      blocklyLoadedFileId = null;
      embedLoadedFileId = null;
      await store.createProject(name, HOST_MODE === "blocks");
      renderAll();
      await syncEditorWithActiveTab();
      toast(`Created project "${name}".`, "success");
    } catch (err) {
      toast(err.message, "error", 3600);
    }
  }

  async function renameProjectFlow() {
    const name = await promptNameDialog({
      title: "Rename Project",
      label: "New project name",
      initialValue: store.project?.name || "",
      confirmLabel: "Rename",
    });
    if (!name) return;
    try {
      await store.renameProject(name);
      renderAll();
      toast(`Renamed project to "${name}".`, "success");
    } catch (err) {
      toast(err.message, "error", 3600);
    }
  }

  async function showEntryPointPicker() {
    const runnableFiles = store
      .getAllFiles()
      .filter((f) => window.PLUGProjectStore.isRunnableExtension(f.name))
      .sort((a, b) => store.getPath(a.id).localeCompare(store.getPath(b.id)));

    if (runnableFiles.length === 0) {
      toast("Create a .py file to set an entry point.", "warn", 3200);
      return;
    }

    let chosenId = store.project.entryPointId || runnableFiles[0].id;
    const picked = await showModal({
      title: "Select Project Entry Point",
      bodyHtml: `
        <div>Choose the file executed when you press <strong>Run</strong>:</div>
        <div class="plug-move-list" role="listbox"></div>
      `,
      buttons: [
        { label: "Cancel", value: null },
        { label: "Set Entry Point", variant: "primary", onClick: (_, done) => done(chosenId) },
      ],
      onOpen(dialog) {
        const list = dialog.querySelector(".plug-move-list");
        const render = () => {
          list.replaceChildren();
          for (const file of runnableFiles) {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "plug-move-option";
            if (chosenId === file.id) btn.classList.add("is-selected");
            btn.innerHTML = `${getFileIcon(file.name)}<span>${escapeHtml(store.getPath(file.id))}</span>`;
            btn.addEventListener("click", () => {
              chosenId = file.id;
              render();
            });
            list.appendChild(btn);
          }
        };
        render();
      },
    });
    if (!picked) return;
    await store.setEntryPoint(picked);
    renderAll();
    toast(`Entry point set to "${store.getPath(picked)}".`, "success");
  }

  function downloadNode(node) {
    const content = store.getWorkingContent(node.id);
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = node.name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function downloadCurrentFile() {
    const node = store.uiState.activeTabId
      ? store.getNode(store.uiState.activeTabId)
      : null;
    if (!node) {
      toast("No active file to download.", "warn");
      return;
    }
    downloadNode(node);
  }

  function exportCurrentProject() {
    const bundle = store.exportBundle();
    const blob = new Blob([JSON.stringify(bundle, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const safeName = (store.project?.name || "project")
      .replace(/[^a-zA-Z0-9._-]+/g, "_")
      .toLowerCase();
    a.href = url;
    a.download = `${safeName}.plugproj`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast("Project exported as .plugproj bundle.", "success");
  }

  // ==================================================
  // RUN TARGET PROVIDER (Used by script.js Run button)
  // ==================================================

  async function getRunTarget() {
    if (!store.ready) return null;
    let entryNode = store.getEntryPointNode();
    if (!entryNode) {
      throw new Error(
        "No project entry point selected. Right-click a .py file and choose 'Set as Entry Point'.",
      );
    }
    const path = store.getPath(entryNode.id);
    const ext = window.PLUGProjectStore.getExtension(entryNode.name);
    const content = store.getWorkingContent(entryNode.id);

    if (ext === ".py") {
      return {
        fileId: entryNode.id,
        path,
        language: "python",
        code: content,
        files: store.getVirtualFilesMap(),
      };
    }

    throw new Error(`"${path}" is not a runnable file type.`);
  }

  // ==================================================
  // HANDLE LEARN / CHALLENGE PENDING STARTERS
  // ==================================================

  async function applyPendingLearnStarter() {
    const pendingPython = sessionStorage.getItem("plugcode.pending.python");
    if (pendingPython !== null) {
      sessionStorage.removeItem("plugcode.pending.python");
      const code = `from plug import *
import plug

plug.scriptDetails(
    scriptTitle = "PLUGCode Learn",
    scriptAuthor = "Student",
    scriptVersion = "1.0.0",
    scriptDescription = "Learning project",
    scriptOrganization = "PLUGCode",
    scriptLicense = "Private",
    scriptCategory = "Robotics",
    scriptFirmware = "1.0.0",
)

${pendingPython}
`;
      let mainNode = store.findByPath("main.py");
      if (!mainNode) {
        mainNode = await store.createFile(null, "main.py", code);
      } else {
        await store.saveFile(mainNode.id, code);
      }
      await store.setEntryPoint(mainNode.id);
      store.openTab(mainNode.id);
    }
  }

  // ==================================================
  // BOOTSTRAP
  // ==================================================

  async function init() {
    try {
      mountShell();
      await store.init();
      await applyPendingLearnStarter();

      // Apply saved sidebar width & visibility
      shellEl.style.setProperty(
        "--exp-sidebar-width",
        `${store.uiState.sidebarWidth || 256}px`,
      );
      if (compactMQ.matches || !store.uiState.sidebarVisible) {
        shellEl.classList.add("sidebar-collapsed");
      }

      // If no active tab exists, open the entry point or first file.
      if (!store.uiState.activeTabId) {
        const fallback = store.getEntryPointNode() || store.getAllFiles()[0];
        if (fallback) store.openTab(fallback.id);
      }

      renderAll();
      await syncEditorWithActiveTab();
    } catch (err) {
      console.error("[PLUGExplorer] Initialization failed:", err);
      toast("Project Explorer error: " + err.message, "error", 5000);
    }
  }

  // Public API used by script.js & blocks.js
  window.PLUGExplorer = {
    isEmbed: false,
    store,
    openFile,
    saveActiveFile,
    saveAllFiles,
    refreshExplorer,
    getRunTarget,
    getActiveFilePath() {
      return store.uiState.activeTabId
        ? store.getPath(store.uiState.activeTabId)
        : null;
    },
    isShowingFile(path) {
      const active = this.getActiveFilePath();
      return Boolean(active && path && active.toLowerCase() === path.toLowerCase());
    },
    onMonacoReady(ed) {
      monacoEditor = ed;
      if (store.ready) {
        syncEditorWithActiveTab();
      }
    },
    showDiagnosticsForPath(path, errors) {
      if (!path) return;
      if (this.isShowingFile(path) && monacoEditor && typeof monaco !== "undefined") {
        const model = monacoEditor.getModel();
        if (!model) return;
        const markers = errors.map((error) => {
          const line = Math.max(1, Math.min(error.line || 1, model.getLineCount()));
          const maxColumn = model.getLineMaxColumn(line);
          const column = Math.max(1, Math.min(error.column || 1, maxColumn));
          return {
            severity: monaco.MarkerSeverity.Error,
            message: error.message,
            source: "PLUG Validator",
            startLineNumber: line,
            startColumn: column,
            endLineNumber: line,
            endColumn: Math.min(column + 1, maxColumn),
          };
        });
        monaco.editor.setModelMarkers(model, "plug-validator", markers);
      }
    },
    clearDiagnostics() {
      if (monacoEditor && typeof monaco !== "undefined") {
        for (const model of monacoModels.values()) {
          if (!model.isDisposed()) {
            monaco.editor.setModelMarkers(model, "plug-validator", []);
          }
        }
      }
    },
    async waitUntilReady() {
      if (store.ready) return;
      await new Promise((resolve) => {
        const t = setInterval(() => {
          if (store.ready) {
            clearInterval(t);
            resolve();
          }
        }, 30);
      });
    },
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
