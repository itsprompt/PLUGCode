let editor;
let worker = null;
let executionId = 0;
let connecting = false;
let executionStarted = 0;
const isBlocksMode = Boolean(document.getElementById("blocklyEditor"));

const output = document.getElementById("output");
const status = document.getElementById("status");
const connectButton = document.getElementById("connect");
const runButton = document.getElementById("run");
const debugStepButton = document.getElementById("debugStep");
const stopButton = document.getElementById("stop");
const varWatcher = document.getElementById("varWatcher");
const varWatcherList = document.getElementById("varWatcherList");

let debugMode = false;
let debugPaused = false;
let startingDebug = false;
let debugDecorations = [];

function highlightDebugLine(line) {
  if (!editor || typeof monaco === "undefined") return;
  if (!line) {
    debugDecorations = editor.deltaDecorations(debugDecorations, []);
    return;
  }
  debugDecorations = editor.deltaDecorations(debugDecorations, [
    {
      range: new monaco.Range(line, 1, line, 1),
      options: {
        isWholeLine: true,
        className: "debug-active-line",
      },
    },
  ]);
  editor.revealLineInCenterIfOutsideViewport(line);
}

function renderVarWatcher(vars) {
  if (!varWatcher || !varWatcherList) return;
  varWatcher.hidden = false;
  const entries = Object.entries(vars || {});
  if (entries.length === 0) {
    varWatcherList.innerHTML = `<div class="var-watcher-empty">No local variables</div>`;
    return;
  }
  varWatcherList.innerHTML = entries
    .map(
      () =>
        `<div class="var-watcher-row"><span class="var-watcher-name"></span><span class="var-watcher-val"></span></div>`,
    )
    .join("");
  const rows = varWatcherList.querySelectorAll(".var-watcher-row");
  entries.forEach(([k, v], i) => {
    rows[i].querySelector(".var-watcher-name").textContent = k;
    rows[i].querySelector(".var-watcher-val").textContent = v;
  });
}

function resetDebugUI() {
  debugMode = false;
  debugPaused = false;
  startingDebug = false;
  highlightDebugLine(null);
  if (varWatcher) varWatcher.hidden = true;
  if (varWatcherList) varWatcherList.innerHTML = "";
}
function playAudio(method, ...args) {
  try {
    const result = window.PLUGAudio?.[method]?.(...args);

    if (result && typeof result.catch === "function") {
      result.catch((error) => {
        console.warn("PLUGAudio:", error);
      });
    }
  } catch (error) {
    console.warn("PLUGAudio:", error);
  }
}

const metadataFields = [
  "scriptTitle",
  "scriptAuthor",
  "scriptVersion",
  "scriptDescription",
  "scriptOrganization",
  "scriptLicense",
  "scriptCategory",
  "scriptFirmware",
];

// ==================================================
// TERMINAL
// ==================================================

function log(message, level = "info", source = "PLUG") {
  const line = document.createElement("div");
  line.className = `terminal-line terminal-${level}`;

  const timestamp = document.createElement("span");
  timestamp.className = "terminal-time";
  timestamp.textContent = new Date().toLocaleTimeString("en-GB", {
    hour12: false,
  });

  const badge = document.createElement("span");
  badge.className = "terminal-level";
  badge.textContent = level.toUpperCase().padEnd(7);

  const origin = document.createElement("span");
  origin.className = "terminal-source";
  origin.textContent = `[${source}]`;

  const content = document.createElement("span");
  content.className = "terminal-message";
  content.textContent = String(message);

  line.append(timestamp, badge, origin, content);
  output.appendChild(line);

  output.scrollTop = output.scrollHeight;
}

function terminalWrite(message, isError = false) {
  const line = document.createElement("div");

  line.className = isError
    ? "terminal-stdout terminal-error"
    : "terminal-stdout";

  line.textContent = String(message);

  output.appendChild(line);
  output.scrollTop = output.scrollHeight;
}

function terminalDivider() {
  const divider = document.createElement("div");
  divider.className = "terminal-divider";
  output.appendChild(divider);
}

function clearTerminal() {
  output.replaceChildren();
}

function setStatus(message, state = "idle") {
  status.textContent = message;
  status.dataset.state = state;
}

function updateControls() {
  connectButton.disabled = connecting;
  runButton.disabled = !PLUG.connected || PLUG.running || connecting;
  if (debugStepButton) {
    debugStepButton.disabled =
      !PLUG.connected || connecting || (PLUG.running && !(debugMode && debugPaused));
    debugStepButton.textContent = PLUG.running && debugMode ? "Step" : "Debug";
  }

  stopButton.disabled = !PLUG.running;
}

// ==================================================
// PYTHON VALIDATOR AND RUNTIME
// ==================================================

const pythonRuntime = String.raw`
import ast
import json
import re
import sys
import types
import traceback
from js import emitSimuEvent, isControllerPressed
import asyncio

def emit_simu(event, **data):
    emitSimuEvent(json.dumps({
        "event": event,
        **data
    }))

REQUIRED_FIELDS = (
    "scriptTitle",
    "scriptAuthor",
    "scriptVersion",
    "scriptDescription",
    "scriptOrganization",
    "scriptLicense",
    "scriptCategory",
    "scriptFirmware",
)

VERSION_PATTERN = re.compile(
    r"^(0|[1-9][0-9]*)\."
    r"(0|[1-9][0-9]*)\."
    r"(0|[1-9][0-9]*)$"
)

def diagnostic(message, node=None, line=None, column=None):
    return {
        "message": message,
        "line": line or getattr(node, "lineno", 1),
        "column": column or (
            getattr(node, "col_offset", 0) + 1
        ),
        "severity": "error",
    }

def validate_script(source, filename="main.py"):
    errors = []
    metadata = {}

    # Compile using the actual Python compiler.
    try:
        compile(
          source,
          filename,
          "exec",
          flags=ast.PyCF_ALLOW_TOP_LEVEL_AWAIT
        )
        tree = ast.parse(source, filename=filename)

    except SyntaxError as error:
        return json.dumps({
            "valid": False,
            "metadata": {},
            "errors": [
                {
                    **diagnostic(
                        error.msg,
                        line=error.lineno,
                        column=error.offset
                    ),
                    "type": type(error).__name__
                }
            ],
            "stage": "syntax"
        })

    # Find actual function calls, not text matches.
    blocks = []

    for node in ast.walk(tree):
        if not isinstance(node, ast.Call):
            continue

        function = node.func

        if (
            isinstance(function, ast.Attribute)
            and isinstance(function.value, ast.Name)
            and function.value.id == "plug"
            and function.attr == "scriptDetails"
        ):
            blocks.append(node)

    if not blocks:
        errors.append(
            diagnostic("Missing plug.scriptDetails() declaration.")
        )

    elif len(blocks) > 1:
        for block in blocks[1:]:
            errors.append(
                diagnostic(
                    "Duplicate scriptDetails() declaration.",
                    block
                )
            )

    if blocks:
        block = blocks[0]

        # Metadata must be declared at module level.
        top_level = any(
            isinstance(statement, ast.Expr)
            and statement.value is block
            for statement in tree.body
        )

        if not top_level:
            errors.append(
                diagnostic(
                    "scriptDetails() must be declared at module level.",
                    block
                )
            )

        if block.args:
            errors.append(
                diagnostic(
                    "Metadata requires named keyword arguments.",
                    block
                )
            )

        seen = set()

        for keyword in block.keywords:
            key = keyword.arg

            if key is None:
                errors.append(
                    diagnostic(
                        "Metadata dictionary unpacking is not allowed.",
                        keyword
                    )
                )
                continue

            if key in seen:
                errors.append(
                    diagnostic(
                        f"Duplicate metadata field: {key}",
                        keyword
                    )
                )
                continue

            seen.add(key)

            if key not in REQUIRED_FIELDS:
                errors.append(
                    diagnostic(
                        f"Unknown metadata field: {key}",
                        keyword
                    )
                )
                continue

            value = keyword.value

            if (
                not isinstance(value, ast.Constant)
                or not isinstance(value.value, str)
            ):
                errors.append(
                    diagnostic(
                        f"{key} must be a string literal.",
                        value
                    )
                )
                continue

            if not value.value.strip():
                errors.append(
                    diagnostic(
                        f"{key} cannot be empty.",
                        value
                    )
                )
                continue

            metadata[key] = value.value

            if key in ("scriptVersion", "scriptFirmware"):
                if not VERSION_PATTERN.fullmatch(value.value):
                    errors.append(
                        diagnostic(
                            f"{key} must use X.Y.Z version format.",
                            value
                        )
                    )

        for field in REQUIRED_FIELDS:
            if field not in seen:
                errors.append(
                    diagnostic(
                        f"Missing required metadata: {field}",
                        block
                    )
                )

    return json.dumps({
        "valid": len(errors) == 0,
        "metadata": metadata,
        "errors": errors,
        "stage": "metadata"
    })


# PLUG device runtime

import time
import math

plug_module = types.ModuleType("plug")

device_ports = {}

def validate_port(port):
    if type(port) is not int:
        raise TypeError("Port must be an integer.")

    if port < 1:
        raise ValueError("Invalid port number.")

def register_device(port, device_type):
    validate_port(port)

    if port in device_ports:
        device = device_ports[port]

        if device["type"] != device_type:
            raise RuntimeError(
                f"Port {port} is already assigned to "
                f"{device['type']}."
            )

        return device

    device = {
        "type": device_type,
        "speed": 0,
        "running": False,
        "enabled": False,
    }

    device_ports[port] = device

    return device


def script_details(**kwargs):
    plug_module.metadata = kwargs


def serial(message):
    print(message, flush=True)
    emit_simu("serial", message=str(message))


def wait(seconds):
    if type(seconds) not in (int, float):
        raise TypeError("Duration must be a number.")

    if not math.isfinite(seconds) or seconds < 0:
        raise ValueError("Invalid duration.")

    time.sleep(seconds)

async def controller_wait(seconds=0.02):
    await asyncio.sleep(seconds)

class Controller:
    BUTTONS = (
        "UP", "DOWN", "LEFT", "RIGHT",
        "A", "B", "C", "D", "E", "F"
    )

    def pressed(self, button):
        if not isinstance(button, str):
            raise TypeError("Button must be a string.")

        button = button.upper()

        if button not in self.BUTTONS:
            raise ValueError(f"Unknown controller button: {button}")

        return bool(isControllerPressed(button))

class Motor:
    def __init__(self, port):
        self.port = port
        self._state = register_device(port, "Motor")

    @property
    def speed(self):
        return self._state["speed"]

    @property
    def running(self):
        return self._state["running"]

    def spin(self, speed):
        if type(speed) not in (int, float):
            raise TypeError("Motor speed must be a number.")

        if not math.isfinite(speed) or not -100 <= speed <= 100:
            raise ValueError(
                "Motor speed must be between -100 and 100."
            )

        self._state["speed"] = speed
        self._state["running"] = speed != 0

        emit_simu(
            "motor",
            port=self.port,
            speed=speed
        )

    def stop(self):
        self._state["speed"] = 0
        self._state["running"] = False

        emit_simu(
            "motor",
            port=self.port,
            speed=0
        )

class LED:
    def __init__(self, port):
        self.port = port
        self._state = register_device(port, "LED")

    @property
    def enabled(self):
        return self._state["enabled"]

    def on(self):
        self._state["enabled"] = True

        emit_simu(
            "led",
            port=self.port,
            enabled=True
        )

    def off(self):
        self._state["enabled"] = False

        emit_simu(
            "led",
            port=self.port,
            enabled=False
        )


plug_module.scriptDetails = script_details
plug_module.Serial = serial
plug_module.Motor = Motor
plug_module.LED = LED
plug_module.Controller = Controller
plug_module.controllerWait = controller_wait
plug_module.wait = wait

plug_module.__all__ = [
    "scriptDetails",
    "Controller",
    "controllerWait",
    "Serial",
    "Motor",
    "LED",
    "wait",
]

sys.modules["plug"] = plug_module

async def execute_script(source, filename="main.py"):
    device_ports.clear()
    emit_simu("reset")

    namespace = {
        "__name__": "__main__",
        "__file__": filename,
    }

    try:
        compiled = compile(
            source,
            filename,
            "exec",
            flags=ast.PyCF_ALLOW_TOP_LEVEL_AWAIT
        )

        result = eval(compiled, namespace)

        if asyncio.iscoroutine(result):
            await result

        return json.dumps({
            "success": True,
            "exitCode": 0,
        })

    except BaseException as error:
        frames = traceback.extract_tb(error.__traceback__)

        user_frames = [
            frame for frame in frames
            if frame.filename == filename
        ]

        line = (
            user_frames[-1].lineno
            if user_frames
            else getattr(error, "lineno", 1)
        )

        return json.dumps({
            "success": False,
            "exitCode": 1,
            "message": str(error),
            "type": type(error).__name__,
            "line": line,
            "traceback": traceback.format_exc(),
        })

from js import waitForDebugStep

class _StepTransformer(ast.NodeTransformer):
    def _wrap_body(self, stmts):
        out = []
        for stmt in stmts:
            stmt = self.visit(stmt)
            lineno = getattr(stmt, "lineno", 1)
            step_call = ast.Expr(
                value=ast.Await(
                    value=ast.Call(
                        func=ast.Name(id="__plug_step__", ctx=ast.Load()),
                        args=[
                            ast.Constant(value=lineno),
                            ast.Call(
                                func=ast.Name(id="locals", ctx=ast.Load()),
                                args=[],
                                keywords=[],
                            ),
                        ],
                        keywords=[],
                    )
                )
            )
            ast.copy_location(step_call, stmt)
            out.append(step_call)
            out.append(stmt)
        return out

    def visit_Module(self, node):
        node.body = self._wrap_body(node.body)
        return node

    def visit_If(self, node):
        node.body = self._wrap_body(node.body)
        node.orelse = self._wrap_body(node.orelse)
        return node

    def visit_For(self, node):
        node.body = self._wrap_body(node.body)
        node.orelse = self._wrap_body(node.orelse)
        return node

    def visit_AsyncFor(self, node):
        node.body = self._wrap_body(node.body)
        node.orelse = self._wrap_body(node.orelse)
        return node

    def visit_While(self, node):
        node.body = self._wrap_body(node.body)
        node.orelse = self._wrap_body(node.orelse)
        return node

    def visit_With(self, node):
        node.body = self._wrap_body(node.body)
        return node

    def visit_AsyncWith(self, node):
        node.body = self._wrap_body(node.body)
        return node

    def visit_Try(self, node):
        node.body = self._wrap_body(node.body)
        node.orelse = self._wrap_body(node.orelse)
        node.finalbody = self._wrap_body(node.finalbody)
        for handler in node.handlers:
            handler.body = self._wrap_body(handler.body)
        return node

async def __plug_step__(line, local_vars):
    filtered = {}
    for k, v in local_vars.items():
        if k.startswith("_") or k in ("plug", "json", "sys", "ast", "asyncio"):
            continue
        if callable(v) and not hasattr(v, "__dict__"):
            continue
        if type(v).__name__ in ("module", "function", "coroutine"):
            continue
        try:
            r = repr(v)
            if len(r) > 80:
                r = r[:77] + "..."
            filtered[k] = r
        except Exception:
            filtered[k] = "<unprintable>"
    await waitForDebugStep(line, json.dumps(filtered))

async def debug_script(source, filename="main.py"):
    device_ports.clear()
    emit_simu("reset")

    namespace = {
        "__name__": "__main__",
        "__file__": filename,
        "__plug_step__": __plug_step__,
    }

    try:
        tree = ast.parse(source, filename=filename)
        tree = _StepTransformer().visit(tree)
        ast.fix_missing_locations(tree)
        compiled = compile(
            tree,
            filename,
            "exec",
            flags=ast.PyCF_ALLOW_TOP_LEVEL_AWAIT
        )

        result = eval(compiled, namespace)

        if asyncio.iscoroutine(result):
            await result

        return json.dumps({
            "success": True,
            "exitCode": 0,
        })

    except BaseException as error:
        frames = traceback.extract_tb(error.__traceback__)
        user_frames = [
            frame for frame in frames
            if frame.filename == filename
        ]
        line = (
            user_frames[-1].lineno
            if user_frames
            else getattr(error, "lineno", 1)
        )
        return json.dumps({
            "success": False,
            "exitCode": 1,
            "message": str(error),
            "type": type(error).__name__,
            "line": line,
            "traceback": traceback.format_exc(),
        })
`;

// ==================================================
// WEB WORKER
// ==================================================
window.addEventListener("plug:controller", () => {
  if (!worker) return;

  worker.postMessage({
    type: "controller",
    state: window.PLUGController.getState(),
  });
});
const workerSource = `
let python = null;
let activeExecution = null;
let controllerState = {};
let debugStepResolve = null;

self.waitForDebugStep = function(line, varsJson) {
  self.postMessage({
    type: "debug_pause",
    id: activeExecution,
    line,
    vars: JSON.parse(varsJson),
  });
  return new Promise((resolve) => {
    debugStepResolve = resolve;
  });
};

self.isControllerPressed = function(button) {
  return controllerState[button] === true;
};

self.emitSimuEvent = function(payload) {
    self.postMessage({
        type: "simu",
        id: activeExecution,
        payload: JSON.parse(payload)
    });
};

async function initialize() {
  importScripts(
    "https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.js"
  );

  python = await loadPyodide({
    indexURL:
      "https://cdn.jsdelivr.net/pyodide/v0.27.7/full/"
  });

  python.setStdout({
    batched(message) {
      self.postMessage({
        type: "stdout",
        id: activeExecution,
        message
      });
    }
  });

  python.setStderr({
    batched(message) {
      self.postMessage({
        type: "stderr",
        id: activeExecution,
        message
      });
    }
  });

  await python.runPythonAsync(
    ${JSON.stringify(pythonRuntime)}
  );

  self.postMessage({
    type: "ready",
    version: python.runPython(
      "sys.version.split()[0]"
    )
  });
}

self.onmessage = async function(event) {
  const data = event.data;

  if (data.type === "controller") {
    controllerState = data.state || {};
    return;
  }

  try {
    if (data.type === "initialize") {
      await initialize();
      return;
    }

    if (!python) {
      throw new Error("Python runtime is unavailable.");
    }

    activeExecution = data.id;

    if (data.type === "debug_step") {
      if (debugStepResolve) {
        const resolve = debugStepResolve;
        debugStepResolve = null;
        resolve();
      }
      return;
    }

    if (data.type === "validate") {
      const validate = python.globals.get("validate_script");

      try {
        const result = JSON.parse(validate(data.code, data.filename || "main.py"));

        self.postMessage({
          type: "validation",
          id: data.id,
          result
        });
      } finally {
        validate.destroy();
      }

      return;
    }

    if (data.type === "execute") {
      // Mount project virtual files into Pyodide FS so sibling imports & open() work.
      if (data.files && typeof data.files === "object" && python.FS) {
        const rootDir = "/plug_project";
        try {
          if (!python.FS.analyzePath(rootDir).exists) {
            python.FS.mkdir(rootDir);
          }
          for (const [relPath, fileContent] of Object.entries(data.files)) {
            const parts = relPath.split("/").filter(Boolean);
            let cur = rootDir;
            for (let i = 0; i < parts.length - 1; i++) {
              cur += "/" + parts[i];
              if (!python.FS.analyzePath(cur).exists) {
                python.FS.mkdir(cur);
              }
            }
            python.FS.writeFile(rootDir + "/" + parts.join("/"), String(fileContent ?? ""));
          }
          python.runPython(
            "import os, sys\\n" +
            "if '/plug_project' not in sys.path: sys.path.insert(0, '/plug_project')\\n" +
            "os.chdir('/plug_project')\\n" +
            "for _d, _dirs, _files in os.walk('/plug_project'):\\n" +
            "    if _d not in sys.path: sys.path.append(_d)\\n"
          );
          if (data.filename && data.filename.includes("/")) {
            const subDir = rootDir + "/" + data.filename.split("/").slice(0, -1).join("/");
            python.runPython(
              "import sys\\nif " + JSON.stringify(subDir) + " not in sys.path: sys.path.insert(0, " + JSON.stringify(subDir) + ")\\n"
            );
          }
          // Clear cached user modules so edited helper files reload cleanly.
          python.runPython(
            "import sys\\n" +
            "for _k in list(sys.modules.keys()):\\n" +
            "    _m = sys.modules.get(_k)\\n" +
            "    _f = getattr(_m, '__file__', '') or ''\\n" +
            "    if _f.startswith('/plug_project'): del sys.modules[_k]\\n"
          );
        } catch (fsErr) {
          console.warn("Could not mount virtual project files:", fsErr);
        }
      }

      const execute = python.globals.get(data.debug ? "debug_script" : "execute_script");

      try {
        const task = execute(data.code, data.filename || "main.py");

        try {
          const result = JSON.parse(await task);

          self.postMessage({
            type: "completed",
            id: data.id,
            result
          });
        } finally {
          task.destroy();
        }
      } finally {
        execute.destroy();
      }

      return;
    }

  } catch (error) {
    self.postMessage({
      type: "error",
      id: data.id,
      message: error.message
    });
  }
};
`;

function sendToSimu(payload) {
  switch (payload.event) {
    case "motor":
      playAudio("motor", payload.port, payload.speed);
      break;

    case "led":
      playAudio(payload.enabled ? "ledOn" : "ledOff");
      break;

    case "stop":
      playAudio("stopAllMotors");
      break;

    case "reset":
      playAudio("stopSpeaking");
      playAudio("reset");
      break;

    case "serial":
      playAudio("speak", payload.message);
      break;
  }

  const frame = document.getElementById("simuFrame");

  if (frame?.contentWindow) {
    frame.contentWindow.postMessage(
      {
        ...payload,
        type: "plug-simu",
      },
      window.location.origin,
    );
  }
}

window.addEventListener("message", (event) => {
  const frame = document.getElementById("simuFrame");

  if (event.origin !== window.location.origin) return;
  if (event.source !== frame?.contentWindow) return;

  if (event.data?.type === "plug-simu-reset-request") {
    if (PLUG.running) {
      stopButton.click();
    }

    sendToSimu({ event: "reset" });
  }
});

// ==================================================
// EDITOR DIAGNOSTICS
// ==================================================

function clearDiagnostics() {
  if (isBlocksMode || !editor) return;
  const model = editor.getModel();
  if (!model) return;

  monaco.editor.setModelMarkers(model, "plug-validator", []);
}

function showDiagnostics(errors) {
  if (isBlocksMode || !editor) return;

  const model = editor.getModel();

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

// ==================================================
// METADATA DISPLAY
// ==================================================

function displayMetadata(metadata) {
  terminalDivider();

  log("Script manifest", "info", "MANIFEST");

  const labels = {
    scriptTitle: "Title",
    scriptAuthor: "Author",
    scriptVersion: "Version",
    scriptDescription: "Description",
    scriptOrganization: "Organization",
    scriptLicense: "License",
    scriptCategory: "Category",
    scriptFirmware: "Firmware target",
  };

  for (const field of metadataFields) {
    const label = labels[field].padEnd(17);
    terminalWrite(`  ${label} ${metadata[field]}`);
  }

  terminalDivider();
}

// ==================================================
// MONACO CONFIGURATION
// ==================================================
if (!isBlocksMode) {
  require.config({
    paths: {
      vs: "https://cdn.jsdelivr.net/npm/monaco-editor@0.52.2/min/vs",
    },
  });

  require(["vs/editor/editor.main"], function () {
    monaco.languages.setMonarchTokensProvider("python", {
      defaultToken: "variable",
      tokenPostfix: ".python",

      keywords: [
        "from",
        "import",
        "as",
        "def",
        "class",
        "return",
        "if",
        "elif",
        "else",
        "for",
        "while",
        "in",
        "is",
        "not",
        "and",
        "or",
        "break",
        "continue",
        "pass",
        "try",
        "except",
        "finally",
        "raise",
        "with",
        "lambda",
        "yield",
        "global",
        "nonlocal",
        "assert",
        "del",
        "async",
        "await",
      ],

      constants: ["True", "False", "None"],

      builtins: [
        "print",
        "input",
        "range",
        "len",
        "int",
        "float",
        "str",
        "bool",
        "list",
        "dict",
        "tuple",
        "set",
        "sum",
        "min",
        "max",
        "abs",
        "round",
        "enumerate",
        "zip",
        "type",
        "open",
        "super",
        "isinstance",
      ],

      tokenizer: {
        root: [
          [/#.*$/, "comment"],

          [
            /\b(from|import)(\s+)([a-zA-Z_]\w*)/,
            ["keyword", "white", "module"],
          ],

          [/\b(def)(\s+)([a-zA-Z_]\w*)/, ["keyword", "white", "function"]],

          [/\b(class)(\s+)([a-zA-Z_]\w*)/, ["keyword", "white", "type"]],

          [/@[a-zA-Z_]\w*/, "decorator"],

          [/[rRuUbBfF]{0,2}"""/, "string", "@tripleDouble"],
          [/[rRuUbBfF]{0,2}'''/, "string", "@tripleSingle"],

          [/[rRuUbBfF]{0,2}"/, "string", "@doubleString"],
          [/[rRuUbBfF]{0,2}'/, "string", "@singleString"],

          [/\b0[xX][0-9a-fA-F_]+\b/, "number"],
          [/\b0[bB][01_]+\b/, "number"],
          [/\b0[oO][0-7_]+\b/, "number"],

          [/\b\d[\d_]*(?:\.[\d_]+)?(?:[eE][+-]?\d+)?[jJ]?/, "number"],

          [
            /\b[A-Z][a-zA-Z0-9_]*\b/,
            {
              cases: {
                "@constants": "constant",
                "@default": "type",
              },
            },
          ],

          [/([.])([a-zA-Z_]\w*)(?=\s*\()/, ["delimiter.dot", "method"]],

          [
            /[a-zA-Z_]\w*(?=\s*\()/,
            {
              cases: {
                "@keywords": "keyword",
                "@builtins": "builtin",
                "@default": "function",
              },
            },
          ],

          [/\bself\b|\bcls\b/, "self"],

          [
            /[a-zA-Z_]\w*/,
            {
              cases: {
                "@keywords": "keyword",
                "@constants": "constant",
                "@builtins": "builtin",
                "@default": "variable",
              },
            },
          ],

          [/[()]/, "delimiter.parenthesis"],
          [/[\[\]]/, "delimiter.square"],
          [/[{}]/, "delimiter.curly"],
          [/[,:;]/, "delimiter"],
          [/\./, "delimiter.dot"],
          [/[+\-*\/%=!<>|&^~]+/, "operator"],
          [/\s+/, "white"],
        ],

        doubleString: [
          [/\\./, "string.escape"],
          [/"/, "string", "@pop"],
          [/[^\\"]+/, "string"],
        ],

        singleString: [
          [/\\./, "string.escape"],
          [/'/, "string", "@pop"],
          [/[^\\']+/, "string"],
        ],

        tripleDouble: [
          [/"""/, "string", "@pop"],
          [/./, "string"],
        ],

        tripleSingle: [
          [/'''/, "string", "@pop"],
          [/./, "string"],
        ],
      },
    });

    monaco.editor.defineTheme("plug-colorful", {
      base: "vs-dark",
      inherit: true,

      rules: [
        { token: "keyword", foreground: "FF79C6" },
        { token: "variable", foreground: "82AAFF" },
        { token: "module", foreground: "FFB86C" },
        { token: "type", foreground: "8BE9FD" },
        { token: "function", foreground: "50FA7B" },
        { token: "method", foreground: "50FA7B" },
        { token: "builtin", foreground: "56D6C9" },
        { token: "constant", foreground: "FF9AC1" },
        { token: "number", foreground: "BD93F9" },
        { token: "string", foreground: "F1FA8C" },
        { token: "string.escape", foreground: "FF5555" },
        { token: "operator", foreground: "FF79C6" },
        { token: "decorator", foreground: "FFB86C" },
        { token: "self", foreground: "FF9E64" },
        { token: "delimiter", foreground: "FFB86C" },
        { token: "delimiter.dot", foreground: "FF5555" },
        { token: "delimiter.parenthesis", foreground: "FFD866" },
        { token: "delimiter.square", foreground: "82AAFF" },
        { token: "delimiter.curly", foreground: "C792EA" },

        {
          token: "comment",
          foreground: "78869B",
          fontStyle: "italic",
        },
      ],

      colors: {
        "editor.background": "#15151B",
        "editor.foreground": "#82AAFF",
        "editorCursor.foreground": "#FFB86C",

        "editorLineNumber.foreground": "#555568",
        "editorLineNumber.activeForeground": "#FFB86C",

        "editor.lineHighlightBackground": "#20202A",
        "editor.selectionBackground": "#454568",
        "editor.inactiveSelectionBackground": "#303045",

        "editorIndentGuide.background1": "#292936",
        "editorIndentGuide.activeBackground1": "#77778A",

        "editorBracketMatch.background": "#34344A",
        "editorBracketMatch.border": "#FFB86C",

        "editorSuggestWidget.background": "#202027",
        "editorSuggestWidget.border": "#383845",
        "editorSuggestWidget.foreground": "#E5E5EB",
        "editorSuggestWidget.selectedBackground": "#35354A",
        "editorSuggestWidget.highlightForeground": "#FFB86C",

        "editorBracketHighlight.foreground1": "#FFD866",
        "editorBracketHighlight.foreground2": "#82AAFF",
        "editorBracketHighlight.foreground3": "#FF79C6",
        "editorBracketHighlight.foreground4": "#50FA7B",
        "editorBracketHighlight.foreground5": "#FFB86C",
        "editorBracketHighlight.foreground6": "#BD93F9",

        "editorError.foreground": "#FF5555",
        "editorWarning.foreground": "#FFB86C",
        "editorOverviewRuler.errorForeground": "#FF5555",
      },
    });

    monaco.editor.defineTheme("plug-light", {
      base: "vs",
      inherit: true,
      rules: [
        { token: "keyword", foreground: "7C3AED", fontStyle: "bold" },
        { token: "variable", foreground: "1E293B" },
        { token: "module", foreground: "B45309" },
        { token: "type", foreground: "0369A1" },
        { token: "function", foreground: "1D4ED8" },
        { token: "method", foreground: "1D4ED8" },
        { token: "builtin", foreground: "0F766E" },
        { token: "constant", foreground: "BE185D" },
        { token: "number", foreground: "6D28D9" },
        { token: "string", foreground: "15803D" },
        { token: "string.escape", foreground: "DC2626" },
        { token: "operator", foreground: "7C3AED" },
        { token: "decorator", foreground: "B45309" },
        { token: "self", foreground: "C2410C" },
        { token: "comment", foreground: "64748B", fontStyle: "italic" },
      ],
      colors: {
        "editor.background": "#FFFFFF",
        "editor.foreground": "#1E293B",
        "editorCursor.foreground": "#2563EB",
        "editorLineNumber.foreground": "#94A3B8",
        "editorLineNumber.activeForeground": "#1E293B",
        "editor.lineHighlightBackground": "#F1F5F9",
        "editor.selectionBackground": "#DBEAFE",
        "editor.inactiveSelectionBackground": "#E2E8F0",
        "editorIndentGuide.background1": "#E2E8F0",
        "editorIndentGuide.activeBackground1": "#94A3B8",
      },
    });

    editor = monaco.editor.create(document.getElementById("editor"), {
      value: `from plug import *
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

`,
      language: "python",
      theme:
        document.documentElement.dataset.theme === "light"
          ? "plug-light"
          : "plug-colorful",

      automaticLayout: true,
      fontSize: 14,
      fontFamily: "JetBrains Mono,Cascadia Code, Consolas, monospace",
      lineHeight: 26,

      cursorSmoothCaretAnimation: "on",
      scrollBeyondLastLine: false,
      wordWrap: "off",

      folding: true,
      foldingStrategy: "indentation",
      showFoldingControls: "always",
      foldingHighlight: true,

      quickSuggestions: true,
      renderValidationDecorations: "on",

      minimap: {
        enabled: false,
      },
    });
    editor.addCommand(
      monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.KeyP,
      () => {
        editor.getAction("editor.action.quickCommand")?.run();
      },
    );
    editor.addCommand(monaco.KeyCode.F1, () => {});
    const pendingPython = sessionStorage.getItem("plugcode.pending.python");
    if (
      pendingPython !== null &&
      (!window.PLUGExplorer || window.PLUGExplorer.isEmbed)
    ) {
      editor.setValue(
        `from plug import *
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
`,
      );
      sessionStorage.removeItem("plugcode.pending.python");
    }

    editor.onDidChangeModelContent(() => {
      clearDiagnostics();
    });

    window.PLUGExplorer?.onMonacoReady?.(editor);

    // Metadata autocomplete.

    monaco.languages.registerCompletionItemProvider("python", {
      triggerCharacters: ["."],

      provideCompletionItems(model, position) {
        const word = model.getWordUntilPosition(position);

        const range = {
          startLineNumber: position.lineNumber,
          endLineNumber: position.lineNumber,
          startColumn: word.startColumn,
          endColumn: word.endColumn,
        };

        const commands = PLUG.commands.map((command) => ({
          label: command.label,

          kind:
            monaco.languages.CompletionItemKind[command.type] ??
            monaco.languages.CompletionItemKind.Function,

          insertText: command.insertText,

          insertTextRules:
            monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,

          detail: command.detail,
          documentation: command.documentation,
          range,
        }));

        const metadata = metadataFields.map((field) => ({
          label: field,
          kind: monaco.languages.CompletionItemKind.Property,
          insertText: field + ' = "${1:value}"',

          insertTextRules:
            monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,

          detail: "PLUG script metadata",
          range,
        }));

        return {
          suggestions: [...commands, ...metadata],
        };
      },
    });
  });
}
// ==================================================
// RUNTIME CONNECTION
// ==================================================

let activeCode = "";
let activeSourcePath = "main.py";
let activeSourceLanguage = isBlocksMode ? "blocks" : "python";
let activeProjectFiles = null;
let activeModelVersion = null;
let validationStarted = 0;
let connectionStarted = 0;
let challengeEvents = [];
let challengeExecutionStarted = false;

function challengeIdForExecution() {
  return sessionStorage.getItem("plugcode.activeChallenge") || "";
}

function validateChallengeEvents(challengeId, succeeded) {
  if (!challengeId) return;
  const challenges = window.PLUGChallenges;
  const challenge = Array.isArray(challenges)
    ? challenges.find((item) => item.id === challengeId)
    : null;
  if (!challenge) return;

  let passed = succeeded;
  const criteria = challenge.criteria || {};
  const serial = challengeEvents
    .filter((event) => event.event === "serial")
    .map((event) => String(event.message));
  const motors = challengeEvents.filter((event) => event.event === "motor");
  const leds = challengeEvents.filter((event) => event.event === "led");

  if (criteria.serialContains)
    passed =
      passed &&
      serial.some((message) => message.includes(criteria.serialContains));
  if (criteria.serialCount)
    passed =
      passed &&
      serial.filter((message) => message === criteria.serialCount.text)
        .length >= criteria.serialCount.count;
  if (criteria.motorSequence) {
    passed =
      passed &&
      motors.some(
        (event) =>
          event.port === criteria.motorSequence[0] &&
          event.speed === criteria.motorSequence[1],
      ) &&
      motors.some(
        (event) =>
          event.port === criteria.motorSequence[0] &&
          event.speed === criteria.motorSequence[2],
      );
  }
  if (criteria.motorDirections) {
    const values = motors
      .filter((event) => event.port === criteria.motorDirections.port)
      .map((event) => event.speed);
    passed =
      passed &&
      values.some((value) => value > 0) &&
      values.some((value) => value < 0);
  }
  if (criteria.ledOn)
    passed = passed && leds.some((event) => event.enabled === true);
  if (Array.isArray(criteria.ledSequence)) {
    const states = leds.map((event) => event.enabled);
    passed =
      passed &&
      JSON.stringify(states.slice(0, criteria.ledSequence.length)) ===
        JSON.stringify(criteria.ledSequence);
  }
  if (criteria.ledEventCount)
    passed = passed && leds.length >= criteria.ledEventCount;
  if (criteria.bothMotorsStopped)
    passed =
      passed &&
      [1, 2].every(
        (port) =>
          motors.some((event) => event.port === port && event.speed !== 0) &&
          motors.some((event) => event.port === port && event.speed === 0),
      );
  if (criteria.controllerButton)
    passed =
      passed &&
      window.PLUGController?.getState()[criteria.controllerButton] === true;
  if (criteria.controllerMotor)
    passed =
      passed &&
      window.PLUGController?.getState()[criteria.controllerMotor.button] ===
        true &&
      motors.some((event) => event.port === criteria.controllerMotor.port);
  if (criteria.remoteControl)
    passed =
      passed &&
      window.PLUGController?.getState().UP === true &&
      motors.some((event) => event.port === 1 && event.speed !== 0) &&
      motors.some((event) => event.port === 2 && event.speed !== 0);
  if (criteria.coordination)
    passed =
      passed &&
      motors.some((event) => event.port === 1) &&
      motors.some((event) => event.port === 2) &&
      leds.some((event) => event.enabled) &&
      leds.some((event) => event.enabled === false);
  if (criteria.cleanupFunction)
    passed =
      passed &&
      motors.filter((event) => event.speed === 0).length >= 2 &&
      leds.some((event) => event.enabled === false);
  if (criteria.controllerButtons)
    passed =
      passed &&
      criteria.controllerButtons.every(
        (button) => window.PLUGController?.getState()[button] === true,
      );
  if (criteria.problemSolver)
    passed =
      passed &&
      window.PLUGController?.getState().A === true &&
      leds.length >= 1 &&
      serial.some((message) => message.includes("Problem solved"));
  if (criteria.master)
    passed =
      passed &&
      window.PLUGController?.getState().A === true &&
      motors.some((event) => event.port === 1) &&
      leds.some((event) => event.enabled) &&
      serial.some((message) => message.includes("Robotics Master"));

  window.PLUGProgress?.recordChallengeAttempt(challengeId, passed);
  if (passed) window.PLUGProgress?.complete("challenges", challengeId);
  const detail = {
    challengeId,
    success: passed,
    message: passed
      ? "Challenge passed. Your robot behavior matched the validation criteria."
      : "Challenge not passed yet. Check the task requirements and run an updated program.",
  };
  localStorage.setItem("plugcode.challengeResult", JSON.stringify(detail));
  window.dispatchEvent(new CustomEvent("plug:challenge-result", { detail }));
}

function finishExecution(message, state = "ready") {
  PLUG.running = false;
  resetDebugUI();

  setStatus(message, state);
  updateControls();

  sendToSimu({ event: "stop" });

  playAudio(state === "error" ? "error" : "success");
}

function disconnectRuntime() {
  executionId++;
  resetDebugUI();

  if (worker) {
    worker.terminate();
    worker = null;
  }

  connecting = false;
  PLUG.connected = false;
  PLUG.running = false;

  connectButton.textContent = "Connect";

  setStatus("Disconnected", "idle");
  updateControls();

  playAudio("stopSpeaking");
  playAudio("reset");
  sendToSimu({ event: "stop" });
}

function connectRuntime() {
  if (connecting || PLUG.connected) return;

  connecting = true;
  connectionStarted = performance.now();

  setStatus("Initializing runtime", "busy");
  updateControls();

  log("Initializing Python runtime.", "info", "RUNTIME");
  log("Loading WebAssembly environment.", "info", "RUNTIME");

  try {
    const blob = new Blob([workerSource], {
      type: "application/javascript",
    });

    const url = URL.createObjectURL(blob);

    try {
      worker = new Worker(url);
    } finally {
      URL.revokeObjectURL(url);
    }

    worker.onmessage = handleWorkerMessage;

    worker.onerror = function (event) {
      log(event.message || "Python worker failed.", "error", "RUNTIME");

      disconnectRuntime();
      setStatus("Runtime unavailable", "error");
    };

    worker.postMessage({
      type: "initialize",
    });
  } catch (error) {
    log(error.message, "error", "RUNTIME");
    disconnectRuntime();
    setStatus("Runtime unavailable", "error");
  }
}

// ==================================================
// WORKER MESSAGE HANDLER
// ==================================================

function handleWorkerMessage(event) {
  const data = event.data;

  if (data.id != null && data.id !== executionId) {
    return;
  }

  switch (data.type) {
    case "ready": {
      connecting = false;
      PLUG.connected = true;
      playAudio("connect");

      const elapsed = (performance.now() - connectionStarted).toFixed(0);

      connectButton.textContent = "Disconnect";

      log(`Python ${data.version} initialized.`, "success", "RUNTIME");

      log(`Runtime ready in ${elapsed} ms.`, "success", "RUNTIME");

      log("Execution target: Local WebAssembly", "info", "SYSTEM");

      log("Connected to PLUGLOCAL3243.", "info", "DEVICE");

      setStatus("Local runtime ready", "ready");
      updateControls();
      break;
    }

    case "validation": {
      const result = data.result;

      const elapsed = (performance.now() - validationStarted).toFixed(2);

      if (!result.valid) {
        for (const error of result.errors) {
          log(
            `${activeSourcePath}:${error.line}:${error.column} ${error.message}`,
            "error",
            "VALIDATOR",
          );
        }

        if (window.PLUGExplorer && !window.PLUGExplorer.isEmbed) {
          window.PLUGExplorer.showDiagnosticsForPath(
            activeSourcePath,
            result.errors,
          );
        } else if (
          !isBlocksMode &&
          editor &&
          editor.getModel()?.getVersionId() === activeModelVersion
        ) {
          showDiagnostics(result.errors);
        }

        terminalDivider();

        log(
          `Validation failed: ${result.errors.length} error(s).`,
          "error",
          "BUILD",
        );

        log(`Build terminated after ${elapsed} ms.`, "error", "BUILD");

        finishExecution("Validation failed", "error");
        if (challengeExecutionStarted)
          validateChallengeEvents(challengeIdForExecution(), false);

        const firstError = result.errors[0];

        if (firstError) {
          window.PLUGExplainer?.show({
            type:
              firstError.type ||
              (result.stage === "syntax" ? "SyntaxError" : "ValidationError"),

            message: firstError.message,
            line: firstError.line,

            lineLabel:
              activeSourceLanguage === "blocks"
                ? `${activeSourcePath} (Generated Python) — Line ${firstError.line}`
                : `${activeSourcePath} — Line ${firstError.line}`,
          });
        }

        return;
        return;
      }

      log("Python compilation passed.", "success", "COMPILER");

      log(
        `${metadataFields.length}/${metadataFields.length} metadata fields validated.`,
        "success",
        "VALIDATOR",
      );

      log(`Validation completed in ${elapsed} ms.`, "success", "BUILD");

      displayMetadata(result.metadata);

      log(`Executing ${activeSourcePath}`, "info", "RUNTIME");

      terminalDivider();

      setStatus("Running", "busy");

      executionStarted = performance.now();
      worker.postMessage({
        type: "controller",
        state: window.PLUGController?.getState() || {},
      });
      worker.postMessage({
        type: "execute",
        id: executionId,
        code: activeCode,
        filename: activeSourcePath,
        files: activeProjectFiles,
        debug: debugMode,
      });

      break;
    }

    case "debug_pause":
      debugPaused = true;
      setStatus(`Paused at line ${data.line}`, "busy");
      updateControls();
      highlightDebugLine(data.line);
      renderVarWatcher(data.vars);
      break;

    case "stdout":
      terminalWrite(data.message);
      break;

    case "stderr":
      terminalWrite(data.message, true);
      break;

    case "completed": {
      const elapsed = (performance.now() - executionStarted).toFixed(2);

      terminalDivider();

      if (data.result.success) {
        log("Process exited with code 0.", "success", "PROCESS");

        log(`Execution time: ${elapsed} ms.`, "info", "PROCESS");

        finishExecution("Local runtime ready");
        if (challengeExecutionStarted)
          validateChallengeEvents(challengeIdForExecution(), true);
      } else {
        terminalWrite(data.result.traceback, true);

        log(`${data.result.type}: ${data.result.message}`, "error", "RUNTIME");

        log(
          `Process exited with code ${data.result.exitCode}.`,
          "error",
          "PROCESS",
        );

        log(`Execution time: ${elapsed} ms.`, "info", "PROCESS");

        if (window.PLUGExplorer && !window.PLUGExplorer.isEmbed) {
          window.PLUGExplorer.showDiagnosticsForPath(activeSourcePath, [
            {
              message: `${data.result.type}: ${data.result.message}`,
              line: data.result.line,
              column: 1,
            },
          ]);
        } else if (
          !isBlocksMode &&
          editor &&
          editor.getModel()?.getVersionId() === activeModelVersion
        ) {
          showDiagnostics([
            {
              message: `${data.result.type}: ${data.result.message}`,
              line: data.result.line,
              column: 1,
            },
          ]);
        }

        finishExecution("Execution failed", "error");
        if (challengeExecutionStarted)
          validateChallengeEvents(challengeIdForExecution(), false);

        window.PLUGExplainer?.show({
          type: data.result.type,
          message: data.result.message,
          line: data.result.line,

          lineLabel:
            activeSourceLanguage === "blocks"
              ? `${activeSourcePath} (Generated Python) — Line ${data.result.line}`
              : `${activeSourcePath} — Line ${data.result.line}`,
        });
      }

      break;
    }

    case "error": {
      log(data.message, "error", "RUNTIME");

      if (connecting) {
        disconnectRuntime();
        setStatus("Initialization failed", "error");
      } else {
        finishExecution("Runtime error", "error");
        if (challengeExecutionStarted)
          validateChallengeEvents(challengeIdForExecution(), false);
      }

      window.PLUGExplainer?.show({
        type: "RuntimeError",
        message: data.message,
      });

      break;
    }
    case "simu": {
      if (challengeExecutionStarted && data.payload) {
        challengeEvents.push(data.payload);
      }
      sendToSimu(data.payload);
      break;
    }
  }
}

// ==================================================
// CONNECT BUTTON
// ==================================================
connectButton.addEventListener("click", () => {
  if (connecting) return;

  playAudio("init");

  if (PLUG.connected) {
    playAudio("disconnect");

    disconnectRuntime();

    log("Local runtime disconnected.", "info", "RUNTIME");

    return;
  }

  connectRuntime();
});

// ==================================================
// RUN BUTTON
// ==================================================
runButton.addEventListener("click", async () => {
  if (!PLUG.connected || !worker) {
    log("Connect the runtime first.", "error", "RUNTIME");
    return;
  }

  if (PLUG.running) return;
  debugMode = startingDebug;
  startingDebug = false;
  debugPaused = false;

  clearTerminal();
  clearDiagnostics();
  window.PLUGExplorer?.clearDiagnostics?.();

  try {
    if (
      window.PLUGExplorer &&
      !window.PLUGExplorer.isEmbed &&
      window.PLUGExplorer.getRunTarget
    ) {
      await window.PLUGExplorer.waitUntilReady?.();
      const target = await window.PLUGExplorer.getRunTarget();
      if (!target) {
        throw new Error("No executable entry point found.");
      }
      activeCode = target.code;
      activeSourcePath = target.path;
      activeSourceLanguage = target.language;
      activeProjectFiles = target.files || null;
      activeModelVersion = editor?.getModel?.()?.getVersionId?.() ?? null;
    } else if (isBlocksMode) {
      if (!window.PLUGBlocks) {
        throw new Error("Block editor failed to initialize.");
      }

      activeCode = window.PLUGBlocks.getCode();
      activeSourcePath = "main.plugblocks";
      activeSourceLanguage = "blocks";
      activeProjectFiles = null;
      activeModelVersion = null;
    } else {
      if (!editor) {
        throw new Error("Python editor is not ready.");
      }

      activeCode = editor.getValue();
      activeSourcePath = "main.py";
      activeSourceLanguage = "python";
      activeProjectFiles = null;
      activeModelVersion = editor.getModel().getVersionId();
    }
  } catch (error) {
    log(error.message, "error", "EDITOR");
    setStatus("Code generation failed", "error");

    window.PLUGExplainer?.show({
      type: error.name || "Error",
      message: error.message,
    });

    return;
  }

  executionId++;
  PLUG.running = true;
  challengeExecutionStarted = Boolean(challengeIdForExecution());
  challengeEvents = [];
  playAudio("run");

  updateControls();
  setStatus(`Validating ${activeSourcePath}`, "busy");

  const bytes = new TextEncoder().encode(activeCode).length;
  const lines = activeCode.split("\n").length;

  log("Build started.", "info", "BUILD");

  if (activeSourceLanguage === "blocks") {
    log("Blockly source converted to Python.", "success", "GENERATOR");
  }

  log(
    `Entry point: ${activeSourcePath} (${lines} lines, ${bytes} bytes)`,
    "info",
    "BUILD",
  );

  log("Compiling Python source and inspecting AST.", "info", "COMPILER");

  validationStarted = performance.now();

  try {
    worker.postMessage({
      type: "validate",
      id: executionId,
      code: activeCode,
      filename: activeSourcePath,
    });
  } catch (error) {
    log(error.message, "error", "RUNTIME");
    finishExecution("Build failed", "error");
  }
});

// ==================================================
// STOP BUTTON
// ==================================================

if (debugStepButton) {
  debugStepButton.addEventListener("click", () => {
    if (!PLUG.connected || connecting) return;
    if (PLUG.running && debugMode && debugPaused && worker) {
      debugPaused = false;
      setStatus("Stepping...", "busy");
      updateControls();
      worker.postMessage({ type: "debug_step" });
      return;
    }
    if (!PLUG.running) {
      startingDebug = true;
      runButton.click();
    }
  });
}

stopButton.addEventListener("click", () => {
  if (!PLUG.running) return;

  disconnectRuntime();

  terminalDivider();

  log("Execution terminated by user.", "warn", "PROCESS");
  log("Python worker terminated.", "info", "RUNTIME");
  log("Reconnect the runtime before running again.", "info", "RUNTIME");

  setStatus("Execution stopped", "idle");

  playAudio("stop");
});

// ==================================================
// INITIAL STATE
// ==================================================

PLUG.connected = false;
PLUG.running = false;

setStatus("Disconnected", "idle");
updateControls();

log("PLUG IDE initialized.", "info", "SYSTEM");

log("Waiting for runtime connection.", "info", "SYSTEM");
// ==================================================
// MENU BAR
// ==================================================
if (!isBlocksMode) {
  const fileMenuButton = document.getElementById("fileMenuButton");
  const fileMenu = document.getElementById("fileMenu");

  function closeFileMenu() {
    fileMenu.hidden = true;
    fileMenuButton.setAttribute("aria-expanded", "false");
  }

  fileMenuButton.addEventListener("click", (event) => {
    event.stopPropagation();

    fileMenu.hidden = !fileMenu.hidden;

    fileMenuButton.setAttribute("aria-expanded", String(!fileMenu.hidden));
  });

  document.addEventListener("click", (event) => {
    if (!fileMenu.contains(event.target)) {
      closeFileMenu();
    }
  });

  document.addEventListener("contextmenu", (e) => {
    try {
      if (settingsModal?.style?.display !== "none") return;
      if (promptModal?.style?.display !== "none") return;

      e.preventDefault();
      closeCustomMenu();

      const target = e.target;
      const fileItem = target?.closest?.(".file-item");
      const tabItem = target?.closest?.(".tab-item");

      // FILE EXPLORER
      if (fileItem?.dataset?.path) {
        const itemPath = fileItem.dataset.path;
        const isDirectory =
          fs.existsSync(itemPath) && fs.statSync(itemPath).isDirectory();

        const items = [
          {
            label: "Open",
            action: async () => {
              if (!isDirectory && (await maybeSaveBeforeProceed())) {
                await openFile(itemPath);
              }
            },
            disabled: isDirectory,
          },
          { type: "separator" },
          {
            label: "New File",
            action: () =>
              createFileInFolder(
                isDirectory ? itemPath : path.dirname(itemPath),
              ),
          },
          {
            label: "New Folder",
            action: () =>
              createFolderInFolder(
                isDirectory ? itemPath : path.dirname(itemPath),
              ),
          },
          { type: "separator" },
          {
            label: "Rename",
            action: () => renameWorkspaceItem(itemPath),
          },
          {
            label: "Delete",
            action: () => deleteWorkspaceItem(itemPath),
          },
          { type: "separator" },
          {
            label: "Reveal in Explorer",
            action: () => shell?.showItemInFolder(itemPath),
          },
          {
            label: "Copy Path",
            action: () => copyToClipboard(itemPath),
          },
          {
            label: "Copy Name",
            action: () => copyToClipboard(path.basename(itemPath)),
          },
          {
            label: "Copy Relative Path",
            action: () =>
              copyToClipboard(path.relative(currentWorkspacePath, itemPath)),
          },
        ];

        showContextMenu(e.clientX, e.clientY, items);
        return;
      }

      // EDITOR
      const inEditor =
        target === editor ||
        !!target?.closest?.("#editor") ||
        !!target?.closest?.("#monacoEditor");

      if (inEditor) {
        const selection = getEditorSelection();
        const hasSelection = selection.start !== selection.end;

        showContextMenu(e.clientX, e.clientY, [
          { label: "Undo", action: () => execEditCommand("undo") },
          { label: "Redo", action: () => execEditCommand("redo") },
          { type: "separator" },
          {
            label: "Cut",
            hint: "Ctrl+X",
            disabled: !hasSelection,
            action: () => execEditCommand("cut"),
          },
          {
            label: "Copy",
            hint: "Ctrl+C",
            disabled: !hasSelection,
            action: () => execEditCommand("copy"),
          },
          {
            label: "Paste",
            hint: "Ctrl+V",
            action: () => execEditCommand("paste"),
          },
          {
            label: "Select All",
            hint: "Ctrl+A",
            action: () => execEditCommand("selectAll"),
          },
          { type: "separator" },
          {
            label: "Format Document",
            action: () => runMonacoAction("editor.action.formatDocument"),
          },
          {
            label: "Toggle Line Comment",
            action: () => runMonacoAction("editor.action.commentLine"),
          },
          {
            label: "Toggle Block Comment",
            action: () => runMonacoAction("editor.action.blockComment"),
          },
          {
            label: "Duplicate Line",
            action: () => runMonacoAction("editor.action.copyLinesDownAction"),
          },
          {
            label: "Move Line Up",
            action: () => runMonacoAction("editor.action.moveLinesUpAction"),
          },
          {
            label: "Move Line Down",
            action: () => runMonacoAction("editor.action.moveLinesDownAction"),
          },
          { type: "separator" },
          {
            label: "Go to Line",
            hint: "Ctrl+G",
            action: () => runMonacoAction("editor.action.gotoLine"),
          },
          {
            label: "Command Palette",
            hint: "Ctrl+Shift+P",
            action: () => runMonacoAction("editor.action.quickCommand"),
          },
          {
            label: "Find",
            hint: "Ctrl+F",
            action: () => showFindReplacePanel(false),
          },
          {
            label: "Replace",
            hint: "Ctrl+H",
            action: () => showFindReplacePanel(true),
          },
        ]);

        return;
      }

      // TAB
      if (tabItem) {
        showContextMenu(e.clientX, e.clientY, [
          {
            label: "Save",
            hint: "Ctrl+S",
            action: () => saveCurrent({ saveAs: false }),
            disabled: !currentFilePath,
          },
          {
            label: "Close",
            action: () => closeCurrentFile(),
          },
          { type: "separator" },
          {
            label: "Reveal in Explorer",
            action: () =>
              currentFilePath && shell?.showItemInFolder(currentFilePath),
            disabled: !currentFilePath,
          },
          {
            label: "Copy Path",
            action: () => currentFilePath && copyToClipboard(currentFilePath),
            disabled: !currentFilePath,
          },
        ]);
        return;
      }

      // PREVIEW
      const inPreview = !!target?.closest?.("#previewPane");

      if (inPreview && currentFilePath) {
        showContextMenu(e.clientX, e.clientY, [
          {
            label: "Open Externally",
            action: () => shell?.openPath(currentFilePath),
          },
          {
            label: "Reveal in Explorer",
            action: () => shell?.showItemInFolder(currentFilePath),
          },
          {
            label: "Copy Path",
            action: () => copyToClipboard(currentFilePath),
          },
        ]);
        return;
      }

      // TERMINAL
      const inTerminal = !!target?.closest?.("#terminalPane");

      if (inTerminal) {
        showContextMenu(e.clientX, e.clientY, [
          {
            label: "Copy",
            action: () => document.execCommand("copy"),
          },
          {
            label: "Paste",
            action: () => document.execCommand("paste"),
          },
          {
            label: "Select All",
            action: () => {
              terminalOutput?.focus();
              document.execCommand("selectAll");
            },
          },
          {
            label: "Clear Terminal",
            action: () => {
              if (terminalOutput) terminalOutput.textContent = "";
            },
          },
          { type: "separator" },
          {
            label: "Copy Working Directory",
            action: () => copyToClipboard(terminalWorkingDir),
          },
        ]);
        return;
      }

      // DEFAULT
      showContextMenu(e.clientX, e.clientY, [
        {
          label: "Reload",
          action: () =>
            ipcRenderer.send("window-reload", {
              force: false,
            }),
        },
        {
          label: "Toggle DevTools",
          action: () => ipcRenderer.send("window-toggle-devtools"),
        },
      ]);
    } catch (err) {
      console.error("Context menu error:", err);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeFileMenu();
    }
  });
}
if (!isBlocksMode && (!window.PLUGExplorer || window.PLUGExplorer.isEmbed)) {
  const fileInput = document.getElementById("projectFileInput");

  fileInput.accept = ".plugpy";

  function savePythonProject() {
    if (!editor) return;

    const blob = new Blob([editor.getValue()], {
      type: "text/plain;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "main.plugpy";
    link.click();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  document.getElementById("saveProject").addEventListener("click", (event) => {
    event.preventDefault();
    savePythonProject();
  });

  document.getElementById("openProject").addEventListener("click", (event) => {
    event.preventDefault();
    fileInput.click();
  });

  fileInput.addEventListener("change", async () => {
    const file = fileInput.files[0];

    if (!file || !editor) return;

    try {
      if (!file.name.toLowerCase().endsWith(".plugpy")) {
        throw new Error("Invalid PLUG Python project.");
      }

      editor.setValue(await file.text());
    } catch (error) {
      alert(error.message);
    } finally {
      fileInput.value = "";
    }
  });

  document.addEventListener("keydown", (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
      event.preventDefault();
      savePythonProject();
    }
  });
}
/* =========================================
   PLUGCode — Collapsible Python Output
========================================= */

(() => {
  function initializeConsole() {
    const workspace = document.querySelector(".python-workspace");

    const hideButton = document.getElementById("hideConsole");

    const toggleButton = document.getElementById("toggleConsole");

    // Do not execute on Blockly.
    if (!workspace || !hideButton || !toggleButton) {
      return;
    }

    function setConsoleVisible(visible) {
      workspace.classList.toggle("console-hidden", !visible);

      toggleButton.setAttribute("aria-expanded", String(visible));
    }

    hideButton.addEventListener("click", () => {
      setConsoleVisible(false);
    });

    toggleButton.addEventListener("click", () => {
      const hidden = workspace.classList.contains("console-hidden");

      setConsoleVisible(hidden);
    });

    setConsoleVisible(true);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initializeConsole, {
      once: true,
    });
  } else {
    initializeConsole();
  }
})();
