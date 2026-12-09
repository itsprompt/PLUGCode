(() => {
  class CreativeRuntime {
    constructor(canvas, options = {}) {
      this.canvas = canvas;
      this.onStatus = options.onStatus || (() => {});
      this.onError = options.onError || console.error;

      this.project = null;
      this.running = false;
      this.runId = 0;
      this.activeTasks = 0;

      this.variables = new Map();
      this.keys = new Set();

      this.mouse = {
        x: 0,
        y: 0,
        down: false,
      };

      this.activeEvents = new Set();
      this.pendingWaits = new Set();
      this.listeners = [];

      this.bindInputs();
    }

    listen(target, event, handler) {
      target.addEventListener(event, handler);

      this.listeners.push(() => {
        target.removeEventListener(event, handler);
      });
    }

    normalizeKey(key) {
      return key.length === 1 ? key.toLowerCase() : key;
    }

    bindInputs() {
      this.listen(window, "keydown", (event) => {
        if (!this.running) return;

        const target = event.target;

        if (
          target instanceof HTMLElement &&
          (target.matches("input, textarea, select") ||
            target.isContentEditable)
        ) {
          return;
        }

        const key = this.normalizeKey(event.key);

        if (
          ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(key)
        ) {
          event.preventDefault();
        }

        this.keys.add(key);

        if (!event.repeat) {
          this.triggerKey(key);
        }
      });

      this.listen(window, "keyup", (event) => {
        this.keys.delete(this.normalizeKey(event.key));
      });

      this.listen(window, "blur", () => {
        this.keys.clear();
        this.mouse.down = false;
      });

      this.listen(this.canvas, "pointermove", (event) => {
        this.updateMouse(event);
      });

      this.listen(this.canvas, "pointerdown", (event) => {
        this.updateMouse(event);
        this.mouse.down = true;
        this.canvas.focus();
      });

      this.listen(window, "pointerup", () => {
        this.mouse.down = false;
      });

      this.listen(window, "pointercancel", () => {
        this.mouse.down = false;
      });
    }

    updateMouse(event) {
      const rect = this.canvas.getBoundingClientRect();

      if (!rect.width || !rect.height) return;

      this.mouse.x =
        ((event.clientX - rect.left) * this.canvas.width) / rect.width -
        this.canvas.width / 2;

      this.mouse.y =
        this.canvas.height / 2 -
        ((event.clientY - rect.top) * this.canvas.height) / rect.height;
    }

    render() {
      if (this.project) {
        CreativeSprites.render(this.canvas, this.project);
      }
    }

    load(project) {
      this.stop();

      this.project = CreativeProject.clone(project);

      this.variables.clear();
      this.keys.clear();

      this.render();
      this.onStatus("Ready");
    }

    roots(sprite) {
      return sprite.blocks?.blocks?.blocks || [];
    }

    inputBlock(block, name) {
      const input = block.inputs?.[name];

      return input?.block || input?.shadow || null;
    }

    field(block, name, fallback = "") {
      return block.fields?.[name] ?? fallback;
    }

    number(value) {
      const n = Number(value);

      return Number.isFinite(n)
        ? Math.max(-1000000000, Math.min(1000000000, n))
        : 0;
    }

    active(token) {
      return this.running && token === this.runId;
    }

    async delay(milliseconds, token) {
      if (!this.active(token)) return;

      const duration = Math.max(
        0,
        Math.min(3600000, this.number(milliseconds)),
      );

      await new Promise((resolve) => {
        const entry = {
          timer: null,
          finish: null,
        };

        entry.finish = () => {
          clearTimeout(entry.timer);
          this.pendingWaits.delete(entry);
          resolve();
        };

        entry.timer = setTimeout(entry.finish, duration);

        this.pendingWaits.add(entry);
      });
    }

    evaluate(block, sprite, depth = 0) {
      if (!block) return 0;

      if (depth > 250) {
        throw new Error("Expression is too deeply nested.");
      }

      const input = (name) =>
        this.evaluate(this.inputBlock(block, name), sprite, depth + 1);

      const num = (name) => this.number(input(name));

      switch (block.type) {
        case "math_number":
          return this.number(this.field(block, "NUM", 0));

        case "text":
          return String(this.field(block, "TEXT")).slice(0, 10000);

        case "logic_boolean":
          return this.field(block, "BOOL") === "TRUE";

        case "creative_x":
          return sprite.x;

        case "creative_y":
          return sprite.y;

        case "creative_mouse_x":
          return this.mouse.x;

        case "creative_mouse_y":
          return this.mouse.y;

        case "creative_mouse_down":
          return this.mouse.down;

        case "creative_key_pressed":
          return this.keys.has(
            this.normalizeKey(String(this.field(block, "KEY"))),
          );

        case "creative_touching_edge":
          return CreativeSprites.touchingEdge(
            sprite,
            this.canvas.width,
            this.canvas.height,
          );

        case "creative_touching_sprite":
          return this.project.sprites.some(
            (other) =>
              other.id !== sprite.id &&
              other.name === this.field(block, "NAME") &&
              CreativeSprites.touchingSprite(sprite, other),
          );

        case "creative_get_variable":
          return this.variables.get(String(this.field(block, "NAME"))) ?? 0;

        case "creative_random": {
          const a = num("MIN");
          const b = num("MAX");

          const min = Math.ceil(Math.min(a, b));
          const max = Math.floor(Math.max(a, b));

          if (max < min) return a;

          return Math.floor(Math.random() * (max - min + 1)) + min;
        }

        case "math_arithmetic": {
          const a = num("A");
          const b = num("B");

          switch (this.field(block, "OP")) {
            case "ADD":
              return this.number(a + b);
            case "MINUS":
              return this.number(a - b);
            case "MULTIPLY":
              return this.number(a * b);
            case "DIVIDE":
              return b === 0 ? 0 : this.number(a / b);
            case "POWER":
              return this.number(a ** b);
            default:
              return 0;
          }
        }

        case "math_modulo": {
          const divisor = num("DIVISOR");

          return divisor === 0 ? 0 : num("DIVIDEND") % divisor;
        }

        case "logic_compare": {
          const a = input("A");
          const b = input("B");

          switch (this.field(block, "OP")) {
            case "EQ":
              return a === b;
            case "NEQ":
              return a !== b;
            case "LT":
              return a < b;
            case "LTE":
              return a <= b;
            case "GT":
              return a > b;
            case "GTE":
              return a >= b;
            default:
              return false;
          }
        }

        case "logic_operation":
          return this.field(block, "OP") === "AND"
            ? Boolean(input("A") && input("B"))
            : Boolean(input("A") || input("B"));

        case "logic_negate":
          return !input("BOOL");

        default:
          return 0;
      }
    }

    async executeChain(first, sprite, token, depth = 0) {
      if (depth > 250) {
        throw new Error("Script is too deeply nested.");
      }

      let block = first;

      while (block && this.active(token)) {
        if (block.disabled !== true && block.enabled !== false) {
          await this.executeBlock(block, sprite, token, depth);
        }

        if (!this.active(token)) break;

        this.render();

        // Yield to the browser so Stop remains responsive.
        await this.delay(0, token);

        block = block.next?.block || null;
      }
    }

    async executeBlock(block, sprite, token, depth) {
      const input = (name) =>
        this.evaluate(this.inputBlock(block, name), sprite);

      const num = (name) => this.number(input(name));

      const executeInput = (name) =>
        this.executeChain(
          this.inputBlock(block, name),
          sprite,
          token,
          depth + 1,
        );

      switch (block.type) {
        case "creative_move": {
          const angle = (sprite.direction * Math.PI) / 180;

          sprite.x += Math.sin(angle) * num("STEPS");
          sprite.y += Math.cos(angle) * num("STEPS");
          break;
        }

        case "creative_turn":
          sprite.direction = (sprite.direction + num("ANGLE")) % 360;
          break;

        case "creative_goto":
          sprite.x = num("X");
          sprite.y = num("Y");
          break;

        case "creative_change_x":
          sprite.x += num("AMOUNT");
          break;

        case "creative_change_y":
          sprite.y += num("AMOUNT");
          break;

        case "creative_direction":
          sprite.direction = num("ANGLE") % 360;
          break;

        case "creative_say":
          sprite.speech = String(input("MESSAGE")).slice(0, 1000);
          break;

        case "creative_say_for":
          sprite.speech = String(input("MESSAGE")).slice(0, 1000);

          this.render();

          await this.delay(num("SECONDS") * 1000, token);

          if (this.active(token)) {
            sprite.speech = "";
          }

          break;

        case "creative_show":
          sprite.visible = true;
          break;

        case "creative_hide":
          sprite.visible = false;
          break;

        case "creative_size":
          sprite.size = Math.max(1, Math.min(500, num("SIZE")));
          break;

        case "creative_change_size":
          sprite.size = Math.max(1, Math.min(500, sprite.size + num("SIZE")));
          break;

        case "creative_wait":
          await this.delay(num("SECONDS") * 1000, token);
          break;

        case "creative_repeat": {
          const count = Math.max(
            0,
            Math.min(1000000, Math.floor(num("TIMES"))),
          );

          for (let i = 0; i < count && this.active(token); i++) {
            await executeInput("DO");
            await this.delay(0, token);
          }

          break;
        }

        case "creative_forever":
          while (this.active(token)) {
            await executeInput("DO");
            await this.delay(16, token);
          }
          break;

        case "creative_if":
          if (input("CONDITION")) {
            await executeInput("DO");
          }
          break;

        case "creative_if_else":
          await executeInput(input("CONDITION") ? "DO" : "ELSE");
          break;

        case "creative_set_variable":
          this.variables.set(String(this.field(block, "NAME")), input("VALUE"));
          break;

        case "creative_change_variable": {
          const name = String(this.field(block, "NAME"));

          const current = this.number(this.variables.get(name) ?? 0);

          this.variables.set(name, this.number(current + num("VALUE")));

          break;
        }

        case "creative_stop":
          this.stop();
          break;
      }
    }

    launch(root, sprite, token, eventId) {
      if (!this.active(token)) return;

      if (root.disabled === true || root.enabled === false) {
        return;
      }

      if (eventId && this.activeEvents.has(eventId)) {
        return;
      }

      if (this.activeTasks >= 100) {
        return;
      }

      if (eventId) {
        this.activeEvents.add(eventId);
      }

      this.activeTasks++;

      this.executeChain(root.next?.block || null, sprite, token)
        .catch((error) => {
          if (this.active(token)) {
            this.stop();
            this.onError(error);
          }
        })
        .finally(() => {
          if (token !== this.runId) return;

          this.activeTasks = Math.max(0, this.activeTasks - 1);

          if (eventId) {
            this.activeEvents.delete(eventId);
          }
        });
    }

    triggerKey(key) {
      if (!this.running || !this.project) return;

      const token = this.runId;

      for (const sprite of this.project.sprites) {
        this.roots(sprite).forEach((root, index) => {
          if (
            root.type === "creative_key_event" &&
            this.field(root, "KEY") === key
          ) {
            this.launch(root, sprite, token, `${sprite.id}:${index}`);
          }
        });
      }
    }

    start(project) {
      this.stop();

      this.project = CreativeProject.clone(project);

      this.variables.clear();
      this.keys.clear();
      this.activeEvents.clear();

      this.running = true;
      this.activeTasks = 0;

      const token = ++this.runId;

      this.onStatus("Running");
      this.render();

      for (const sprite of this.project.sprites) {
        for (const root of this.roots(sprite)) {
          if (root.type === "creative_start") {
            this.launch(root, sprite, token);
          }
        }
      }

      this.canvas.focus();
    }

    stop() {
      this.running = false;
      this.runId++;

      this.keys.clear();
      this.activeEvents.clear();
      this.activeTasks = 0;

      for (const wait of [...this.pendingWaits]) {
        wait.finish();
      }

      this.pendingWaits.clear();

      this.onStatus("Stopped");
    }

    destroy() {
      this.stop();

      for (const remove of this.listeners) {
        remove();
      }

      this.listeners = [];
    }
  }

  window.CreativeRuntime = CreativeRuntime;
})();
