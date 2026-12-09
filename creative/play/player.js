(() => {
  const $ = (id) => document.getElementById(id);

  let project = null;

  const canvas = $("stage");
  const dropZone = $("dropZone");

  const runtime = new CreativeRuntime(canvas, {
    onStatus(status) {
      $("gameWatermark").textContent = "Created with PLUGCode Creative";

      $("runProject").disabled = status === "Running";

      $("stopProject").disabled = status !== "Running";
    },

    onError(error) {
      $("playerError").textContent = "Project error: " + error.message;
    },
  });

  async function openProject(file) {
    $("loadError").textContent = "";
    $("playerError").textContent = "";

    try {
      const loaded = await CreativeProject.load(file);

      runtime.stop();

      project = loaded;

      $("projectName").textContent = project.name;

      document.title = project.name + " - PLUGCode Creative Player";

      $("welcome").hidden = true;
      $("player").hidden = false;

      runtime.load(project);
    } catch (error) {
      $("loadError").textContent = error.message;
    }
  }

  $("chooseFile").addEventListener("click", () => {
    $("projectFile").click();
  });

  $("projectFile").addEventListener("change", async (event) => {
    const file = event.target.files[0];

    if (file) {
      await openProject(file);
    }

    event.target.value = "";
  });

  dropZone.addEventListener("dragenter", (event) => {
    event.preventDefault();
    dropZone.classList.add("dragging");
  });

  dropZone.addEventListener("dragover", (event) => {
    event.preventDefault();
    dropZone.classList.add("dragging");

    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = "copy";
    }
  });

  dropZone.addEventListener("dragleave", (event) => {
    if (!dropZone.contains(event.relatedTarget)) {
      dropZone.classList.remove("dragging");
    }
  });

  dropZone.addEventListener("drop", async (event) => {
    event.preventDefault();

    dropZone.classList.remove("dragging");

    const file = event.dataTransfer?.files[0];

    if (file) {
      await openProject(file);
    }
  });

  function startProject() {
    if (!project) return;

    $("playerError").textContent = "";

    try {
      runtime.start(project);
    } catch (error) {
      $("playerError").textContent = error.message;
    }
  }

  $("runProject").addEventListener("click", startProject);

  $("restartProject").addEventListener("click", startProject);

  $("stopProject").addEventListener("click", () => {
    runtime.stop();
  });

  $("closeProject").addEventListener("click", async () => {
    runtime.stop();

    if (document.fullscreenElement) {
      try {
        await document.exitFullscreen();
      } catch {
        // Continue closing the project.
      }
    }

    project = null;

    $("player").hidden = true;
    $("welcome").hidden = false;

    $("loadError").textContent = "";
    $("playerError").textContent = "";

    document.title = "PLUGCode Creative Player";
  });

  $("fullscreen").addEventListener("click", async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await $("stageContainer").requestFullscreen();
      }
    } catch {
      $("playerError").textContent =
        "Fullscreen is unavailable in this browser.";
    }
  });

  $("stopProject").disabled = true;
})();
