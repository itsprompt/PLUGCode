(() => {
  "use strict";

  const HUB_KEY = "plugcode.hub.projects.v1";

  const BOARD_NAMES = {
    plug: "PLUG Robot",
    microbit: "BBC micro:bit",
    arduino: "Arduino Uno",
    esp32: "ESP32",
    pico: "Raspberry Pi Pico",
  };

  const LANG_PAGES = {
    blocks: "blocks.html",
    python: "python.html",
    javascript: "javascript.html",
  };

  const projectsGrid = document.getElementById("projectsGrid");
  const createBtn = document.getElementById("createProjectBtn");
  const createDialog = document.getElementById("createProjectDialog");
  const closeCreateDialog = document.getElementById("closeCreateDialog");
  const cancelCreateBtn = document.getElementById("cancelCreateBtn");
  const createForm = document.getElementById("createProjectForm");
  const nameInput = document.getElementById("newProjectName");
  const langSelect = document.getElementById("newProjectLang");
  const boardSelect = document.getElementById("newProjectBoard");

  function loadProjects() {
    try {
      return JSON.parse(localStorage.getItem(HUB_KEY) || "[]");
    } catch {
      return [];
    }
  }

  function saveProjects(list) {
    localStorage.setItem(HUB_KEY, JSON.stringify(list));
  }

  function openProject(proj) {
    window.location.href = `editor.html?project=${encodeURIComponent(proj.id)}`;
  }

  function renderProjects() {
    const list = loadProjects();
    projectsGrid.innerHTML = "";

    if (list.length === 0) {
      const empty = document.createElement("div");
      empty.className = "projects-empty";
      empty.innerHTML = `<strong>No projects yet</strong><p>Click <b>+ Create Project</b> to start coding in Blocks, Python, or JavaScript.</p>`;
      projectsGrid.appendChild(empty);
      return;
    }

    for (const proj of list) {
      const card = document.createElement("div");
      card.className = "project-card";
      card.innerHTML = `
        <div class="project-card-top">
          <span class="lang-pill lang-${proj.language}">${proj.language}</span>
          <span class="project-card-meta">${BOARD_NAMES[proj.board] || proj.board}</span>
        </div>
        <h3>${proj.name}</h3>
        <div class="project-card-meta">Updated ${new Date(proj.updatedAt).toLocaleDateString()}</div>
      `;

      const actions = document.createElement("div");
      actions.className = "project-card-actions";

      const openBtn = document.createElement("button");
      openBtn.textContent = "Open";
      openBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        openProject(proj);
      });

      const delBtn = document.createElement("button");
      delBtn.textContent = "Delete";
      delBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const updated = loadProjects().filter((p) => p.id !== proj.id);
        saveProjects(updated);
        renderProjects();
      });

      actions.append(openBtn, delBtn);
      card.appendChild(actions);
      card.addEventListener("click", () => openProject(proj));
      projectsGrid.appendChild(card);
    }
  }

  createBtn.addEventListener("click", () => {
    nameInput.value = "";
    createDialog.showModal();
  });
  closeCreateDialog.addEventListener("click", () => createDialog.close());
  cancelCreateBtn.addEventListener("click", () => createDialog.close());

  createForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = nameInput.value.trim() || "Untitled Project";
    const language = langSelect.value;
    const board = boardSelect.value;
    const proj = {
      id: "p_" + Date.now().toString(36),
      name,
      language,
      board,
      updatedAt: new Date().toISOString(),
    };
    const list = loadProjects();
    list.unshift(proj);
    saveProjects(list);
    createDialog.close();
    openProject(proj);
  });

  renderProjects();
})();
