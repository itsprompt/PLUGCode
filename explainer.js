// ==================================================
// PLUGCODE EXPLAINER
// ==================================================

(() => {
  "use strict";

  const dialog = document.getElementById("explainerDialog");
  const errorType = document.getElementById("explainerType");
  const errorMessage = document.getElementById("explainerMessage");
  const explanation = document.getElementById("explainerExplanation");
  const location = document.getElementById("explainerLocation");

  const closeButton = document.getElementById("closeExplainer");
  const dismissButton = document.getElementById("dismissExplainer");

  let datasetPromise = null;
  let requestId = 0;

  // ==================================================
  // DATASET
  // ==================================================

  function loadDataset() {
    if (!datasetPromise) {
      datasetPromise = fetch("./explainer.json")
        .then((response) => {
          if (!response.ok) {
            throw new Error(
              `Explainer dataset returned HTTP ${response.status}.`,
            );
          }

          return response.json();
        })
        .catch((error) => {
          datasetPromise = null;
          throw error;
        });
    }

    return datasetPromise;
  }

  // ==================================================
  // ERROR MATCHING
  // ==================================================

  function findExplanation(dataset, type, message) {
    const normalized = String(message).toLowerCase();

    // Specific PLUG and Python messages take priority.
    const match = dataset.messages.find((entry) =>
      normalized.includes(entry.contains.toLowerCase()),
    );

    if (match) {
      return match.explanation;
    }

    // Fall back to the Python exception type.
    if (Object.hasOwn(dataset.python, type)) {
      return dataset.python[type];
    }

    return dataset.fallback;
  }

  // ==================================================
  // SHOW EXPLAINER
  // ==================================================

  async function show(error = {}) {
    const currentRequest = ++requestId;

    const type = String(error.type || "Error");
    const message = String(error.message || "An unknown error occurred.");

    errorType.textContent = type;
    errorMessage.textContent = message;

    location.hidden = !error.line;

    if (error.line) {
      location.textContent = error.lineLabel || `main.py — Line ${error.line}`;
    }

    explanation.textContent = "Loading explanation...";

    if (!dialog.open) {
      dialog.showModal();
    }

    try {
      const dataset = await loadDataset();

      if (currentRequest !== requestId || !dialog.open) {
        return;
      }

      explanation.textContent = findExplanation(dataset, type, message);
    } catch (error) {
      if (currentRequest !== requestId || !dialog.open) {
        return;
      }

      explanation.textContent =
        "The Explainer dataset could not be loaded. " +
        "Please read the original error message.";

      console.warn("[Explainer]", error);
    }
  }

  // ==================================================
  // CLOSE EXPLAINER
  // ==================================================

  function close() {
    requestId++;

    if (dialog.open) {
      dialog.close();
    }
  }

  closeButton.addEventListener("click", close);
  dismissButton.addEventListener("click", close);

  dialog.addEventListener("close", () => {
    requestId++;
  });

  // ==================================================
  // PUBLIC API
  // ==================================================

  window.PLUGExplainer = Object.freeze({
    show,
    close,
  });

  // Preload the dataset.
  loadDataset().catch((error) => {
    console.warn("[Explainer]", error);
  });
})();
