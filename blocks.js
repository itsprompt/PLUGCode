// ==================================================
// PLUGCODE BLOCKS
// ==================================================
(() => {
  const blockColors = {
    motors: "#0051FF",
    leds: "#006E28",
    serial: "#8800FF",
    control: "#996600",
    events: "#ffb700",
    logic: "#007D96",
    math: "#C2185B",
    text: "#5145CD",
    variables: "#B54420",
    functions: "#C62828",
    controller: "#007D70",
    metadata: "#54616E",
  };

  const generator = python.pythonGenerator;
  const Order = python.Order;

  // Prevent generated variable names from conflicting
  // with PLUG runtime commands.

  generator.addReservedWords(
    "plug,Motor,LED,Serial,wait,Controller,controllerWait",
  );

  // ==================================================
  // BLOCK DEFINITION HELPERS
  // ==================================================

  function portField(value = 1) {
    return {
      type: "field_number",
      name: "PORT",
      value,
    };
  }

  function valueInput(name, check) {
    return {
      type: "input_value",
      name,
      ...(check ? { check } : {}),
    };
  }

  function statementBlock(type, message, args, color, tooltip) {
    return {
      type,
      message0: message,
      args0: args,
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      colour: color,
      tooltip,
    };
  }

  function reporterBlock(type, message, args, color, output, tooltip) {
    return {
      type,
      message0: message,
      args0: args,
      inputsInline: true,
      output,
      colour: color,
      tooltip,
    };
  }

  // ==================================================
  // CUSTOM PLUG BLOCKS
  // ==================================================

  Blockly.defineBlocksWithJsonArray([
    // MOTORS

    statementBlock(
      "plug_motor_init",
      "initialize motor on port %1",
      [portField()],
      blockColors.motors,
      "Initializes a motor on the specified port.",
    ),

    statementBlock(
      "plug_motor_spin",
      "spin motor on port %1 at %2 %%",
      [portField(), valueInput("SPEED")],
      blockColors.motors,
      "Spins a motor at a speed between -100 and 100.",
    ),

    statementBlock(
      "plug_motor_stop",
      "stop motor on port %1",
      [portField()],
      blockColors.motors,
      "Stops the specified motor.",
    ),

    reporterBlock(
      "plug_motor_speed",
      "speed of motor on port %1",
      [portField()],
      blockColors.motors,
      "Number",
      "Returns the current motor speed.",
    ),

    reporterBlock(
      "plug_motor_running",
      "motor on port %1 running?",
      [portField()],
      blockColors.motors,
      "Boolean",
      "Checks whether the motor is running.",
    ),

    // LEDS

    statementBlock(
      "plug_led_init",
      "initialize LED on port %1",
      [portField(2)],
      blockColors.leds,
      "Initializes an LED.",
    ),

    statementBlock(
      "plug_led_on",
      "turn on LED on port %1",
      [portField(2)],
      blockColors.leds,
      "Turns the specified LED on.",
    ),

    statementBlock(
      "plug_led_off",
      "turn off LED on port %1",
      [portField(2)],
      blockColors.leds,
      "Turns the specified LED off.",
    ),

    reporterBlock(
      "plug_led_enabled",
      "LED on port %1 enabled?",
      [portField(2)],
      blockColors.leds,
      "Boolean",
      "Checks whether the LED is enabled.",
    ),

    // SERIAL

    statementBlock(
      "plug_serial",
      "send message %1",
      [valueInput("MESSAGE")],
      blockColors.serial,
      "Sends a message to the PLUG terminal.",
    ),

    // CONTROL

    statementBlock(
      "plug_wait",
      "wait %1 seconds",
      [valueInput("SECONDS")],
      blockColors.control,
      "Pauses program execution.",
    ),

    reporterBlock(
      "plug_controller_pressed",
      "controller button %1 pressed?",
      [
        {
          type: "field_dropdown",
          name: "BUTTON",
          options: [
            ["Up", "UP"],
            ["Down", "DOWN"],
            ["Left", "LEFT"],
            ["Right", "RIGHT"],
            ["A", "A"],
            ["B", "B"],
            ["C", "C"],
            ["D", "D"],
            ["E", "E"],
            ["F", "F"],
          ],
        },
      ],
      blockColors.controller,
      "Boolean",
      "Checks whether a controller button is pressed.",
    ),

    statementBlock(
      "plug_controller_wait",
      "update controller",
      [],
      blockColors.controller,
      "Allows the controller to receive updated button states.",
    ),

    {
      type: "plug_forever",

      message0: "forever",

      message1: "%1",

      args1: [
        {
          type: "input_statement",
          name: "DO",
        },
      ],

      previousStatement: null,
      colour: blockColors.control,
      tooltip: "Repeats the enclosed commands indefinitely.",
    },
  ]);

  // ==================================================
  // SCRIPT METADATA
  // ==================================================

  const manifestFields = [
    ["scriptTitle", "Title", "My Script"],
    ["scriptAuthor", "Author", "Your Name"],
    ["scriptVersion", "Version", "1.0.0"],
    ["scriptDescription", "Description", "My Robot Program"],
    ["scriptOrganization", "Organization", "Organization Name"],
    ["scriptLicense", "License", "Private"],
    ["scriptCategory", "Category", "Robotics"],
    ["scriptFirmware", "Firmware", "1.0.0"],
  ];

  Blockly.Blocks["plug_metadata"] = {
    init: function () {
      this.appendDummyInput().appendField("PLUG Script Details");

      manifestFields.forEach(([key, label, value]) => {
        this.appendDummyInput()
          .appendField(label)
          .appendField(new Blockly.FieldTextInput(value), key);
      });

      this.setNextStatement(true);
      this.setColour(blockColors.metadata);

      this.setTooltip("Defines the required PLUG script metadata.");
    },
  };

  // ==================================================
  // PYTHON GENERATORS
  // ==================================================
  generator.forBlock["plug_when_started"] = function () {
    return "# Program started\n";
  };
  generator.forBlock["plug_controller_pressed"] = function (block) {
    const button = block.getFieldValue("BUTTON");

    return [`Controller().pressed("${button}")`, Order.MEMBER];
  };

  generator.forBlock["plug_controller_wait"] = function () {
    return "await controllerWait()\n";
  };
  function port(block) {
    return block.getFieldValue("PORT");
  }

  function inputCode(block, gen, name, fallback) {
    return gen.valueToCode(block, name, Order.NONE) || fallback;
  }

  // MOTORS

  generator.forBlock["plug_motor_init"] = function (block) {
    return `Motor(${port(block)})\n`;
  };

  generator.forBlock["plug_motor_spin"] = function (block, gen) {
    const speed = inputCode(block, gen, "SPEED", "0");

    return `Motor(${port(block)}).spin(${speed})\n`;
  };

  generator.forBlock["plug_motor_stop"] = function (block) {
    return `Motor(${port(block)}).stop()\n`;
  };

  generator.forBlock["plug_motor_speed"] = function (block) {
    return [`Motor(${port(block)}).speed`, Order.MEMBER];
  };

  generator.forBlock["plug_motor_running"] = function (block) {
    return [`Motor(${port(block)}).running`, Order.MEMBER];
  };

  // LEDS

  generator.forBlock["plug_led_init"] = function (block) {
    return `LED(${port(block)})\n`;
  };

  generator.forBlock["plug_led_on"] = function (block) {
    return `LED(${port(block)}).on()\n`;
  };

  generator.forBlock["plug_led_off"] = function (block) {
    return `LED(${port(block)}).off()\n`;
  };

  generator.forBlock["plug_led_enabled"] = function (block) {
    return [`LED(${port(block)}).enabled`, Order.MEMBER];
  };

  // SERIAL

  generator.forBlock["plug_serial"] = function (block, gen) {
    const message = inputCode(block, gen, "MESSAGE", '""');

    return `Serial(${message})\n`;
  };

  // CONTROL

  generator.forBlock["plug_wait"] = function (block, gen) {
    const seconds = inputCode(block, gen, "SECONDS", "0");

    return `wait(${seconds})\n`;
  };

  generator.forBlock["plug_forever"] = function (block, gen) {
    const body = gen.statementToCode(block, "DO") || gen.INDENT + "pass\n";

    return `while True:\n${body}`;
  };

  // METADATA

  generator.forBlock["plug_metadata"] = function (block) {
    const fields = manifestFields.map(([key]) => {
      const value = block.getFieldValue(key);

      return `    ${key} = ${JSON.stringify(value)}`;
    });

    return "plug.scriptDetails(\n" + fields.join(",\n") + "\n)\n";
  };

  // ==================================================
  // TOOLBOX HELPERS
  // ==================================================

  function block(type, inputs = undefined) {
    return {
      kind: "block",
      type,
      ...(inputs ? { inputs } : {}),
    };
  }

  function category(name, color, contents) {
    return {
      kind: "category",
      name,
      colour: color,
      contents,
    };
  }

  function numberShadow(value) {
    return {
      shadow: {
        type: "math_number",
        fields: {
          NUM: value,
        },
      },
    };
  }

  function textShadow(value) {
    return {
      shadow: {
        type: "text",
        fields: {
          TEXT: value,
        },
      },
    };
  }

  function booleanShadow(value = true) {
    return {
      shadow: {
        type: "logic_boolean",
        fields: {
          BOOL: value ? "TRUE" : "FALSE",
        },
      },
    };
  }

  // ==================================================
  // BLOCKLY TOOLBOX
  // ==================================================

  const toolbox = {
    kind: "categoryToolbox",

    contents: [
      category("Events", blockColors.events, [block("plug_when_started")]),

      category("Motors", blockColors.motors, [
        block("plug_motor_init"),

        block("plug_motor_spin", {
          SPEED: numberShadow(100),
        }),

        block("plug_motor_stop"),
        block("plug_motor_speed"),
        block("plug_motor_running"),
      ]),
      category("Controller", blockColors.controller, [
        block("plug_controller_pressed"),
        block("plug_controller_wait"),
      ]),

      category("LEDs", blockColors.leds, [
        block("plug_led_init"),
        block("plug_led_on"),
        block("plug_led_off"),
        block("plug_led_enabled"),
      ]),

      category("Serial", blockColors.serial, [
        block("plug_serial", {
          MESSAGE: textShadow("Hello World!"),
        }),
      ]),

      {
        kind: "sep",
      },

      category("Control", blockColors.control, [
        block("plug_wait", {
          SECONDS: numberShadow(1),
        }),

        block("controls_repeat_ext", {
          TIMES: numberShadow(10),
        }),

        block("plug_forever"),

        block("controls_whileUntil", {
          BOOL: booleanShadow(true),
        }),

        block("controls_for", {
          FROM: numberShadow(1),
          TO: numberShadow(10),
          BY: numberShadow(1),
        }),

        block("controls_if"),
        block("controls_flow_statements"),
      ]),

      category("Logic", blockColors.logic, [
        block("logic_compare"),
        block("logic_operation"),
        block("logic_negate"),
        block("logic_boolean"),
        block("logic_null"),
        block("logic_ternary"),
      ]),

      category("Math", blockColors.math, [
        block("math_number"),

        block("math_arithmetic", {
          A: numberShadow(10),
          B: numberShadow(5),
        }),

        block("math_single", {
          NUM: numberShadow(9),
        }),

        block("math_trig", {
          NUM: numberShadow(45),
        }),

        block("math_constant"),

        block("math_number_property", {
          NUMBER_TO_CHECK: numberShadow(0),
        }),

        block("math_round", {
          NUM: numberShadow(3.14),
        }),

        block("math_modulo", {
          DIVIDEND: numberShadow(10),
          DIVISOR: numberShadow(3),
        }),

        block("math_constrain", {
          VALUE: numberShadow(50),
          LOW: numberShadow(0),
          HIGH: numberShadow(100),
        }),

        block("math_random_int", {
          FROM: numberShadow(1),
          TO: numberShadow(100),
        }),

        block("math_random_float"),
      ]),

      category("Text", blockColors.text, [
        block("text"),
        block("text_join"),
        block("text_append"),

        block("text_length", {
          VALUE: textShadow("Hello"),
        }),

        block("text_isEmpty", {
          VALUE: textShadow(""),
        }),

        block("text_changeCase", {
          TEXT: textShadow("Hello"),
        }),

        block("text_trim", {
          TEXT: textShadow(" Hello "),
        }),

        block("text_print", {
          TEXT: textShadow("Hello World!"),
        }),
      ]),

      {
        kind: "sep",
      },

      {
        kind: "category",
        name: "Variables",
        colour: blockColors.variables,
        custom: "VARIABLE",
      },

      {
        kind: "category",
        name: "Functions",
        colour: blockColors.functions,
        custom: "PROCEDURE",
      },

      {
        kind: "sep",
      },

      category("Metadata", blockColors.metadata, [block("plug_metadata")]),
    ],
  };

  // ==================================================
  // COLORFUL BLOCKLY THEME
  // ==================================================
  function createBlockStyle(color) {
    function darken(hex, amount) {
      const value = parseInt(hex.slice(1), 16);

      const r = Math.round(((value >> 16) & 255) * amount);
      const g = Math.round(((value >> 8) & 255) * amount);
      const b = Math.round((value & 255) * amount);

      return (
        "#" + [r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("")
      );
    }

    return {
      colourPrimary: color,
      colourSecondary: darken(color, 0.85),
      colourTertiary: darken(color, 0.7),
    };
  }

  const plugTheme = Blockly.Theme.defineTheme("plug-light", {
    base: Blockly.Themes.Classic,

    blockStyles: {
      logic_blocks: createBlockStyle(blockColors.logic),
      loop_blocks: createBlockStyle(blockColors.control),
      math_blocks: createBlockStyle(blockColors.math),
      text_blocks: createBlockStyle(blockColors.text),
      variable_blocks: createBlockStyle(blockColors.variables),
      variable_dynamic_blocks: createBlockStyle(blockColors.variables),
      procedure_blocks: createBlockStyle(blockColors.functions),
      list_blocks: createBlockStyle("#0284C7"),
    },

    componentStyles: {
      workspaceBackgroundColour: "#F7F8FA",
      dropdownTextColour: "#000000",

      toolboxBackgroundColour: "#FFFFFF",
      toolboxForegroundColour: "#202124",

      flyoutBackgroundColour: "#EEF0F3",
      flyoutForegroundColour: "#202124",
      flyoutOpacity: 1,

      scrollbarColour: "#B8BDC5",
      scrollbarOpacity: 0.8,

      insertionMarkerColour: "#2563EB",
      insertionMarkerOpacity: 0.5,

      cursorColour: "#2563EB",
      selectedGlowColour: "#2563EB",
      selectedGlowOpacity: 0.4,
    },

    fontStyle: {
      family: "Segoe UI",
      weight: "600",
      size: 14,
    },

    startHats: true,
  });

  const systemAppearance = window.matchMedia("(prefers-color-scheme: dark)");

  let appearance = localStorage.getItem("plugcode-appearance") || "light";

  if (!["light", "dark", "system"].includes(appearance)) {
    appearance = "light";
  }

  function getAppearance() {
    return appearance === "system"
      ? systemAppearance.matches
        ? "dark"
        : "light"
      : appearance;
  }

  document.documentElement.dataset.theme = "light";
  // ==================================================
  // INITIALIZE BLOCKLY
  // ==================================================
  Blockly.defineBlocksWithJsonArray([
    {
      type: "plug_when_started",
      message0: "when started",
      nextStatement: null,
      colour: blockColors.events,
      hat: "cap",
      tooltip: "Runs the attached program when Run is pressed.",
      helpUrl: "",
    },
  ]);
  const touchLayout = window.matchMedia(
    "(max-width: 900px), (max-width: 1366px) and (pointer: coarse)",
  );
  class PLUGConstants extends Blockly.zelos.ConstantProvider {
    constructor() {
      super();

      this.ADD_START_HATS = true;
    }
  }

  class PLUGRenderer extends Blockly.zelos.Renderer {
    makeConstants_() {
      return new PLUGConstants();
    }
  }

  Blockly.blockRendering.register("plug_zelos", PLUGRenderer);
  const plug_zelos = Blockly.Theme.defineTheme("plug-default", {
    base: Blockly.Themes.Classic,
    startHats: true,
  });
  const workspace = Blockly.inject("blocklyEditor", {
    toolbox,
    theme: Blockly.Themes.Classic,
    media: "https://cdn.jsdelivr.net/npm/blockly@11.2.2/media/",

    renderer: "plug_zelos",

    trashcan: true,
    sounds: false,
    comments: true,
    collapse: true,
    disable: true,

    grid: {
      spacing: 28,
      length: 2,
      colour: "#D1D5DB",
      snap: true,
    },

    zoom: {
      controls: true,
      wheel: true,
      pinch: true,
      startScale: touchLayout.matches ? 1.15 : 1,
      maxScale: 3,
      minScale: 0.4,
      scaleSpeed: 1.15,
    },

    move: {
      scrollbars: true,
      drag: true,
      wheel: true,
    },
  });

  const starterBlock = workspace.newBlock("plug_when_started");

  starterBlock.initSvg();
  starterBlock.render();
  starterBlock.moveBy(60, 60);

  const pendingBlocks = sessionStorage.getItem("plugcode.pending.blocks");
  if (pendingBlocks !== null) {
    try {
      const pending = JSON.parse(pendingBlocks);
      const starter = pending.starter || "";
      workspace.clear();

      const hat = workspace.newBlock("plug_when_started");
      hat.initSvg();
      hat.render();
      hat.moveBy(60, 60);
      let previous = hat;

      function numberBlock(value) {
        const block = workspace.newBlock("math_number");
        block.setFieldValue(String(value), "NUM");
        block.initSvg();
        block.render();
        return block;
      }

      function textBlock(value) {
        const block = workspace.newBlock("text");
        block.setFieldValue(value, "TEXT");
        block.initSvg();
        block.render();
        return block;
      }

      function attachCodeBlock(type) {
        const block = workspace.newBlock(type);
        block.initSvg();
        block.render();
        previous.nextConnection?.connect(block.previousConnection);
        previous = block;
        return block;
      }

      starter.split("\n").forEach((line) => {
        const trimmed = line.trim();
        let serial = trimmed.match(/^Serial\(["'](.+)["']\)$/);
        if (serial) {
          const block = attachCodeBlock("plug_serial");
          block.getInput("MESSAGE").connection.connect(textBlock(serial[1]).outputConnection);
        } else if (/^Motor\(1\)\.stop/.test(trimmed) || /^Motor\(1\)\.stop/.test(trimmed)) {
          const block = attachCodeBlock("plug_motor_stop");
          block.setFieldValue("1", "PORT");
        } else if (/^Motor\(2\)\.stop/.test(trimmed)) {
          const block = attachCodeBlock("plug_motor_stop");
          block.setFieldValue("2", "PORT");
        } else {
          let motor = trimmed.match(/^Motor\((\d)\)\.spin\((-?\d+(?:\.\d+)?)\)/);
          if (motor) {
            const block = attachCodeBlock("plug_motor_spin");
            block.setFieldValue(motor[1], "PORT");
            block.getInput("SPEED").connection.connect(numberBlock(motor[2]).outputConnection);
          } else if (/LED\(2\)\.on/.test(trimmed)) {
            const block = attachCodeBlock("plug_led_on");
            block.setFieldValue("2", "PORT");
          } else if (/LED\(2\)\.off/.test(trimmed)) {
            const block = attachCodeBlock("plug_led_off");
            block.setFieldValue("2", "PORT");
          } else {
            let wait = trimmed.match(/^wait\(([\d.]+)\)$/);
            if (wait) {
              const block = attachCodeBlock("plug_wait");
              block.getInput("SECONDS").connection.connect(numberBlock(wait[1]).outputConnection);
            }
          }
        }
      });

      Blockly.svgResize(workspace);
    } catch (error) {
      console.warn("[PLUGCode Learn] Could not import block starter.", error);
    } finally {
      sessionStorage.removeItem("plugcode.pending.blocks");
    }
  }

  // ==================================================
  // WORKSPACE RESIZING
  // ==================================================

  const resizeObserver = new ResizeObserver(() => {
    Blockly.svgResize(workspace);
  });

  resizeObserver.observe(document.getElementById("blocklyEditor"));

  Blockly.svgResize(workspace);

  // ==========================================
  // TOUCH TOOLBOX CONTROLLER
  // ==========================================

  const blocklyContainer = document.getElementById("blocklyEditor");

  const toolboxToggle = document.createElement("button");

  toolboxToggle.type = "button";
  toolboxToggle.className = "blockly-toolbox-toggle";
  toolboxToggle.title = "Toggle toolbox";

  toolboxToggle.setAttribute("aria-label", "Toggle toolbox");
  toolboxToggle.setAttribute("aria-expanded", "true");

  toolboxToggle.innerHTML = `
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <rect x="3" y="3" width="18" height="18" rx="3"/>
    <path d="M10 3v18"/>
    <path d="M6 8h1"/>
    <path d="M6 12h1"/>
    <path d="M6 16h1"/>
  </svg>
`;

  blocklyContainer.appendChild(toolboxToggle);

  let toolboxVisible = true;

  function setToolboxVisibility(visible) {
    const toolbox = workspace.getToolbox();

    if (!toolbox) return;

    toolboxVisible = visible;

    if (!visible) {
      toolbox.clearSelection();
    }

    toolbox.setVisible(visible);

    toolboxToggle.setAttribute("aria-expanded", String(visible));

    toolboxToggle.title = visible ? "Hide toolbox" : "Show toolbox";

    requestAnimationFrame(() => {
      Blockly.svgResize(workspace);
    });
  }

  toolboxToggle.addEventListener("click", () => {
    setToolboxVisibility(!toolboxVisible);
  });

  touchLayout.addEventListener("change", () => {
    if (!touchLayout.matches) {
      setToolboxVisibility(true);
    }

    Blockly.svgResize(workspace);
  });

  // ==================================================
  // GENERATE PYTHON
  // ==================================================

  function generatePython() {
    const metadataBlocks = workspace
      .getAllBlocks(false)
      .filter((block) => block.type === "plug_metadata" && block.isEnabled());

    if (metadataBlocks.length > 1) {
      throw new Error("Only one PLUG Script Details block is allowed.");
    }

    const code = generator.workspaceToCode(workspace);

    let imports = "from plug import *\n" + "import plug\n\n";

    // Supply the default manifest when the student
    // has not added a metadata block.

    if (metadataBlocks.length === 0) {
      const fields = manifestFields.map(
        ([key, label, value]) => `    ${key} = ${JSON.stringify(value)}`,
      );

      imports += "plug.scriptDetails(\n" + fields.join(",\n") + "\n)\n\n";
    }

    return imports + code;
  }

  // ==================================================
  // FILE MENU
  // ==================================================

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

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeFileMenu();
    }
  });

  // ==================================================
  // OUTPUT WINDOW
  // ==================================================

  const outputWindow = document.getElementById("outputWindow");

  const outputTitle = document.getElementById("outputTitle");

  const toggleOutput = document.getElementById("toggleOutput");

  const closeOutput = document.getElementById("closeOutput");

  const output = document.getElementById("output");

  function showOutput() {
    outputWindow.hidden = false;
    outputWindow.style.display = "flex";

    toggleOutput.classList.add("active");
    toggleOutput.setAttribute("aria-expanded", "true");
  }

  function hideOutput() {
    outputWindow.hidden = true;
    outputWindow.style.display = "none";

    toggleOutput.classList.remove("active");
    toggleOutput.setAttribute("aria-expanded", "false");
  }

  toggleOutput.addEventListener("click", () => {
    if (outputWindow.hidden) {
      showOutput();
    } else {
      hideOutput();
    }
  });

  closeOutput.addEventListener("click", hideOutput);

  // ==================================================
  // DRAGGABLE OUTPUT WINDOW
  // ==================================================

  let draggingOutput = false;
  let outputOffsetX = 0;
  let outputOffsetY = 0;

  outputTitle.addEventListener("pointerdown", (event) => {
    if (event.target.closest("button") || event.button !== 0) {
      return;
    }

    const rect = outputWindow.getBoundingClientRect();

    draggingOutput = true;

    outputOffsetX = event.clientX - rect.left;
    outputOffsetY = event.clientY - rect.top;

    outputWindow.style.left = `${rect.left}px`;
    outputWindow.style.top = `${rect.top}px`;
    outputWindow.style.right = "auto";
    outputWindow.style.bottom = "auto";

    outputTitle.setPointerCapture(event.pointerId);
  });

  outputTitle.addEventListener("pointermove", (event) => {
    if (!draggingOutput) return;

    const maxX = Math.max(0, window.innerWidth - outputWindow.offsetWidth);

    const maxY = Math.max(0, window.innerHeight - outputWindow.offsetHeight);

    const x = Math.max(0, Math.min(maxX, event.clientX - outputOffsetX));

    const y = Math.max(0, Math.min(maxY, event.clientY - outputOffsetY));

    outputWindow.style.left = `${x}px`;
    outputWindow.style.top = `${y}px`;
  });

  function stopDraggingOutput() {
    draggingOutput = false;
  }

  outputTitle.addEventListener("pointerup", stopDraggingOutput);

  outputTitle.addEventListener("pointercancel", stopDraggingOutput);

  outputTitle.addEventListener("lostpointercapture", stopDraggingOutput);
  // ==================================================
  // BLOCK EDITOR ADAPTER
  // ==================================================

  window.PLUGBlocks = {
    workspace,

    getCode() {
      return generatePython();
    },
  };

  // Open the terminal when connecting or running.

  document.getElementById("connect").addEventListener("click", showOutput);

  document.getElementById("run").addEventListener("click", showOutput);

  hideOutput();

  const fileInput = document.getElementById("projectFileInput");

  fileInput.accept = ".plugblocks";

  function saveBlocksProject() {
    try {
      const project = {
        format: "PLUGcode Blocks",
        version: 1,
        workspace: Blockly.serialization.workspaces.save(workspace),
      };

      const blob = new Blob([JSON.stringify(project, null, 2)], {
        type: "application/json",
      });

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = "main.plugblocks";

      document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) {
      console.error("Save failed:", error);
      alert("Unable to save project: " + error.message);
    }
  }

  document.getElementById("saveProject").addEventListener("click", (event) => {
    event.preventDefault();
    saveBlocksProject();
  });

  document.getElementById("openProject").addEventListener("click", (event) => {
    event.preventDefault();
    fileInput.click();
  });

  fileInput.addEventListener("change", async () => {
    const file = fileInput.files[0];

    if (!file) return;

    const backup = Blockly.serialization.workspaces.save(workspace);

    try {
      if (!file.name.toLowerCase().endsWith(".plugblocks")) {
        throw new Error("Invalid PLUG Blocks project.");
      }

      const project = JSON.parse(await file.text());

      if (
        project.format !== "PLUGcode Blocks" ||
        project.version !== 1 ||
        !project.workspace ||
        typeof project.workspace !== "object"
      ) {
        throw new Error("Unsupported or corrupted project file.");
      }

      try {
        workspace.clear();

        Blockly.serialization.workspaces.load(project.workspace, workspace);
      } catch (error) {
        workspace.clear();

        Blockly.serialization.workspaces.load(backup, workspace);

        throw error;
      }
    } catch (error) {
      alert("Unable to open project: " + error.message);
    } finally {
      fileInput.value = "";
    }
  });

  document.addEventListener("keydown", (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
      event.preventDefault();
      saveBlocksProject();
    }
  });
})();
