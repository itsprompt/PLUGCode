(() => {
  "use strict";

  const HUB_KEY = "plugcode.hub.projects.v1";
  const MAX_STEPS = 10000;

  const CATEGORY_ICONS = {
    Basic: { icon: "▦", color: "#2563eb" },
    Logic: { icon: "↔", color: "#0891b2" },
    Loops: { icon: "↻", color: "#16a34a" },
    Math: { icon: "∑", color: "#9333ea" },
    Text: { icon: "Aa", color: "#db2777" },
    Lists: { icon: "▤", color: "#ea580c" },
    Variables: { icon: "x", color: "#dc2626" },
    "PLUG Robot": { icon: "⚙", color: "#2563eb" },
    "BBC micro:bit": { icon: "▦", color: "#059669" },
    "Arduino Uno": { icon: "⌁", color: "#0284c7" },
    ESP32: { icon: "◈", color: "#7c3aed" },
    "Raspberry Pi Pico": { icon: "◉", color: "#db2777" },
  };

  const BOARDS = {
    plug: {
      name: "PLUG Robot",
      color: "#2563eb",
      blocks: [
        { kind: "block", type: "plug_motor_spin" },
        { kind: "block", type: "plug_motor_stop" },
        { kind: "block", type: "plug_led" },
        { kind: "block", type: "plug_wait" },
        { kind: "block", type: "plug_serial" },
      ],
    },
    microbit: {
      name: "BBC micro:bit",
      color: "#059669",
      blocks: [
        { kind: "block", type: "microbit_show_string" },
        { kind: "block", type: "microbit_show_icon" },
        { kind: "block", type: "microbit_pin_write" },
        { kind: "block", type: "microbit_pause" },
      ],
    },
    arduino: {
      name: "Arduino Uno",
      color: "#0284c7",
      blocks: [
        { kind: "block", type: "arduino_digital_write" },
        { kind: "block", type: "arduino_analog_write" },
        { kind: "block", type: "arduino_delay" },
        { kind: "block", type: "arduino_serial" },
      ],
    },
    esp32: {
      name: "ESP32",
      color: "#7c3aed",
      blocks: [
        { kind: "block", type: "esp32_digital_write" },
        { kind: "block", type: "esp32_pwm" },
        { kind: "block", type: "esp32_delay" },
      ],
    },
    pico: {
      name: "Raspberry Pi Pico",
      color: "#db2777",
      blocks: [
        { kind: "block", type: "pico_led" },
        { kind: "block", type: "pico_gpio" },
        { kind: "block", type: "pico_sleep" },
      ],
    },
  };

  function defineBlocks() {
    Blockly.defineBlocksWithJsonArray([
      { type: "plug_start", message0: "on start", nextStatement: null, colour: 210, hat: "cap" },
      { type: "plug_motor_spin", message0: "Motor %1 spin speed %2", args0: [{ type: "field_number", name: "PORT", value: 1 }, { type: "field_number", name: "SPEED", value: 60 }], previousStatement: null, nextStatement: null, colour: 220 },
      { type: "plug_motor_stop", message0: "Motor %1 stop", args0: [{ type: "field_number", name: "PORT", value: 1 }], previousStatement: null, nextStatement: null, colour: 220 },
      { type: "plug_led", message0: "LED %1 turn %2", args0: [{ type: "field_number", name: "PORT", value: 2 }, { type: "field_dropdown", name: "STATE", options: [["ON", "ON"], ["OFF", "OFF"]] }], previousStatement: null, nextStatement: null, colour: 220 },
      { type: "plug_wait", message0: "wait %1 seconds", args0: [{ type: "field_number", name: "SEC", value: 1 }], previousStatement: null, nextStatement: null, colour: 220 },
      { type: "plug_serial", message0: "Serial print %1", args0: [{ type: "input_value", name: "TEXT" }], previousStatement: null, nextStatement: null, colour: 220 },
      { type: "microbit_show_string", message0: "micro:bit show string %1", args0: [{ type: "field_input", name: "TEXT", text: "Hello!" }], previousStatement: null, nextStatement: null, colour: 160 },
      { type: "microbit_show_icon", message0: "micro:bit show icon %1", args0: [{ type: "field_dropdown", name: "ICON", options: [["Heart", "HEART"], ["Happy", "HAPPY"], ["Yes", "YES"], ["No", "NO"]] }], previousStatement: null, nextStatement: null, colour: 160 },
      { type: "microbit_pin_write", message0: "micro:bit pin %1 = %2", args0: [{ type: "field_dropdown", name: "PIN", options: [["P0", "P0"], ["P1", "P1"], ["P2", "P2"]] }, { type: "field_dropdown", name: "VAL", options: [["1", "1"], ["0", "0"]] }], previousStatement: null, nextStatement: null, colour: 160 },
      { type: "microbit_pause", message0: "micro:bit pause %1 ms", args0: [{ type: "field_number", name: "MS", value: 500 }], previousStatement: null, nextStatement: null, colour: 160 },
      { type: "arduino_digital_write", message0: "digitalWrite pin %1 = %2", args0: [{ type: "field_number", name: "PIN", value: 13 }, { type: "field_dropdown", name: "VAL", options: [["HIGH", "HIGH"], ["LOW", "LOW"]] }], previousStatement: null, nextStatement: null, colour: 200 },
      { type: "arduino_analog_write", message0: "analogWrite pin %1 value %2", args0: [{ type: "field_number", name: "PIN", value: 9 }, { type: "field_number", name: "VAL", value: 128 }], previousStatement: null, nextStatement: null, colour: 200 },
      { type: "arduino_delay", message0: "delay %1 ms", args0: [{ type: "field_number", name: "MS", value: 1000 }], previousStatement: null, nextStatement: null, colour: 200 },
      { type: "arduino_serial", message0: "Serial.println %1", args0: [{ type: "field_input", name: "TEXT", text: "Arduino ready" }], previousStatement: null, nextStatement: null, colour: 200 },
      { type: "esp32_digital_write", message0: "ESP32 GPIO %1 = %2", args0: [{ type: "field_number", name: "PIN", value: 2 }, { type: "field_dropdown", name: "VAL", options: [["HIGH", "HIGH"], ["LOW", "LOW"]] }], previousStatement: null, nextStatement: null, colour: 265 },
      { type: "esp32_pwm", message0: "ESP32 PWM GPIO %1 duty %2", args0: [{ type: "field_number", name: "PIN", value: 5 }, { type: "field_number", name: "VAL", value: 128 }], previousStatement: null, nextStatement: null, colour: 265 },
      { type: "esp32_delay", message0: "ESP32 delay %1 ms", args0: [{ type: "field_number", name: "MS", value: 500 }], previousStatement: null, nextStatement: null, colour: 265 },
      { type: "pico_led", message0: "Pico onboard LED %1", args0: [{ type: "field_dropdown", name: "STATE", options: [["ON", "ON"], ["OFF", "OFF"]] }], previousStatement: null, nextStatement: null, colour: 330 },
      { type: "pico_gpio", message0: "Pico GP%1 value %2", args0: [{ type: "field_number", name: "PIN", value: 15 }, { type: "field_dropdown", name: "VAL", options: [["1", "1"], ["0", "0"]] }], previousStatement: null, nextStatement: null, colour: 330 },
      { type: "pico_sleep", message0: "time.sleep %1 s", args0: [{ type: "field_number", name: "SEC", value: 0.5 }], previousStatement: null, nextStatement: null, colour: 330 },
    ]);
  }

  function buildToolbox(boardId) {
    const b = BOARDS[boardId] || BOARDS.plug;
    return {
      kind: "categoryToolbox",
      contents: [
        { kind: "category", name: "Basic", colour: "#2563eb", contents: [
          { kind: "block", type: "plug_start" },
          { kind: "block", type: "text_print", inputs: { TEXT: { shadow: { type: "text", fields: { TEXT: "Hello, world!" } } } } },
        ] },
        { kind: "category", name: b.name, colour: b.color, contents: b.blocks },
        { kind: "sep" },
        { kind: "category", name: "Logic", colour: "#0891b2", contents: [
          { kind: "block", type: "controls_if" },
          { kind: "block", type: "logic_compare" },
          { kind: "block", type: "logic_operation" },
          { kind: "block", type: "logic_negate" },
          { kind: "block", type: "logic_boolean" },
        ] },
        { kind: "category", name: "Loops", colour: "#16a34a", contents: [
          { kind: "block", type: "controls_repeat_ext", inputs: { TIMES: { shadow: { type: "math_number", fields: { NUM: 3 } } } } },
          { kind: "block", type: "controls_whileUntil" },
          { kind: "block", type: "controls_for" },
          { kind: "block", type: "controls_flow_statements" },
        ] },
        { kind: "category", name: "Math", colour: "#9333ea", contents: [
          { kind: "block", type: "math_number", fields: { NUM: 1 } },
          { kind: "block", type: "math_arithmetic" },
          { kind: "block", type: "math_modulo" },
          { kind: "block", type: "math_single" },
        ] },
        { kind: "category", name: "Text", colour: "#db2777", contents: [
          { kind: "block", type: "text", fields: { TEXT: "Hello!" } },
          { kind: "block", type: "text_join", inputs: {
            ADD0: { shadow: { type: "text", fields: { TEXT: "Hello, " } } },
            ADD1: { shadow: { type: "text", fields: { TEXT: "world!" } } },
          } },
          { kind: "block", type: "text_length", inputs: { VALUE: { shadow: { type: "text", fields: { TEXT: "Hello!" } } } } },
          { kind: "block", type: "text_print", inputs: { TEXT: { shadow: { type: "text", fields: { TEXT: "Hello, world!" } } } } },
        ] },
        { kind: "category", name: "Lists", colour: "#ea580c", contents: [
          { kind: "block", type: "lists_create_with" },
          { kind: "block", type: "lists_length" },
          { kind: "block", type: "lists_isEmpty" },
        ] },
        { kind: "category", name: "Variables", colour: "#dc2626", custom: "VARIABLE" },
      ],
    };
  }

  function decorateToolboxCategories() {
    blocklyHost
      .querySelectorAll(".blocklyToolboxCategory, .blocklyTreeRow")
      .forEach((row) => {
        const label = row.querySelector(
          ".blocklyToolboxCategoryLabel, .blocklyTreeLabel",
        );
        if (!label || label.querySelector(".plugcode-category-icon")) return;

        const category = CATEGORY_ICONS[label.textContent.trim()];
        if (!category) return;

        row.style.setProperty("--category-color", category.color);
        const icon = document.createElement("span");
        icon.className = "plugcode-category-icon";
        icon.setAttribute("aria-hidden", "true");
        icon.textContent = category.icon;
        label.prepend(icon);
      });
  }

  // ---------- Real Block-to-Code Converter ----------
  function exprToCode(block, lang) {
    if (!block) return lang === "python" ? '""' : '""';
    switch (block.type) {
      case "math_number": return String(block.getFieldValue("NUM"));
      case "text": return JSON.stringify(String(block.getFieldValue("TEXT") ?? ""));
      case "logic_boolean": {
        const t = block.getFieldValue("BOOL") === "TRUE";
        return lang === "python" ? (t ? "True" : "False") : (t ? "true" : "false");
      }
      case "variables_get": {
        const m = workspace.getVariableById(block.getFieldValue("VAR"));
        return m ? m.name : "x";
      }
      case "math_arithmetic": {
        const a = exprToCode(block.getInputTargetBlock("A"), lang);
        const b = exprToCode(block.getInputTargetBlock("B"), lang);
        const opMap = { ADD: "+", MINUS: "-", MULTIPLY: "*", DIVIDE: "/", POWER: "**" };
        return `(${a} ${opMap[block.getFieldValue("OP")] || "+"} ${b})`;
      }
      case "math_modulo":
        return `(${exprToCode(block.getInputTargetBlock("DIVIDEND"), lang)} % ${exprToCode(block.getInputTargetBlock("DIVISOR"), lang)})`;
      case "math_single": {
        const value = exprToCode(block.getInputTargetBlock("NUM"), lang);
        const op = block.getFieldValue("OP");
        const functions = {
          ABS: "abs",
          ROOT: "sqrt",
          LN: "log",
          LOG10: "log10",
          ROUND: "round",
          ROUNDUP: "ceil",
          ROUNDDOWN: "floor",
        };
        if (op === "NEG") return `(-${value})`;
        if (op === "SIN" || op === "COS" || op === "TAN") {
          const functionName = op.toLowerCase();
          return lang === "python"
            ? `math.${functionName}(math.radians(${value}))`
            : `Math.${functionName}(${value} * Math.PI / 180)`;
        }
        const functionName = functions[op];
        if (!functionName) return value;
        if (lang === "python") {
          if (functionName === "abs" || functionName === "round") return `${functionName}(${value})`;
          return `math.${functionName}(${value})`;
        }
        return `Math.${functionName}(${value})`;
      }
      case "text_join": {
        const values = block.inputList
          .filter((input) => /^ADD\d+$/.test(input.name))
          .map((input) => exprToCode(block.getInputTargetBlock(input.name), lang));
        return lang === "python"
          ? `(${values.map((value) => `str(${value})`).join(" + ") || '""'})`
          : `(${values.join(" + ") || '""'})`;
      }
      case "text_length": {
        const value = exprToCode(block.getInputTargetBlock("VALUE"), lang);
        return lang === "python" ? `len(${value})` : `(${value}).length`;
      }
      case "lists_create_with": {
        const values = block.inputList
          .filter((input) => /^ADD\d+$/.test(input.name))
          .map((input) => exprToCode(block.getInputTargetBlock(input.name), lang));
        return `[${values.join(", ")}]`;
      }
      case "lists_length": {
        const value = exprToCode(block.getInputTargetBlock("VALUE"), lang);
        return lang === "python" ? `len(${value})` : `(${value}).length`;
      }
      case "lists_isEmpty": {
        const value = exprToCode(block.getInputTargetBlock("VALUE"), lang);
        return lang === "python" ? `(len(${value}) == 0)` : `((${value}).length === 0)`;
      }
      case "logic_compare": {
        const a = exprToCode(block.getInputTargetBlock("A"), lang);
        const b = exprToCode(block.getInputTargetBlock("B"), lang);
        const opMap = { EQ: "==", NEQ: "!=", LT: "<", LTE: "<=", GT: ">", GTE: ">=" };
        return `(${a} ${opMap[block.getFieldValue("OP")] || "=="} ${b})`;
      }
      case "logic_operation": {
        const a = exprToCode(block.getInputTargetBlock("A"), lang);
        const b = exprToCode(block.getInputTargetBlock("B"), lang);
        const op = block.getFieldValue("OP") === "AND" ? "&&" : "||";
        return lang === "python"
          ? `(${a} ${op === "&&" ? "and" : "or"} ${b})`
          : `(${a} ${op} ${b})`;
      }
      case "logic_negate":
        return lang === "python"
          ? `(not ${exprToCode(block.getInputTargetBlock("BOOL"), lang)})`
          : `(!${exprToCode(block.getInputTargetBlock("BOOL"), lang)})`;
      default: return "0";
    }
  }

  function blocksToCode(startBlock, lang, indent = "") {
    const out = [];
    let b = startBlock;
    while (b) {
      const semi = lang === "javascript" ? ";" : "";
      switch (b.type) {
        case "text_print": {
          const v = exprToCode(b.getInputTargetBlock("TEXT"), lang);
          out.push(`${indent}${lang === "python" ? `print(${v})` : `console.log(${v});`}`);
          break;
        }
        case "variables_set": {
          const m = workspace.getVariableById(b.getFieldValue("VAR"));
          const name = m ? m.name : "x";
          const v = exprToCode(b.getInputTargetBlock("VALUE"), lang);
          out.push(`${indent}${lang === "javascript" ? `let ${name} = ${v};` : `${name} = ${v}`}`);
          break;
        }
        case "math_change": {
          const m = workspace.getVariableById(b.getFieldValue("VAR"));
          const name = m ? m.name : "x";
          const d = exprToCode(b.getInputTargetBlock("DELTA"), lang);
          out.push(`${indent}${name} += ${d}${semi}`);
          break;
        }
        case "controls_repeat_ext": {
          const n = exprToCode(b.getInputTargetBlock("TIMES"), lang);
          const body = blocksToCode(b.getInputTargetBlock("DO"), lang, indent + "  ");
          if (lang === "python") {
            out.push(`${indent}for _ in range(${n}):\n${body || indent + "  pass"}`);
          } else {
            out.push(`${indent}for (let i = 0; i < ${n}; i++) {\n${body}\n${indent}}`);
          }
          break;
        }
        case "controls_if": {
          const branches = [];
          let index = 0;
          while (b.getInput(`IF${index}`)) {
            branches.push({
              condition: exprToCode(b.getInputTargetBlock(`IF${index}`), lang),
              body: blocksToCode(b.getInputTargetBlock(`DO${index}`), lang, indent + "  "),
            });
            index++;
          }
          const otherwise = b.getInput("ELSE")
            ? blocksToCode(b.getInputTargetBlock("ELSE"), lang, indent + "  ")
            : "";
          if (lang === "python") {
            const lines = branches.map((branch, branchIndex) =>
              `${indent}${branchIndex === 0 ? "if" : "elif"} ${branch.condition}:\n${branch.body || indent + "  pass"}`,
            );
            if (b.getInput("ELSE")) lines.push(`${indent}else:\n${otherwise || indent + "  pass"}`);
            out.push(lines.join("\n"));
          } else {
            const lines = branches.map((branch, branchIndex) =>
              `${indent}${branchIndex === 0 ? "if" : "else if"} (${branch.condition}) {\n${branch.body}\n${indent}}`,
            );
            if (b.getInput("ELSE")) lines.push(`${indent}else {\n${otherwise}\n${indent}}`);
            out.push(lines.join(" "));
          }
          break;
        }
        case "controls_whileUntil": {
          const condition = exprToCode(b.getInputTargetBlock("BOOL"), lang);
          const until = b.getFieldValue("MODE") === "UNTIL";
          const test = until
            ? (lang === "python" ? `not (${condition})` : `!(${condition})`)
            : condition;
          const body = blocksToCode(b.getInputTargetBlock("DO"), lang, indent + "  ");
          out.push(lang === "python"
            ? `${indent}while ${test}:\n${body || indent + "  pass"}`
            : `${indent}while (${test}) {\n${body}\n${indent}}`);
          break;
        }
        case "controls_for": {
          const variable = workspace.getVariableById(b.getFieldValue("VAR"))?.name || "i";
          const from = exprToCode(b.getInputTargetBlock("FROM"), lang);
          const to = exprToCode(b.getInputTargetBlock("TO"), lang);
          const by = exprToCode(b.getInputTargetBlock("BY"), lang);
          const body = blocksToCode(b.getInputTargetBlock("DO"), lang, indent + "  ");
          out.push(lang === "python"
            ? `${indent}for ${variable} in range(int(${from}), int(${to}) + (1 if ${by} > 0 else -1), int(${by})):\n${body || indent + "  pass"}`
            : `${indent}for (let ${variable} = ${from}; ${by} > 0 ? ${variable} <= ${to} : ${variable} >= ${to}; ${variable} += ${by}) {\n${body}\n${indent}}`);
          break;
        }
        case "controls_flow_statements":
          out.push(`${indent}${b.getFieldValue("FLOW") === "BREAK" ? "break" : "continue"}${semi}`);
          break;
        case "plug_motor_spin":
          out.push(`${indent}Motor(${b.getFieldValue("PORT")}).spin(${b.getFieldValue("SPEED")})${semi}`);
          break;
        case "plug_motor_stop":
          out.push(`${indent}Motor(${b.getFieldValue("PORT")}).stop()${semi}`);
          break;
        case "plug_led":
          out.push(`${indent}LED(${b.getFieldValue("PORT")}).${b.getFieldValue("STATE") === "ON" ? "on" : "off"}()${semi}`);
          break;
        case "plug_wait":
          out.push(`${indent}wait(${b.getFieldValue("SEC")})${semi}`);
          break;
        case "plug_serial":
          out.push(`${indent}Serial(${exprToCode(b.getInputTargetBlock("TEXT"), lang)})${semi}`);
          break;
        case "microbit_show_string":
          out.push(`${indent}showString(${JSON.stringify(b.getFieldValue("TEXT"))})${semi}`);
          break;
        case "microbit_show_icon":
          out.push(`${indent}showIcon("${b.getFieldValue("ICON")}")${semi}`);
          break;
        case "arduino_digital_write":
          out.push(`${indent}digitalWrite(${b.getFieldValue("PIN")}, "${b.getFieldValue("VAL")}")${semi}`);
          break;
        case "pico_led":
          out.push(`${indent}${b.getFieldValue("STATE") === "ON" ? "ledOn" : "ledOff"}()${semi}`);
          break;
      }
      b = b.getNextBlock();
    }
    return out.join("\n");
  }

  function generateCode(lang) {
    const code = workspace.getTopBlocks(true)
      .map((block) => blocksToCode(block, lang))
      .filter(Boolean)
      .join("\n");
    if (lang === "python" && /\bmath\./.test(code)) return `import math\n${code}`;
    return code;
  }

  function createStarterProgram() {
    if (workspace.getAllBlocks(false).length > 0) return;

    const start = workspace.newBlock("plug_start");
    const print = workspace.newBlock("text_print");
    const message = workspace.newBlock("text");
    message.setFieldValue("Hello, robot!", "TEXT");
    start.nextConnection.connect(print.previousConnection);
    print.getInput("TEXT").connection.connect(message.outputConnection);

    for (const block of [start, print, message]) block.initSvg();
    start.render();
    start.moveBy(36, 36);
  }

  // ---------- State & DOM ----------
  let currentLang = "blocks";
  let currentBoard = "plug";
  let currentProjectId = new URLSearchParams(location.search).get("project") || "";
  let workspace = null;
  let monacoEditor = null;
  let stopRequested = false;

  const blocklyHost = document.getElementById("blocklyHost");
  const monacoHost = document.getElementById("monacoHost");
  const simuFrame = document.getElementById("simuFrame");
  const consolePanel = document.getElementById("consolePanel");
  const outputEl = document.getElementById("output");
  const statusEl = document.getElementById("status");
  const footerInfo = document.getElementById("footerInfo");
  const boardPickerBtn = document.getElementById("boardPickerBtn");
  const boardPickerDialog = document.getElementById("boardPickerDialog");
  const projectSwitcher = document.getElementById("projectSwitcher");
  const liveCodePanel = document.getElementById("liveCodePanel");
  const liveCodeOutput = document.getElementById("liveCodeOutput");
  const toggleCodePreview = document.getElementById("toggleCodePreview");
  let previewLanguage = "javascript";

  function sendSimu(event, payload = {}) {
    simuFrame?.contentWindow?.postMessage({ type: "plug-simu", event, ...payload }, location.origin);
  }

  function appendOutput(text, isError = false) {
    const div = document.createElement("div");
    div.style.color = isError ? "var(--error)" : "inherit";
    div.textContent = text;
    outputEl.appendChild(div);
    outputEl.scrollTop = outputEl.scrollHeight;
  }

  function loadProjects() {
    try { return JSON.parse(localStorage.getItem(HUB_KEY) || "[]"); } catch { return []; }
  }

  function populateProjectSwitcher() {
    const list = loadProjects();
    projectSwitcher.innerHTML = "";
    if (list.length === 0) {
      const opt = document.createElement("option");
      opt.textContent = "Untitled Project";
      projectSwitcher.appendChild(opt);
      return;
    }
    for (const p of list) {
      const opt = document.createElement("option");
      opt.value = p.id;
      opt.textContent = `${p.name} (${p.language})`;
      if (p.id === currentProjectId) opt.selected = true;
      projectSwitcher.appendChild(opt);
    }
  }

  projectSwitcher.addEventListener("change", () => {
    const p = loadProjects().find((x) => x.id === projectSwitcher.value);
    if (!p) return;
    currentProjectId = p.id;
    applyBoard(p.board || "plug");
    switchLanguage(p.language || "blocks", false);
  });

  function applyBoard(boardId) {
    currentBoard = BOARDS[boardId] ? boardId : "plug";
    boardPickerBtn.textContent = `Board: ${BOARDS[currentBoard].name}`;
    footerInfo.textContent = `${currentLang} • ${BOARDS[currentBoard].name}`;
    sendSimu("setBoard", { board: currentBoard });
    workspace?.updateToolbox(buildToolbox(currentBoard));
    decorateToolboxCategories();
  }

  function switchLanguage(targetLang, convertFromBlocks = true) {
    if (currentLang === "blocks" && targetLang !== "blocks" && convertFromBlocks && workspace) {
      if (monacoEditor) {
        monaco.editor.setModelLanguage(monacoEditor.getModel(), targetLang);
        monacoEditor.setValue(generateCode(targetLang) || (targetLang === "python" ? "# Ready\n" : "// Ready\n"));
      }
    } else if (monacoEditor && targetLang !== "blocks") {
      monaco.editor.setModelLanguage(monacoEditor.getModel(), targetLang);
    }

    currentLang = targetLang;
    document.querySelectorAll(".lang-tab").forEach((t) => {
      t.classList.toggle("active", t.getAttribute("data-lang") === targetLang);
    });

    blocklyHost.hidden = targetLang !== "blocks";
    monacoHost.hidden = targetLang === "blocks";
    toggleCodePreview.disabled = targetLang !== "blocks";
    if (targetLang !== "blocks") {
      liveCodePanel.hidden = true;
      toggleCodePreview.setAttribute("aria-expanded", "false");
    } else {
      updateLiveCodePreview();
    }
    if (targetLang === "blocks") Blockly.svgResize(workspace);
    footerInfo.textContent = `${currentLang} • ${BOARDS[currentBoard].name}`;
  }

  function updateLiveCodePreview() {
    const code = generateCode(previewLanguage);
    liveCodeOutput.textContent = code || (previewLanguage === "python" ? "# Add a block to get started" : "// Add a block to get started");
  }

  document.querySelectorAll(".lang-tab").forEach((tab) => {
    tab.addEventListener("click", () => switchLanguage(tab.getAttribute("data-lang"), true));
  });

  document.getElementById("toggleConsole").addEventListener("click", () => {
    consolePanel.hidden = !consolePanel.hidden;
  });
  document.getElementById("hideConsole").addEventListener("click", () => (consolePanel.hidden = true));
  document.getElementById("clearConsole").addEventListener("click", () => (outputEl.innerHTML = ""));
  toggleCodePreview.addEventListener("click", () => {
    liveCodePanel.hidden = !liveCodePanel.hidden;
    toggleCodePreview.setAttribute("aria-expanded", String(!liveCodePanel.hidden));
    if (!liveCodePanel.hidden) updateLiveCodePreview();
  });
  document.getElementById("closeCodePreview").addEventListener("click", () => {
    liveCodePanel.hidden = true;
    toggleCodePreview.setAttribute("aria-expanded", "false");
  });
  document.querySelectorAll("[data-preview-language]").forEach((button) => {
    button.addEventListener("click", () => {
      previewLanguage = button.getAttribute("data-preview-language");
      document.querySelectorAll("[data-preview-language]").forEach((option) => {
        option.setAttribute("aria-pressed", String(option === button));
      });
      updateLiveCodePreview();
    });
  });

  boardPickerBtn.addEventListener("click", () => boardPickerDialog.showModal());
  document.getElementById("closeBoardPicker").addEventListener("click", () => boardPickerDialog.close());
  boardPickerDialog.querySelectorAll("[data-board]").forEach((c) => {
    c.addEventListener("click", () => {
      applyBoard(c.getAttribute("data-board"));
      boardPickerDialog.close();
    });
  });

  // ---------- Run ----------
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  function evalBlockVal(block, env) {
    if (!block) return undefined;
    if (block.type === "math_number") return Number(block.getFieldValue("NUM"));
    if (block.type === "text") return String(block.getFieldValue("TEXT") ?? "");
    if (block.type === "logic_boolean") return block.getFieldValue("BOOL") === "TRUE";
    if (block.type === "variables_get") {
      const m = workspace.getVariableById(block.getFieldValue("VAR"));
      return env[m ? m.name : "x"];
    }
    if (block.type === "math_arithmetic") {
      const a = Number(evalBlockVal(block.getInputTargetBlock("A"), env) ?? 0);
      const b = Number(evalBlockVal(block.getInputTargetBlock("B"), env) ?? 0);
      switch (block.getFieldValue("OP")) {
        case "MINUS": return a - b;
        case "MULTIPLY": return a * b;
        case "DIVIDE": return a / b;
        case "POWER": return a ** b;
        default: return a + b;
      }
    }
    if (block.type === "math_modulo") {
      return Number(evalBlockVal(block.getInputTargetBlock("DIVIDEND"), env) ?? 0) %
        Number(evalBlockVal(block.getInputTargetBlock("DIVISOR"), env) ?? 1);
    }
    if (block.type === "math_single") {
      const value = Number(evalBlockVal(block.getInputTargetBlock("NUM"), env) ?? 0);
      switch (block.getFieldValue("OP")) {
        case "ABS": return Math.abs(value);
        case "ROOT": return Math.sqrt(value);
        case "LN": return Math.log(value);
        case "LOG10": return Math.log10(value);
        case "ROUND": return Math.round(value);
        case "ROUNDUP": return Math.ceil(value);
        case "ROUNDDOWN": return Math.floor(value);
        case "NEG": return -value;
        case "SIN": return Math.sin(value * Math.PI / 180);
        case "COS": return Math.cos(value * Math.PI / 180);
        case "TAN": return Math.tan(value * Math.PI / 180);
        default: return value;
      }
    }
    if (block.type === "logic_compare") {
      const a = evalBlockVal(block.getInputTargetBlock("A"), env);
      const b = evalBlockVal(block.getInputTargetBlock("B"), env);
      switch (block.getFieldValue("OP")) {
        case "NEQ": return a !== b;
        case "LT": return a < b;
        case "LTE": return a <= b;
        case "GT": return a > b;
        case "GTE": return a >= b;
        default: return a === b;
      }
    }
    if (block.type === "logic_operation") {
      const a = Boolean(evalBlockVal(block.getInputTargetBlock("A"), env));
      const b = Boolean(evalBlockVal(block.getInputTargetBlock("B"), env));
      return block.getFieldValue("OP") === "AND" ? a && b : a || b;
    }
    if (block.type === "logic_negate") return !evalBlockVal(block.getInputTargetBlock("BOOL"), env);
    if (block.type === "text_join") {
      return block.inputList
        .filter((input) => /^ADD\d+$/.test(input.name))
        .map((input) => evalBlockVal(block.getInputTargetBlock(input.name), env) ?? "")
        .join("");
    }
    if (block.type === "text_length") {
      return String(evalBlockVal(block.getInputTargetBlock("VALUE"), env) ?? "").length;
    }
    if (block.type === "lists_create_with") {
      return block.inputList
        .filter((input) => /^ADD\d+$/.test(input.name))
        .map((input) => evalBlockVal(block.getInputTargetBlock(input.name), env));
    }
    if (block.type === "lists_length" || block.type === "lists_isEmpty") {
      const value = evalBlockVal(block.getInputTargetBlock("VALUE"), env) ?? [];
      return block.type === "lists_isEmpty" ? value.length === 0 : value.length;
    }
    return undefined;
  }

  async function execBlockChain(start, env, state) {
    let b = start;
    while (b && !stopRequested) {
      if (++state.steps > MAX_STEPS) throw new Error("Step limit exceeded");
      if (b.type === "text_print") appendOutput(String(evalBlockVal(b.getInputTargetBlock("TEXT"), env) ?? ""));
      else if (b.type === "variables_set") {
        const variable = workspace.getVariableById(b.getFieldValue("VAR"));
        env[variable ? variable.name : "x"] = evalBlockVal(b.getInputTargetBlock("VALUE"), env);
      } else if (b.type === "math_change") {
        const variable = workspace.getVariableById(b.getFieldValue("VAR"));
        const name = variable ? variable.name : "x";
        env[name] = Number(env[name] ?? 0) + Number(evalBlockVal(b.getInputTargetBlock("DELTA"), env) ?? 0);
      }
      else if (b.type === "plug_motor_spin") sendSimu("motor", { port: Number(b.getFieldValue("PORT")), speed: Number(b.getFieldValue("SPEED")) });
      else if (b.type === "plug_motor_stop") sendSimu("motor", { port: Number(b.getFieldValue("PORT")), speed: 0 });
      else if (b.type === "plug_led") sendSimu("led", { port: Number(b.getFieldValue("PORT")), enabled: b.getFieldValue("STATE") === "ON" });
      else if (b.type === "plug_wait") await sleep(Math.min(Number(b.getFieldValue("SEC")) * 1000, 5000));
      else if (b.type === "microbit_show_string") sendSimu("microbitText", { text: b.getFieldValue("TEXT") });
      else if (b.type === "microbit_show_icon") sendSimu("microbitIcon", { icon: b.getFieldValue("ICON") });
      else if (b.type === "arduino_digital_write") sendSimu("pin", { pin: b.getFieldValue("PIN"), value: b.getFieldValue("VAL") });
      else if (b.type === "pico_led") sendSimu("picoLed", { enabled: b.getFieldValue("STATE") === "ON" });
      else if (b.type === "controls_repeat_ext") {
        const n = Number(evalBlockVal(b.getInputTargetBlock("TIMES"), env) ?? 0);
        for (let i = 0; i < Math.min(n, MAX_STEPS); i++) {
          const flow = await execBlockChain(b.getInputTargetBlock("DO"), env, state);
          if (flow === "break") break;
        }
      } else if (b.type === "controls_if") {
        let branch = 0;
        let ranBranch = false;
        while (b.getInput(`IF${branch}`)) {
          if (evalBlockVal(b.getInputTargetBlock(`IF${branch}`), env)) {
            const flow = await execBlockChain(b.getInputTargetBlock(`DO${branch}`), env, state);
            if (flow) return flow;
            ranBranch = true;
            break;
          }
          branch++;
        }
        if (!ranBranch && b.getInput("ELSE")) {
          const flow = await execBlockChain(b.getInputTargetBlock("ELSE"), env, state);
          if (flow) return flow;
        }
      } else if (b.type === "controls_for") {
        const variable = workspace.getVariableById(b.getFieldValue("VAR"));
        const name = variable ? variable.name : "i";
        const from = Number(evalBlockVal(b.getInputTargetBlock("FROM"), env) ?? 0);
        const to = Number(evalBlockVal(b.getInputTargetBlock("TO"), env) ?? 0);
        const by = Number(evalBlockVal(b.getInputTargetBlock("BY"), env) ?? 1);
        if (by === 0) throw new Error("A counting loop step cannot be zero");
        for (let value = from, count = 0; (by > 0 ? value <= to : value >= to) && count < MAX_STEPS; value += by, count++) {
          env[name] = value;
          const flow = await execBlockChain(b.getInputTargetBlock("DO"), env, state);
          if (flow === "break") break;
        }
      } else if (b.type === "controls_whileUntil") {
        const until = b.getFieldValue("MODE") === "UNTIL";
        while (!stopRequested && state.steps < MAX_STEPS) {
          const condition = Boolean(evalBlockVal(b.getInputTargetBlock("BOOL"), env));
          if (until ? condition : !condition) break;
          if (++state.steps > MAX_STEPS) throw new Error("Step limit exceeded");
          const flow = await execBlockChain(b.getInputTargetBlock("DO"), env, state);
          if (flow === "break") break;
        }
      } else if (b.type === "controls_flow_statements") {
        return b.getFieldValue("FLOW") === "BREAK" ? "break" : "continue";
      }
      b = b.getNextBlock();
    }
  }

  document.getElementById("runBtn").addEventListener("click", async () => {
    outputEl.innerHTML = "";
    stopRequested = false;
    statusEl.textContent = "Running...";
    try {
      if (currentLang === "blocks") {
        const env = {}, state = { steps: 0 };
        for (const top of workspace.getTopBlocks(true)) await execBlockChain(top, env, state);
      } else if (monacoEditor) {
        const api = {
          Motor: (p) => ({ spin: (s) => sendSimu("motor", { port: p, speed: s }), stop: () => sendSimu("motor", { port: p, speed: 0 }) }),
          LED: (p) => ({ on: () => sendSimu("led", { port: p, enabled: true }), off: () => sendSimu("led", { port: p, enabled: false }) }),
          wait: () => {},
          Serial: (m) => appendOutput(String(m)),
          showString: (t) => sendSimu("microbitText", { text: t }),
          showIcon: (i) => sendSimu("microbitIcon", { icon: i }),
          digitalWrite: (p, v) => sendSimu("pin", { pin: p, value: v }),
          ledOn: () => sendSimu("picoLed", { enabled: true }),
          ledOff: () => sendSimu("picoLed", { enabled: false }),
          print: (...a) => appendOutput(a.join(" ")),
          console: { log: (...a) => appendOutput(a.join(" ")) },
        };
        new Function(...Object.keys(api), monacoEditor.getValue())(...Object.values(api));
      }
      statusEl.textContent = "Finished";
    } catch (e) {
      appendOutput(`Error: ${e.message}`, true);
      statusEl.textContent = "Error";
    }
  });

  document.getElementById("stopBtn").addEventListener("click", () => {
    stopRequested = true;
    sendSimu("stop");
    statusEl.textContent = "Stopped";
  });

  // ---------- Init ----------
  defineBlocks();
  workspace = Blockly.inject("blocklyHost", {
    renderer: "zelos",
    toolbox: buildToolbox(currentBoard),
    grid: { spacing: 20, length: 3, colour: "#cbd5e1", snap: true },
    zoom: { controls: true, wheel: true, startScale: 0.9 },
    trashcan: true,
  });
  createStarterProgram();
  workspace.addChangeListener((event) => {
    if (event.type !== Blockly.Events.UI) updateLiveCodePreview();
  });
  const toolboxObserver = new MutationObserver(decorateToolboxCategories);
  const toolboxElement = blocklyHost.querySelector(".blocklyToolboxDiv") || blocklyHost;
  toolboxObserver.observe(toolboxElement, { childList: true, subtree: true });
  decorateToolboxCategories();

  require.config({ paths: { vs: "https://cdn.jsdelivr.net/npm/monaco-editor@0.52.2/min/vs" } });
  require(["vs/editor/editor.main"], () => {
    monacoEditor = monaco.editor.create(monacoHost, {
      value: "// Ready\n",
      language: "javascript",
      theme: "vs",
      automaticLayout: true,
      minimap: { enabled: false },
      fontSize: 14,
    });
  });

  populateProjectSwitcher();
  simuFrame.addEventListener("load", () => sendSimu("setBoard", { board: currentBoard }));
  applyBoard(currentBoard);
})();
