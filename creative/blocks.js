(() => {
  const B = Blockly;

  const colors = {
    motion: "#4285f4",
    looks: "#9966ff",
    events: "#d9a000",
    control: "#e89b18",
    sensing: "#38a5c9",
    operators: "#59a84c",
    variables: "#ed8c32",
  };

  const number = (name, value) => ({
    type: "field_number",
    name,
    value,
  });

  const text = (name, value) => ({
    type: "field_input",
    name,
    text: value,
  });

  const value = (name, check = null) => ({
    type: "input_value",
    name,
    check,
  });

  const statement = (name) => ({
    type: "input_statement",
    name,
  });

  const dropdown = (name, options) => ({
    type: "field_dropdown",
    name,
    options,
  });

  function command(type, message0, args0, colour) {
    return {
      type,
      message0,
      args0,
      previousStatement: null,
      nextStatement: null,
      colour,
      inputsInline: true,
    };
  }

  function reporter(type, message0, args0, colour, output) {
    return {
      type,
      message0,
      args0,
      output,
      colour,
      inputsInline: true,
    };
  }

  const keys = [
    ["up arrow", "ArrowUp"],
    ["down arrow", "ArrowDown"],
    ["left arrow", "ArrowLeft"],
    ["right arrow", "ArrowRight"],
    ["space", " "],
    ...Array.from("abcdefghijklmnopqrstuvwxyz", (key) => [key, key]),
  ];

  B.defineBlocksWithJsonArray([
    {
      type: "creative_start",
      message0: "when started",
      nextStatement: null,
      hat: "cap",
      colour: colors.events,
    },

    {
      type: "creative_key_event",
      message0: "when %1 key pressed",
      args0: [dropdown("KEY", keys)],
      nextStatement: null,
      hat: "cap",
      colour: colors.events,
    },

    command(
      "creative_move",
      "move %1 steps",
      [value("STEPS", "Number")],
      colors.motion,
    ),

    command(
      "creative_turn",
      "turn %1 degrees",
      [value("ANGLE", "Number")],
      colors.motion,
    ),

    command(
      "creative_goto",
      "go to x %1 y %2",
      [value("X", "Number"), value("Y", "Number")],
      colors.motion,
    ),

    command(
      "creative_change_x",
      "change x by %1",
      [value("AMOUNT", "Number")],
      colors.motion,
    ),

    command(
      "creative_change_y",
      "change y by %1",
      [value("AMOUNT", "Number")],
      colors.motion,
    ),

    command(
      "creative_direction",
      "point in direction %1",
      [value("ANGLE", "Number")],
      colors.motion,
    ),

    reporter("creative_x", "x position", [], colors.motion, "Number"),

    reporter("creative_y", "y position", [], colors.motion, "Number"),

    command("creative_say", "say %1", [value("MESSAGE")], colors.looks),

    command(
      "creative_say_for",
      "say %1 for %2 seconds",
      [value("MESSAGE"), value("SECONDS", "Number")],
      colors.looks,
    ),

    command("creative_show", "show", [], colors.looks),

    command("creative_hide", "hide", [], colors.looks),

    command(
      "creative_size",
      "set size to %1 %",
      [value("SIZE", "Number")],
      colors.looks,
    ),

    command(
      "creative_change_size",
      "change size by %1",
      [value("SIZE", "Number")],
      colors.looks,
    ),

    command(
      "creative_wait",
      "wait %1 seconds",
      [value("SECONDS", "Number")],
      colors.control,
    ),

    {
      type: "creative_forever",
      message0: "forever",
      message1: "%1",
      args1: [statement("DO")],
      previousStatement: null,
      colour: colors.control,
    },

    {
      type: "creative_repeat",
      message0: "repeat %1 times",
      args0: [value("TIMES", "Number")],
      message1: "%1",
      args1: [statement("DO")],
      previousStatement: null,
      nextStatement: null,
      colour: colors.control,
    },

    {
      type: "creative_if",
      message0: "if %1",
      args0: [value("CONDITION", "Boolean")],
      message1: "then %1",
      args1: [statement("DO")],
      previousStatement: null,
      nextStatement: null,
      colour: colors.control,
    },

    {
      type: "creative_if_else",
      message0: "if %1",
      args0: [value("CONDITION", "Boolean")],
      message1: "then %1",
      args1: [statement("DO")],
      message2: "else %1",
      args2: [statement("ELSE")],
      previousStatement: null,
      nextStatement: null,
      colour: colors.control,
    },

    command("creative_stop", "stop all", [], colors.control),

    reporter(
      "creative_key_pressed",
      "key %1 pressed?",
      [dropdown("KEY", keys)],
      colors.sensing,
      "Boolean",
    ),

    reporter(
      "creative_touching_edge",
      "edge collide?",
      [],
      colors.sensing,
      "Boolean",
    ),

    reporter(
      "creative_touching_sprite",
      "collision with %1?",
      [text("NAME", "Sprite 2")],
      colors.sensing,
      "Boolean",
    ),

    reporter("creative_mouse_x", "mouse.x", [], colors.sensing, "Number"),

    reporter("creative_mouse_y", "mouse.y", [], colors.sensing, "Number"),

    reporter(
      "creative_mouse_down",
      "clicked mouse",
      [],
      colors.sensing,
      "Boolean",
    ),

    reporter(
      "creative_random",
      "pick random %1 to %2",
      [value("MIN", "Number"), value("MAX", "Number")],
      colors.operators,
      "Number",
    ),

    command(
      "creative_set_variable",
      "set %1 to %2",
      [text("NAME", "score"), value("VALUE")],
      colors.variables,
    ),

    command(
      "creative_change_variable",
      "change %1 by %2",
      [text("NAME", "score"), value("VALUE", "Number")],
      colors.variables,
    ),

    reporter(
      "creative_get_variable",
      "variable %1",
      [text("NAME", "score")],
      colors.variables,
      null,
    ),
  ]);

  function numericShadow(n) {
    return {
      shadow: {
        type: "math_number",
        fields: { NUM: n },
      },
    };
  }

  function textShadow(t) {
    return {
      shadow: {
        type: "text",
        fields: { TEXT: t },
      },
    };
  }

  function block(type, inputs = {}, fields = {}) {
    return {
      kind: "block",
      type,
      inputs,
      fields,
    };
  }

  function category(name, colour, contents) {
    return {
      kind: "category",
      name,
      colour,
      contents,
    };
  }

  window.CreativeToolbox = {
    kind: "categoryToolbox",

    contents: [
      category("Motion", colors.motion, [
        block("creative_move", {
          STEPS: numericShadow(10),
        }),

        block("creative_turn", {
          ANGLE: numericShadow(15),
        }),

        block("creative_goto", {
          X: numericShadow(0),
          Y: numericShadow(0),
        }),

        block("creative_change_x", {
          AMOUNT: numericShadow(10),
        }),

        block("creative_change_y", {
          AMOUNT: numericShadow(10),
        }),

        block("creative_direction", {
          ANGLE: numericShadow(90),
        }),

        block("creative_x"),
        block("creative_y"),
      ]),

      category("Looks", colors.looks, [
        block("creative_say", {
          MESSAGE: textShadow("Hello!"),
        }),

        block("creative_say_for", {
          MESSAGE: textShadow("Hello!"),
          SECONDS: numericShadow(2),
        }),

        block("creative_show"),
        block("creative_hide"),

        block("creative_size", {
          SIZE: numericShadow(100),
        }),

        block("creative_change_size", {
          SIZE: numericShadow(10),
        }),
      ]),

      category("Events", colors.events, [
        block("creative_start"),
        block("creative_key_event"),
      ]),

      category("Control", colors.control, [
        block("creative_wait", {
          SECONDS: numericShadow(1),
        }),

        block("creative_forever"),

        block("creative_repeat", {
          TIMES: numericShadow(10),
        }),

        block("creative_if"),
        block("creative_if_else"),
        block("creative_stop"),
      ]),

      category("Sensing", colors.sensing, [
        block("creative_key_pressed"),
        block("creative_touching_edge"),
        block("creative_touching_sprite"),
        block("creative_mouse_x"),
        block("creative_mouse_y"),
        block("creative_mouse_down"),
      ]),

      category("Operators", colors.operators, [
        block("math_number"),
        block("math_arithmetic"),
        block("math_modulo"),
        block("logic_compare"),
        block("logic_operation"),
        block("logic_negate"),
        block("logic_boolean"),
        block("text"),

        block("creative_random", {
          MIN: numericShadow(1),
          MAX: numericShadow(10),
        }),
      ]),

      category("Variables", colors.variables, [
        block("creative_set_variable", {
          VALUE: numericShadow(0),
        }),

        block("creative_change_variable", {
          VALUE: numericShadow(1),
        }),

        block("creative_get_variable"),
      ]),
    ],
  };

  window.CreativeTheme = B.Theme.defineTheme("plugcode-creative", {
    base: B.Themes.Classic,

    componentStyles: {
      workspaceBackgroundColour: "#f4f6fa",
      toolboxBackgroundColour: "#ffffff",
      toolboxForegroundColour: "#182230",
      flyoutBackgroundColour: "#edf1f7",
      flyoutForegroundColour: "#182230",
      flyoutOpacity: 1,
      scrollbarColour: "#b8c4d5",
      scrollbarOpacity: 0.7,
      insertionMarkerColour: "#4268c7",
      insertionMarkerOpacity: 0.35,
      cursorColour: "#4268c7",
    },

    fontStyle: {
      family: "Segoe UI, sans-serif",
      weight: "500",
      size: 12,
    },

    startHats: true,
  });
})();
