(() => {
  const dialog = document.createElement("dialog");

  dialog.id = "controllerDialog";
  dialog.setAttribute("aria-label", "PLUG Controller");

  const directions = {
    UP: "M5 15l7-7 7 7",
    DOWN: "M5 9l7 7 7-7",
    LEFT: "M15 5l-7 7 7 7",
    RIGHT: "M9 5l7 7-7 7",
  };

  dialog.innerHTML = `
  <div class="controller-brand">PLUGCode</div>
  <div class="controller-subtitle">CONTROLLER</div>

  <div class="controller-dpad">
    ${Object.entries(directions)
      .map(
        ([direction, path]) => `
        <button
          type="button"
          class="controller-button ${direction.toLowerCase()}"
          data-button="${direction}"
          aria-label="${direction}"
          aria-pressed="false"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="${path}"/>
          </svg>
        </button>
      `,
      )
      .join("")}

    <div class="controller-dpad-center"></div>
  </div>

  <div class="controller-letterpad">
    ${["A", "B", "C", "D", "E", "F"]
      .map(
        (letter) => `
        <button
          type="button"
          class="controller-button"
          data-button="${letter}"
          aria-label="Button ${letter}"
          aria-pressed="false"
        >
          ${letter}
        </button>
      `,
      )
      .join("")}
  </div>

  <button
    type="button"
    id="closeController"
    aria-label="Close controller"
    title="Close controller"
  >&times;</button>
`;

  document.body.appendChild(dialog);

  const buttons = [...dialog.querySelectorAll("[data-button]")];

  const inputs = new Map();

  const keyMap = {
    ArrowUp: "UP",
    ArrowDown: "DOWN",
    ArrowLeft: "LEFT",
    ArrowRight: "RIGHT",

    a: "A",
    b: "B",
    c: "C",
    d: "D",
    e: "E",
    f: "F",
  };

  function isPressed(name) {
    return Boolean(inputs.get(name)?.size);
  }

  function setButton(name, pressed, source) {
    const previous = isPressed(name);

    if (!inputs.has(name)) {
      inputs.set(name, new Set());
    }

    const sources = inputs.get(name);

    if (pressed) {
      sources.add(source);
    } else {
      sources.delete(source);
    }

    const current = isPressed(name);

    if (previous === current) return;

    const button = buttons.find((item) => item.dataset.button === name);

    button?.classList.toggle("pressed", current);

    button?.setAttribute("aria-pressed", String(current));

    if (current) {
      window.PLUGAudio?.click?.();
    }

    window.dispatchEvent(
      new CustomEvent("plug:controller", {
        detail: {
          button: name,
          pressed: current,
        },
      }),
    );
  }

  function reset() {
    for (const [name, sources] of inputs) {
      for (const source of [...sources]) {
        setButton(name, false, source);
      }
    }
  }

  buttons.forEach((button) => {
    const name = button.dataset.button;

    button.setAttribute("aria-pressed", "false");

    button.addEventListener("pointerdown", (event) => {
      event.preventDefault();

      button.setPointerCapture(event.pointerId);

      setButton(name, true, `pointer:${event.pointerId}`);
    });

    function release(event) {
      setButton(name, false, `pointer:${event.pointerId}`);
    }

    button.addEventListener("pointerup", release);
    button.addEventListener("pointercancel", release);
    button.addEventListener("lostpointercapture", release);
  });

  window.addEventListener("keydown", (event) => {
    if (!dialog.open) return;

    const name = keyMap[event.key] || keyMap[event.key.toLowerCase()];

    if (!name) return;

    event.preventDefault();

    setButton(name, true, `key:${name}`);
  });

  window.addEventListener("keyup", (event) => {
    const name = keyMap[event.key] || keyMap[event.key.toLowerCase()];

    if (!name) return;

    if (dialog.open) {
      event.preventDefault();
    }

    setButton(name, false, `key:${name}`);
  });

  document.getElementById("openController").addEventListener("click", () => {
    if (!dialog.open) {
      dialog.show();
    }
  });

  document.getElementById("closeController").addEventListener("click", () => {
    dialog.close();
  });

  dialog.addEventListener("close", reset);

  window.addEventListener("blur", reset);

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) reset();
  });

  window.PLUGController = {
    isPressed,
    reset,

    getState() {
      return Object.fromEntries(
        buttons.map((button) => [
          button.dataset.button,
          isPressed(button.dataset.button),
        ]),
      );
    },
  };
})();
