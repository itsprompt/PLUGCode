(() => {
  const FORMAT = "PLUGCode Creative";
  const VERSION = 1;

  const MAX_FILE_SIZE = 5 * 1024 * 1024;
  const MAX_SPRITES = 100;
  const MAX_BLOCKS = 20000;

  const allowedShapes = new Set(["flower", "circle", "square", "triangle"]);

  const allowedBlocks = new Set([
    "creative_start",
    "creative_key_event",
    "creative_move",
    "creative_turn",
    "creative_goto",
    "creative_change_x",
    "creative_change_y",
    "creative_direction",
    "creative_x",
    "creative_y",
    "creative_say",
    "creative_say_for",
    "creative_show",
    "creative_hide",
    "creative_size",
    "creative_change_size",
    "creative_wait",
    "creative_forever",
    "creative_repeat",
    "creative_if",
    "creative_if_else",
    "creative_stop",
    "creative_key_pressed",
    "creative_touching_edge",
    "creative_touching_sprite",
    "creative_mouse_x",
    "creative_mouse_y",
    "creative_mouse_down",
    "creative_random",
    "creative_set_variable",
    "creative_change_variable",
    "creative_get_variable",
    "math_number",
    "math_arithmetic",
    "math_modulo",
    "logic_compare",
    "logic_operation",
    "logic_negate",
    "logic_boolean",
    "text",
  ]);

  function create() {
    return {
      format: FORMAT,
      version: VERSION,
      name: "Untitled Project",
      background: "#ffffff",
      sprites: [CreativeSprites.createSprite()],
    };
  }

  function clone(project) {
    return JSON.parse(JSON.stringify(project));
  }

  function finite(value, fallback, min, max) {
    const n = Number(value);

    if (!Number.isFinite(n)) {
      return fallback;
    }

    return Math.max(min, Math.min(max, n));
  }

  function validColor(value, fallback) {
    return typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value)
      ? value
      : fallback;
  }

  function validateBlocks(state, counter) {
    if (!state || typeof state !== "object" || Array.isArray(state)) {
      return {};
    }

    const roots = state.blocks?.blocks || [];

    if (!Array.isArray(roots)) {
      throw new Error("Invalid block workspace.");
    }

    function visit(block, depth = 0) {
      if (!block || typeof block !== "object" || Array.isArray(block)) {
        throw new Error("Invalid block.");
      }

      counter.count++;

      if (counter.count > MAX_BLOCKS || depth > 250) {
        throw new Error("Project contains too many blocks.");
      }

      if (!allowedBlocks.has(block.type)) {
        throw new Error("Unsupported block: " + String(block.type));
      }

      if (block.inputs) {
        for (const input of Object.values(block.inputs)) {
          if (!input || typeof input !== "object") {
            throw new Error("Invalid block input.");
          }

          if (input.block) {
            visit(input.block, depth + 1);
          }

          if (input.shadow) {
            visit(input.shadow, depth + 1);
          }
        }
      }

      if (block.next?.block) {
        visit(block.next.block, depth + 1);
      }
    }

    for (const root of roots) {
      visit(root);
    }

    return {
      blocks: {
        languageVersion: 0,
        blocks: roots,
      },
    };
  }

  function validate(data) {
    if (!data || data.format !== FORMAT || data.version !== VERSION) {
      throw new Error("This is not a supported PLUGCode Creative project.");
    }

    if (
      !Array.isArray(data.sprites) ||
      data.sprites.length === 0 ||
      data.sprites.length > MAX_SPRITES
    ) {
      throw new Error("Invalid sprite collection.");
    }

    const counter = { count: 0 };
    const ids = new Set();

    const sprites = data.sprites.map((sprite, index) => {
      if (!sprite || typeof sprite !== "object") {
        throw new Error("Invalid sprite.");
      }

      let id =
        typeof sprite.id === "string"
          ? sprite.id.slice(0, 100)
          : crypto.randomUUID();

      if (!id || ids.has(id)) {
        id = crypto.randomUUID();
      }

      ids.add(id);

      return {
        id,

        name: String(sprite.name || `Sprite ${index + 1}`).slice(0, 60),

        x: finite(sprite.x, 0, -100000, 100000),
        y: finite(sprite.y, 0, -100000, 100000),

        direction: finite(sprite.direction, 90, -360000, 360000),

        size: finite(sprite.size, 100, 1, 500),

        visible: sprite.visible !== false,

        color: validColor(sprite.color, "#ffb000"),

        shape: allowedShapes.has(sprite.shape) ? sprite.shape : "flower",

        speech: "",

        blocks: validateBlocks(sprite.blocks, counter),
      };
    });

    return {
      format: FORMAT,
      version: VERSION,

      name: String(data.name || "Untitled Project").slice(0, 80),

      background: validColor(data.background, "#ffffff"),

      sprites,
    };
  }

  function save(project) {
    const validated = validate(project);

    const content = JSON.stringify(validated, null, 2);

    const blob = new Blob([content], { type: "application/json" });

    const filename =
      (validated.name.replace(/[<>:"/\\|?*\x00-\x1f]/g, "_").trim() ||
        "Untitled Project") + ".plugcreative";

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = filename;

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 1000);
  }

  async function load(file) {
    if (!file) {
      throw new Error("No project selected.");
    }

    if (!file.name.toLowerCase().endsWith(".plugcreative")) {
      throw new Error("Select a .plugcreative file.");
    }

    if (file.size > MAX_FILE_SIZE) {
      throw new Error("Project exceeds the 5 MB size limit.");
    }

    let data;

    try {
      data = JSON.parse(await file.text());
    } catch {
      throw new Error("The project file is not valid JSON.");
    }

    return validate(data);
  }

  window.CreativeProject = {
    create,
    clone,
    validate,
    save,
    load,
  };
})();
