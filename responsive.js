// PLUGcode Responsive Controller

(() => {
  const compact = window.matchMedia(
    "(max-width: 900px), (max-width: 1366px) and (pointer: coarse)",
  );

  const connect = document.getElementById("connect");
  const popout = document.getElementById("outputWindow");

  let view = "editor";
  let desktopOutputOpen = false;
  let wasCompact = false;

  // Create bottom navigation

  const nav = document.createElement("nav");

  nav.className = "mobile-nav";
  nav.setAttribute("aria-label", "Workspace navigation");

  const items = [
    {
      id: "editor",
      label: "Editor",
      icon: `
        <path d="m8 6-6 6 6 6"/>
        <path d="m16 6 6 6-6 6"/>
        <path d="m14 4-4 16"/>
      `,
    },
    {
      id: "simu",
      label: "Simu",
      icon: `
        <rect x="3" y="6" width="18" height="15" rx="3"/>
        <path d="M12 2v4"/>
        <path d="M1 12h2"/>
        <path d="M21 12h2"/>
        <circle cx="8" cy="12" r="1"/>
        <circle cx="16" cy="12" r="1"/>
        <path d="M8 17h8"/>
      `,
    },
    {
      id: "console",
      label: "Console",
      icon: `
        <rect x="2" y="3" width="20" height="18" rx="3"/>
        <path d="m6 8 4 4-4 4"/>
        <path d="M13 16h5"/>
      `,
    },
  ];

  items.forEach((item) => {
    const button = document.createElement("button");

    button.type = "button";
    button.dataset.view = item.id;
    button.title = item.label;

    button.setAttribute("aria-label", item.label);
    button.setAttribute("aria-pressed", String(item.id === view));

    button.innerHTML = `
      <span>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          ${item.icon}
        </svg>
      </span>
    `;

    nav.appendChild(button);
  });

  document.body.appendChild(nav);

  const buttons = [...nav.querySelectorAll("button")];

  // Synchronize connection icon

  function syncConnect() {
    const label = connect.textContent.trim();

    connect.setAttribute("aria-label", label);
    connect.title = label;

    connect.dataset.connected = String(label === "Disconnect");
  }

  const connectObserver = new MutationObserver(syncConnect);

  connectObserver.observe(connect, {
    childList: true,
    characterData: true,
    subtree: true,
  });

  syncConnect();

  // Accessible toolbar labels

  for (const id of ["run", "stop"]) {
    const button = document.getElementById(id);

    if (!button) continue;

    const label = button.textContent.trim();

    button.setAttribute("aria-label", label);
    button.title = label;
  }

  // Resize Monaco and Blockly

  function resizeEditors() {
    requestAnimationFrame(() => {
      if (typeof editor !== "undefined" && editor) {
        editor.layout();
      }

      if (typeof Blockly !== "undefined") {
        const workspace = Blockly.getMainWorkspace();

        if (workspace) {
          Blockly.svgResize(workspace);
        }
      }
    });
  }

  // Apply responsive workspace

  function applyLayout() {
    if (compact.matches) {
      if (!wasCompact && popout) {
        desktopOutputOpen = !popout.hidden;
      }

      document.body.dataset.view = view;

      if (popout) {
        popout.hidden = view !== "console";
      }

      buttons.forEach((button) => {
        button.setAttribute(
          "aria-pressed",
          String(button.dataset.view === view),
        );
      });
    } else {
      delete document.body.dataset.view;

      if (wasCompact && popout) {
        popout.hidden = !desktopOutputOpen;
      }
    }

    wasCompact = compact.matches;

    resizeEditors();
  }

  // Navigation events

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      view = button.dataset.view;

      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }

      applyLayout();
    });
  });

  // Responsive events

  compact.addEventListener("change", applyLayout);

  window.addEventListener("resize", resizeEditors);
  // Automatically switch to Console on mobile and tablet

  function openMobileConsole() {
    if (!compact.matches) return;

    view = "console";
    applyLayout();
  }

  document
    .getElementById("connect")
    .addEventListener("click", openMobileConsole);

  document.getElementById("run").addEventListener("click", openMobileConsole);
  // Initialize

  applyLayout();
})();
// Mobile Blockly toolbox SVG icons

(() => {
  const icons = {
    Events: `
      <path d="m13 2-9 12h7l-1 8 10-12h-7z"/>
    `,
    Motors: `
        <rect x="4" y="5" width="14" height="14" rx="3"/>
        <path d="M18 10h4v4h-4"/>
        <path d="M8 8v8M11 8v8M14 8v8"/>
        <path d="M2 9h2M2 15h2"/>
    `,
    LEDs: `
      <path d="M9 18h6M10 22h4"/>
      <path d="M9 15a7 7 0 1 1 6 0v3H9z"/>
    `,
    Serial: `
      <rect x="3" y="4" width="18" height="16" rx="3"/>
      <path d="m7 9 3 3-3 3M13 15h4"/>
    `,
    Control: `
      <path d="m17 2 4 4-4 4"/>
      <path d="M3 11V9a3 3 0 0 1 3-3h15"/>
      <path d="m7 22-4-4 4-4"/>
      <path d="M21 13v2a3 3 0 0 1-3 3H3"/>
    `,
    Logic: `
      <path d="m12 2 10 10-10 10L2 12z"/>
      <path d="m8 12 3 3 5-6"/>
    `,
    Math: `
      <path d="M3 7h8M7 3v8"/>
      <path d="M15 7h6"/>
      <path d="m4 15 6 6m0-6-6 6"/>
      <path d="M15 16h6M15 20h6"/>
    `,
    Text: `
      <path d="M4 5h16M12 5v14M8 19h8"/>
    `,
    Variables: `
      <path d="m6 6 12 12M18 6 6 18"/>
      <circle cx="12" cy="12" r="10"/>
    `,
    Functions: `
      <path d="M17 3h-3c-2 0-3 2-3 4L8 18c0 2-1 3-3 3"/>
      <path d="M6 10h10"/>
    `,
    Metadata: `
      <path d="M14 2H5v20h14V7z"/>
      <path d="M14 2v5h5M8 12h8M8 16h8"/>
    `,
    Controller: `
    <rect x="2" y="6" width="20" height="12" rx="5"/>
    <path d="M7 9v6M4 12h6"/>
    <circle cx="16" cy="10" r="0.8"/>
    <circle cx="19" cy="13" r="0.8"/>
`,
  };
  const categoryColors = {
    Events: "#F5D78E",
    Motors: "#AEC8F5",
    LEDs: "#AFE0CB",
    Serial: "#D8B9EF",
    Control: "#F6C5A5",
    Logic: "#A9DFE5",
    Math: "#F2B9D4",
    Text: "#C9BFF2",
    Variables: "#F4C3A9",
    Functions: "#F1B3BD",
    Metadata: "#CBD5E1",
    Controller: "#93C5FD",
  };

  function applyToolboxIcons() {
    document.querySelectorAll(".blocklyTreeRow").forEach((row) => {
      const label = row.querySelector(".blocklyTreeLabel");

      if (!label) return;

      const name = label.textContent.trim();

      // Match category names regardless of capitalization.
      const key = Object.keys(icons).find(
        (key) => key.toLowerCase() === name.toLowerCase(),
      );

      const path = key
        ? icons[key]
        : `
            <rect x="3" y="3" width="7" height="7" rx="2"/>
            <rect x="14" y="3" width="7" height="7" rx="2"/>
            <rect x="3" y="14" width="7" height="7" rx="2"/>
            <rect x="14" y="14" width="7" height="7" rx="2"/>
        `;

      let icon = row.querySelector(".mobile-category-icon");

      if (!icon) {
        icon = document.createElement("span");
        icon.className = "mobile-category-icon";
        row.appendChild(icon);
      }

      if (icon.dataset.category !== name) {
        icon.dataset.category = name;

        icon.style.color = categoryColors[key] || "#94A3B8";

        icon.innerHTML = `
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                >
                    ${path}
                </svg>
            `;
      }

      row.classList.add("has-mobile-icon");
      row.setAttribute("aria-label", name);
      row.title = name;
    });
  }
  const container = document.getElementById("blocklyEditor");

  if (!container) return;

  const observer = new MutationObserver(applyToolboxIcons);

  observer.observe(container, {
    childList: true,
    subtree: true,
  });

  applyToolboxIcons();
})();
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("./sw.js")
      .then(() => {
        console.info("[PLUGcode] Service worker registered.");
      })
      .catch((error) => {
        console.error("[PLUGcode] Service worker failed:", error);
      });
  });
}
