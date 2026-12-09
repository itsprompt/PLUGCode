(() => {
  const $ = (id) => document.getElementById(id);

  let project = CreativeProject.create();
  let selectedId = project.sprites[0].id;
  let loadingWorkspace = false;

  const canvas = $("stage");

  const workspace = Blockly.inject("blocklyDiv", {
    toolbox: CreativeToolbox,
    theme: CreativeTheme,
    renderer: "zelos",
    media: "https://cdn.jsdelivr.net/npm/blockly@11.2.2/media/",

    trashcan: true,
    sounds: false,

    grid: {
      spacing: 24,
      length: 2,
      colour: "#c7d0df",
      snap: true,
    },

    zoom: {
      controls: true,
      wheel: true,
      startScale: 0.9,
      maxScale: 2,
      minScale: 0.35,
      scaleSpeed: 1.15,
    },

    move: {
      scrollbars: true,
      drag: true,
      wheel: true,
    },
  });

  const runtime = new CreativeRuntime(canvas, {
    onStatus(status) {
      $("gameWatermark").textContent = status;

      $("runProject").disabled = status === "Running";

      $("stopProject").disabled = status !== "Running";
    },

    onError(error) {
      setStatus("Runtime error: " + error.message);
    },
  });

  function setStatus(message) {
    $("statusMessage").textContent = message;
  }

  function selectedSprite() {
    return project.sprites.find((sprite) => sprite.id === selectedId);
  }

  function saveWorkspace() {
    if (loadingWorkspace) return;

    const sprite = selectedSprite();

    if (!sprite) return;

    sprite.blocks = Blockly.serialization.workspaces.save(workspace);
  }

  function loadWorkspace(sprite) {
    loadingWorkspace = true;

    Blockly.Events.disable();

    try {
      workspace.clear();

      if (sprite.blocks?.blocks) {
        Blockly.serialization.workspaces.load(sprite.blocks, workspace);
      }

      workspace.clearUndo();
    } finally {
      Blockly.Events.enable();
      loadingWorkspace = false;
    }

    Blockly.svgResize(workspace);
  }

  function renderStage() {
    if (!runtime.running) {
      CreativeSprites.render(canvas, project);
    }
  }

  function stopRuntime() {
    if (runtime.running) {
      runtime.stop();
    }

    renderStage();
  }

  function updateProperties() {
    const sprite = selectedSprite();

    if (!sprite) return;

    $("editingSprite").textContent = sprite.name;

    $("spriteName").value = sprite.name;
    $("spriteX").value = sprite.x;
    $("spriteY").value = sprite.y;
    $("spriteDirection").value = sprite.direction;
    $("spriteSize").value = sprite.size;
    $("spriteColor").value = sprite.color;
    $("spriteShape").value = sprite.shape;
    $("spriteVisible").checked = sprite.visible;

    $("deleteSprite").disabled = project.sprites.length <= 1;
  }

  function renderSpriteList() {
    const list = $("spriteList");

    list.replaceChildren();

    for (const sprite of project.sprites) {
      const button = document.createElement("button");

      button.type = "button";
      button.className = "sprite-card";

      if (sprite.id === selectedId) {
        button.classList.add("selected");
      }

      const preview = document.createElement("canvas");

      preview.width = 64;
      preview.height = 64;

      CreativeSprites.thumbnail(preview, sprite);

      const name = document.createElement("span");

      name.textContent = sprite.name;

      button.append(preview, name);

      button.addEventListener("click", () => {
        selectSprite(sprite.id);
      });

      list.appendChild(button);
    }
  }

  function selectSprite(id) {
    if (id === selectedId) return;

    saveWorkspace();
    stopRuntime();

    selectedId = id;

    loadWorkspace(selectedSprite());
    updateProperties();
    renderSpriteList();
    renderStage();
  }

  function refreshProject() {
    $("projectName").value = project.name;
    $("backgroundColor").value = project.background;

    loadWorkspace(selectedSprite());
    updateProperties();
    renderSpriteList();

    runtime.load(project);
    renderStage();

    setStatus("Ready");
  }

  function updateSpriteProperty(id, property, transform) {
    $(id).addEventListener("change", (event) => {
      stopRuntime();

      const sprite = selectedSprite();

      if (!sprite) return;

      sprite[property] = transform(event.target, sprite[property]);

      updateProperties();
      renderSpriteList();
      renderStage();

      setStatus("Project modified");
    });
  }

  function numberValue(input, previous, min, max) {
    const value = Number(input.value);

    return Number.isFinite(value)
      ? Math.max(min, Math.min(max, value))
      : previous;
  }

  updateSpriteProperty(
    "spriteName",
    "name",
    (input, previous) => input.value.trim().slice(0, 60) || previous,
  );

  updateSpriteProperty("spriteX", "x", (input, previous) =>
    numberValue(input, previous, -100000, 100000),
  );

  updateSpriteProperty("spriteY", "y", (input, previous) =>
    numberValue(input, previous, -100000, 100000),
  );

  updateSpriteProperty(
    "spriteDirection",
    "direction",
    (input, previous) => numberValue(input, previous, -360000, 360000) % 360,
  );

  updateSpriteProperty("spriteSize", "size", (input, previous) =>
    numberValue(input, previous, 1, 500),
  );

  updateSpriteProperty("spriteColor", "color", (input) => input.value);

  updateSpriteProperty("spriteShape", "shape", (input) => input.value);

  updateSpriteProperty("spriteVisible", "visible", (input) => input.checked);

  $("backgroundColor").addEventListener("input", (event) => {
    stopRuntime();

    project.background = event.target.value;

    renderStage();
    setStatus("Background changed");
  });

  $("projectName").addEventListener("input", (event) => {
    project.name = event.target.value.slice(0, 80) || "Untitled Project";
  });

  $("addSprite").addEventListener("click", () => {
    if (project.sprites.length >= 100) {
      setStatus("Maximum sprite limit reached");
      return;
    }

    saveWorkspace();
    stopRuntime();

    let number = project.sprites.length + 1;

    while (
      project.sprites.some((sprite) => sprite.name === `Sprite ${number}`)
    ) {
      number++;
    }

    const sprite = CreativeSprites.createSprite(`Sprite ${number}`);

    project.sprites.push(sprite);

    selectedId = sprite.id;

    loadWorkspace(sprite);
    updateProperties();
    renderSpriteList();
    renderStage();

    setStatus("Sprite added");
  });

  $("deleteSprite").addEventListener("click", () => {
    if (project.sprites.length <= 1) return;

    if (!confirm("Delete the selected sprite?")) {
      return;
    }

    stopRuntime();

    project.sprites = project.sprites.filter(
      (sprite) => sprite.id !== selectedId,
    );

    selectedId = project.sprites[0].id;

    loadWorkspace(selectedSprite());
    updateProperties();
    renderSpriteList();
    renderStage();

    setStatus("Sprite deleted");
  });

  $("newProject").addEventListener("click", () => {
    if (!confirm("Create a new project? Unsaved changes will be lost.")) {
      return;
    }

    runtime.stop();

    project = CreativeProject.create();
    selectedId = project.sprites[0].id;

    refreshProject();
  });

  $("openProject").addEventListener("click", () => {
    $("projectFile").click();
  });

  $("projectFile").addEventListener("change", async (event) => {
    const file = event.target.files[0];

    if (!file) return;

    try {
      const loaded = await CreativeProject.load(file);

      if (!confirm("Open this project? Unsaved changes will be lost.")) {
        return;
      }

      runtime.stop();

      project = loaded;
      selectedId = project.sprites[0].id;

      refreshProject();

      setStatus("Project opened: " + file.name);
    } catch (error) {
      alert(error.message);
      setStatus("Unable to open project");
    } finally {
      event.target.value = "";
    }
  });

  function saveProject() {
    try {
      saveWorkspace();

      CreativeProject.save(project);

      setStatus("Project exported");
    } catch (error) {
      alert(error.message);
      setStatus("Unable to save project");
    }
  }

  $("saveProject").addEventListener("click", saveProject);

  $("runProject").addEventListener("click", () => {
    try {
      saveWorkspace();

      const validated = CreativeProject.validate(project);

      runtime.start(validated);

      setStatus("Project running");
    } catch (error) {
      setStatus(error.message);
    }
  });

  $("stopProject").addEventListener("click", () => {
    runtime.stop();

    // Preserve the final stage appearance until editing
    // resumes or the project is run again.

    setStatus("Project stopped");
  });

  $("fullscreenStage").addEventListener("click", async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await $("stageContainer").requestFullscreen();
      }
    } catch {
      setStatus("Fullscreen is unavailable");
    }
  });

  workspace.addChangeListener((event) => {
    if (loadingWorkspace || event.isUiEvent) {
      return;
    }

    saveWorkspace();

    setStatus("Project modified");
  });

  document.addEventListener("keydown", (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
      event.preventDefault();
      saveProject();
    }
  });

  const observer = new ResizeObserver(() => {
    Blockly.svgResize(workspace);
  });

  observer.observe($("blocklyDiv"));

  refreshProject();
})();
