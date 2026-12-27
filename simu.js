const robot = document.getElementById("robot");

const robotLEDOn = document.getElementById("robotLEDOn");
const robotLEDOff = document.getElementById("robotLEDOff");

const leftMotorTreads = document.getElementById("leftMotorTreads");
const rightMotorTreads = document.getElementById("rightMotorTreads");

const status = document.getElementById("simuStatus");
const coordinates = document.getElementById("coordinates");
const resetButton = document.getElementById("reset");

// Simulation configuration

const WORLD_WIDTH = 600;
const WORLD_HEIGHT = 450;

const ROBOT_RADIUS = 94;
const MAX_SPEED = 400;
const WHEEL_BASE = 152;

const LEFT_MOTOR_PORT = 1;
const RIGHT_MOTOR_PORT = 2;
const LED_PORT = 2;

// Robot state

const state = {
  x: WORLD_WIDTH / 2,
  y: WORLD_HEIGHT / 2,
  angle: 0,

  motors: {
    [LEFT_MOTOR_PORT]: 0,
    [RIGHT_MOTOR_PORT]: 0,
  },

  leds: {},

  leftTreadOffset: 0,
  rightTreadOffset: 0,
};

// Robot rendering

function render() {
  robot.setAttribute(
    "transform",
    `translate(${state.x} ${state.y}) rotate(${state.angle})`,
  );

  leftMotorTreads.setAttribute(
    "transform",
    `translate(0 ${state.leftTreadOffset})`,
  );

  rightMotorTreads.setAttribute(
    "transform",
    `translate(0 ${state.rightTreadOffset})`,
  );

  coordinates.textContent =
    `X: ${Math.round(state.x)} | ` +
    `Y: ${Math.round(state.y)} | ` +
    `Angle: ${Math.round(state.angle)}°`;
}

// LED rendering

function renderLEDs() {
  const enabled = state.leds[LED_PORT] === true;

  robotLEDOn.setAttribute("visibility", enabled ? "visible" : "hidden");

  robotLEDOff.setAttribute("visibility", enabled ? "hidden" : "visible");
}

// Motor physics

let lastTime = performance.now();

function update(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.05);

  lastTime = now;

  const left = (state.motors[LEFT_MOTOR_PORT] / 100) * MAX_SPEED;

  const right = (state.motors[RIGHT_MOTOR_PORT] / 100) * MAX_SPEED;

  const velocity = (left + right) / 2;
  const angularVelocity = (right - left) / WHEEL_BASE;

  state.angle += angularVelocity * dt * (180 / Math.PI);

  state.angle = ((state.angle % 360) + 360) % 360;

  const radians = state.angle * (Math.PI / 180);

  state.x -= Math.sin(radians) * velocity * dt;
  state.y += Math.cos(radians) * velocity * dt;

  // World boundaries

  state.x = Math.max(
    ROBOT_RADIUS,
    Math.min(WORLD_WIDTH - ROBOT_RADIUS, state.x),
  );

  state.y = Math.max(
    ROBOT_RADIUS,
    Math.min(WORLD_HEIGHT - ROBOT_RADIUS, state.y),
  );

  // Animate wheel treads

  state.leftTreadOffset =
    (((state.leftTreadOffset - left * dt) % 12) + 12) % 12;

  state.rightTreadOffset =
    (((state.rightTreadOffset - right * dt) % 12) + 12) % 12;

  render();

  requestAnimationFrame(update);
}

// Motor control

function setMotor(port, speed) {
  if (![LEFT_MOTOR_PORT, RIGHT_MOTOR_PORT].includes(port)) {
    return;
  }

  if (!Number.isFinite(speed)) {
    return;
  }

  if (speed < -100 || speed > 100) {
    return;
  }

  state.motors[port] = speed;

  const moving = Object.values(state.motors).some((speed) => speed !== 0);

  status.textContent = moving ? "Running" : "Stopped";
}

// LED control

function setLED(port, enabled) {
  state.leds[port] = enabled === true;

  renderLEDs();
}

// Stop motors

function stopMotors() {
  state.motors[LEFT_MOTOR_PORT] = 0;
  state.motors[RIGHT_MOTOR_PORT] = 0;

  status.textContent = "Stopped";
}

// Reset simulation

function resetRobot() {
  stopMotors();

  state.x = WORLD_WIDTH / 2;
  state.y = WORLD_HEIGHT / 2;
  state.angle = 0;

  state.leds = {};

  state.leftTreadOffset = 0;
  state.rightTreadOffset = 0;

  render();
  renderLEDs();

  status.textContent = "Ready";
}

// Communication with PLUGcode

window.addEventListener("message", (event) => {
  if (event.origin !== window.location.origin) return;
  if (event.source !== window.parent) return;

  const data = event.data;

  if (data?.type !== "plug-simu") return;

  switch (data.event) {
    case "motor":
      setMotor(data.port, data.speed);
      break;

    case "led":
      setLED(data.port, data.enabled);
      break;

    case "stop":
      stopMotors();
      break;

    case "reset":
      resetRobot();
      resetBoardSim();
      break;

    case "setBoard":
      setActiveBoard(data.board || "plug");
      break;

    case "pin":
      boardState.pins[String(data.pin)] = data.value;
      renderBoardSim();
      break;

    case "pwm":
      boardState.pwm[String(data.pin)] = data.value;
      renderBoardSim();
      break;

    case "microbitText":
      boardState.microbitText = String(data.text ?? "");
      boardState.microbitIcon = "";
      renderBoardSim();
      break;

    case "microbitIcon":
      boardState.microbitIcon = String(data.icon ?? "HEART");
      boardState.microbitText = "";
      renderBoardSim();
      break;

    case "picoLed":
      boardState.picoLed = Boolean(data.enabled);
      renderBoardSim();
      break;
  }
});

// ==================================================
// MULTI-BOARD SIMULATOR SUPPORT
// ==================================================

const boardSimGroup = document.getElementById("boardSimGroup");
const simuTitle = document.getElementById("simuTitle");

const boardState = {
  board: "plug",
  pins: {},
  pwm: {},
  microbitText: "",
  microbitIcon: "",
  picoLed: false,
};

const MICROBIT_ICONS = {
  HEART: [
    [0, 1, 0, 1, 0],
    [1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1],
    [0, 1, 1, 1, 0],
    [0, 0, 1, 0, 0],
  ],
  HAPPY: [
    [0, 0, 0, 0, 0],
    [0, 1, 0, 1, 0],
    [0, 0, 0, 0, 0],
    [1, 0, 0, 0, 1],
    [0, 1, 1, 1, 0],
  ],
  YES: [
    [0, 0, 0, 0, 0],
    [0, 0, 0, 0, 1],
    [0, 0, 0, 1, 0],
    [1, 0, 1, 0, 0],
    [0, 1, 0, 0, 0],
  ],
  NO: [
    [1, 0, 0, 0, 1],
    [0, 1, 0, 1, 0],
    [0, 0, 1, 0, 0],
    [0, 1, 0, 1, 0],
    [1, 0, 0, 0, 1],
  ],
};

function resetBoardSim() {
  boardState.pins = {};
  boardState.pwm = {};
  boardState.microbitText = "";
  boardState.microbitIcon = "";
  boardState.picoLed = false;
  renderBoardSim();
}

function setActiveBoard(board) {
  boardState.board = board || "plug";
  const isPlug = boardState.board === "plug";
  robot.setAttribute("visibility", isPlug ? "visible" : "hidden");
  boardSimGroup.setAttribute("visibility", isPlug ? "hidden" : "visible");

  const titles = {
    plug: "PLUGCode Simulator — PLUG Robot",
    microbit: "PLUGCode Simulator — BBC micro:bit",
    arduino: "PLUGCode Simulator — Arduino Uno",
    esp32: "PLUGCode Simulator — ESP32",
    pico: "PLUGCode Simulator — Raspberry Pi Pico",
  };
  if (simuTitle) simuTitle.textContent = titles[boardState.board] || "PLUGCode Simulator";
  if (!isPlug) {
    coordinates.textContent = `Board: ${boardState.board.toUpperCase()}`;
    renderBoardSim();
  } else {
    render();
  }
}

function renderBoardSim() {
  if (!boardSimGroup || boardState.board === "plug") return;
  const b = boardState.board;
  let svg = "";

  if (b === "microbit") {
    const matrix = MICROBIT_ICONS[boardState.microbitIcon] || [
      [0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0],
    ];
    let leds = "";
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        const on = matrix[r][c] === 1;
        leds += `<rect x="${245 + c * 24}" y="${135 + r * 24}" width="16" height="16" rx="3" fill="${on ? "#ef4444" : "#334155"}" />`;
      }
    }
    svg = `
      <rect x="170" y="95" width="260" height="220" rx="18" fill="#1e293b" stroke="#475569" stroke-width="3" />
      <circle cx="205" cy="205" r="16" fill="#0f172a" stroke="#94a3b8" stroke-width="2" />
      <text x="205" y="210" text-anchor="middle" fill="#e2e8f0" font-size="13" font-weight="bold">A</text>
      <circle cx="395" cy="205" r="16" fill="#0f172a" stroke="#94a3b8" stroke-width="2" />
      <text x="395" y="210" text-anchor="middle" fill="#e2e8f0" font-size="13" font-weight="bold">B</text>
      ${leds}
      <text x="300" y="290" text-anchor="middle" fill="#f8fafc" font-size="14" font-family="monospace">${boardState.microbitText ? `Display: "${boardState.microbitText}"` : "5x5 LED Matrix"}</text>
      <text x="210" y="345" fill="#475569" font-size="12" font-family="monospace">P0: ${boardState.pins.P0 ?? 0} | P1: ${boardState.pins.P1 ?? 0} | P2: ${boardState.pins.P2 ?? 0}</text>
    `;
  } else if (b === "arduino") {
    const pin13 = boardState.pins["13"] === "HIGH" || boardState.pins["13"] === 1;
    const pinEntries = Object.entries(boardState.pins).map(([k, v]) => `D${k}:${v}`).join("  ");
    const pwmEntries = Object.entries(boardState.pwm).map(([k, v]) => `PWM${k}:${v}`).join("  ");
    svg = `
      <rect x="140" y="100" width="320" height="210" rx="12" fill="#0284c7" stroke="#0369a1" stroke-width="3" />
      <rect x="155" y="130" width="42" height="54" rx="4" fill="#94a3b8" />
      <rect x="240" y="185" width="130" height="44" rx="4" fill="#1e293b" />
      <text x="305" y="212" text-anchor="middle" fill="#cbd5e1" font-size="12" font-family="monospace">ATmega328P</text>
      <circle cx="420" cy="145" r="10" fill="${pin13 ? "#facc15" : "#475569"}" stroke="#0f172a" stroke-width="2" />
      <text x="420" y="170" text-anchor="middle" fill="#f8fafc" font-size="11" font-family="monospace">L (13)</text>
      <text x="300" y="285" text-anchor="middle" fill="#f8fafc" font-size="12" font-family="monospace">${pinEntries || "Digital pins ready"}</text>
      <text x="300" y="345" text-anchor="middle" fill="#475569" font-size="12" font-family="monospace">${pwmEntries || "PWM pins ready"}</text>
    `;
  } else if (b === "esp32") {
    const pinEntries = Object.entries(boardState.pins).map(([k, v]) => `GPIO${k}:${v}`).join("  ");
    const pwmEntries = Object.entries(boardState.pwm).map(([k, v]) => `PWM${k}:${v}`).join("  ");
    svg = `
      <rect x="180" y="90" width="240" height="230" rx="12" fill="#1e293b" stroke="#475569" stroke-width="3" />
      <rect x="225" y="110" width="150" height="80" rx="6" fill="#94a3b8" />
      <text x="300" y="155" text-anchor="middle" fill="#0f172a" font-size="14" font-weight="bold" font-family="monospace">ESP32-WROOM</text>
      <text x="300" y="235" text-anchor="middle" fill="#a78bfa" font-size="12" font-family="monospace">${pinEntries || "GPIO Ready"}</text>
      <text x="300" y="265" text-anchor="middle" fill="#38bdf8" font-size="12" font-family="monospace">${pwmEntries || "PWM Ready"}</text>
    `;
  } else if (b === "pico") {
    const pinEntries = Object.entries(boardState.pins).map(([k, v]) => `GP${k}:${v}`).join("  ");
    svg = `
      <rect x="190" y="90" width="220" height="230" rx="10" fill="#15803d" stroke="#166534" stroke-width="3" />
      <rect x="260" y="170" width="80" height="60" rx="4" fill="#1e293b" />
      <text x="300" y="205" text-anchor="middle" fill="#f8fafc" font-size="12" font-family="monospace">RP2040</text>
      <circle cx="235" cy="130" r="9" fill="${boardState.picoLed ? "#4ade80" : "#334155"}" stroke="#0f172a" stroke-width="2" />
      <text x="268" y="134" fill="#f8fafc" font-size="11" font-family="monospace">LED (GP25)</text>
      <text x="300" y="275" text-anchor="middle" fill="#f8fafc" font-size="12" font-family="monospace">${pinEntries || "GPIO Ready"}</text>
    `;
  }

  boardSimGroup.innerHTML = `<g transform="translate(300 225) scale(1.65) translate(-300 -225)">${svg}</g>`;
}

// Reset button

resetButton.addEventListener("click", () => {
  window.parent.postMessage(
    {
      type: "plug-simu-reset-request",
    },
    window.location.origin,
  );

  resetRobot();
});

// Initialize simulation

resetRobot();

requestAnimationFrame(update);
