(function () {
  // --- CONFIGURATION ---
  const VERSION_KEY = "site_current_version";
  const VERSION_URL = "/PLUGCode/version.json"; // Change if your root path is different
  const CHECK_INTERVAL_MS = 30000; // Check every 30 seconds

  // --- 1. INJECT CSS ---
  function injectStyles() {
    if (document.getElementById("auto-updater-styles")) return;

    const style = document.createElement("style");
    style.id = "auto-updater-styles";
    style.textContent = `
      body.is-readonly {
        overflow: hidden !important;
        user-select: none !important;
      }

      body.is-readonly > *:not(#update-overlay) {
        pointer-events: none !important;
        filter: blur(2px) grayscale(40%);
        opacity: 0.6;
      }

      .update-overlay {
        position: fixed;
        inset: 0;
        z-index: 999999;
        background: rgba(15, 23, 42, 0.85);
        backdrop-filter: blur(6px);
        display: flex;
        align-items: center;
        justify-content: center;
        font-family: system-ui, -apple-system, sans-serif;
      }

      .update-card {
        background: #1e293b;
        color: #f8fafc;
        padding: 2rem;
        border-radius: 12px;
        max-width: 400px;
        width: 90%;
        text-align: center;
        box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.5);
        border: 1px solid #334155;
      }

      .update-card h2 {
        margin: 0 0 0.5rem 0;
        font-size: 1.5rem;
      }

      .update-card p {
        color: #94a3b8;
        font-size: 0.95rem;
        margin: 0 0 1.5rem 0;
      }

      .progress-wrap {
        margin-bottom: 1.5rem;
      }

      .progress-bar {
        width: 100%;
        height: 10px;
        background: #334155;
        border-radius: 999px;
        overflow: hidden;
        margin-bottom: 0.5rem;
      }

      .progress-fill {
        height: 100%;
        width: 0%;
        background: #38bdf8;
        transition: width 0.25s ease-out;
      }

      #update-percent {
        font-size: 0.9rem;
        font-weight: 600;
        color: #38bdf8;
      }

      .update-btn {
        background: #38bdf8;
        color: #0f172a;
        border: none;
        padding: 0.75rem 1.5rem;
        font-size: 1rem;
        font-weight: 600;
        border-radius: 8px;
        cursor: pointer;
        width: 100%;
      }

      .update-btn:hover {
        background: #7dd3fc;
      }

      .update-hidden {
        display: none !important;
      }
    `;
    document.head.appendChild(style);
  }

  // --- 2. INJECT SPLASH SCREEN HTML ---
  function injectOverlay() {
    if (document.getElementById("update-overlay")) return;

    const overlay = document.createElement("div");
    overlay.id = "update-overlay";
    overlay.className = "update-overlay update-hidden";
    overlay.innerHTML = `
      <div class="update-card">
        <h2 id="update-title">New Update Available</h2>
        <p id="update-message">A newer version of this site is ready. Everything is paused until you update.</p>
        
        <div id="update-progress-wrap" class="progress-wrap update-hidden">
          <div class="progress-bar">
            <div id="update-progress-fill" class="progress-fill"></div>
          </div>
          <span id="update-percent">0%</span>
        </div>

        <button id="update-btn" class="update-btn">Update Now</button>
      </div>
    `;
    document.body.appendChild(overlay);
  }

  // --- 3. CHECK VERSION ---
  async function checkForUpdate() {
    try {
      const response = await fetch(`${VERSION_URL}?t=${Date.now()}`, {
        cache: "no-store"
      });
      if (!response.ok) return;

      const data = await response.json();
      const latestVersion = data.version;
      const savedVersion = localStorage.getItem(VERSION_KEY);

      if (!savedVersion) {
        localStorage.setItem(VERSION_KEY, latestVersion);
        return;
      }

      if (savedVersion !== latestVersion) {
        lockPageForUpdate(latestVersion);
      }
    } catch (err) {
      console.warn("Could not check for updates:", err);
    }
  }

  // --- 4. LOCK PAGE & SHOW SPLASH ---
  function lockPageForUpdate(newVersion) {
    injectStyles();
    injectOverlay();

    const overlay = document.getElementById("update-overlay");
    const updateBtn = document.getElementById("update-btn");

    document.body.classList.add("is-readonly");
    overlay.classList.remove("update-hidden");

    // Disable all background inputs/buttons so users can't Tab into them
    document.querySelectorAll("input, textarea, select, button").forEach((el) => {
      if (el.id !== "update-btn") {
        el.disabled = true;
      }
    });

    updateBtn.onclick = () => runFakeUpdateSequence(newVersion);
  }

  // --- 5. FAKE 10% -> 100% PROGRESS SEQUENCE ---
  function runFakeUpdateSequence(newVersion) {
    const title = document.getElementById("update-title");
    const message = document.getElementById("update-message");
    const btn = document.getElementById("update-btn");
    const progressWrap = document.getElementById("update-progress-wrap");
    const progressFill = document.getElementById("update-progress-fill");
    const percentText = document.getElementById("update-percent");

    title.textContent = "Updating...";
    message.textContent = "Applying the latest changes. Please wait.";
    btn.classList.add("update-hidden");
    progressWrap.classList.remove("update-hidden");

    const steps = [
      { pct: 10, delay: 300 },
      { pct: 20, delay: 350 },
      { pct: 30, delay: 250 },
      { pct: 40, delay: 400 },
      { pct: 50, delay: 300 },
      { pct: 60, delay: 450 },
      { pct: 75, delay: 350 },
      { pct: 90, delay: 400 },
      { pct: 100, delay: 300 }
    ];

    let i = 0;
    function nextStep() {
      if (i < steps.length) {
        const step = steps[i];
        progressFill.style.width = `${step.pct}%`;
        percentText.textContent = `${step.pct}%`;
        i++;
        setTimeout(nextStep, step.delay);
      } else {
        localStorage.setItem(VERSION_KEY, newVersion);
        setTimeout(() => {
          window.location.reload();
        }, 400);
      }
    }

    nextStep();
  }

  // --- 6. BOOT ---
  function init() {
    checkForUpdate();
    setInterval(checkForUpdate, CHECK_INTERVAL_MS);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
