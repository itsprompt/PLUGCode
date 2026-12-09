(() => {
  function createSprite(name = "Sprite 1") {
    return {
      id: crypto.randomUUID(),
      name,
      x: 0,
      y: 0,
      direction: 90,
      size: 100,
      visible: true,
      color: "#ffb000",
      shape: "flower",
      speech: "",
      blocks: {},
    };
  }

  function drawShape(ctx, sprite) {
    ctx.fillStyle = sprite.color;

    switch (sprite.shape) {
      case "circle":
        ctx.beginPath();
        ctx.arc(0, 0, 23, 0, Math.PI * 2);
        ctx.fill();
        break;

      case "square":
        ctx.beginPath();
        ctx.roundRect(-23, -23, 46, 46, 7);
        ctx.fill();
        break;

      case "triangle":
        ctx.beginPath();
        ctx.moveTo(0, -27);
        ctx.lineTo(25, 22);
        ctx.lineTo(-25, 22);
        ctx.closePath();
        ctx.fill();
        break;

      case "flower":
      default: {
        ctx.beginPath();

        for (let i = 0; i <= 180; i++) {
          const angle = (i / 180) * Math.PI * 2;
          const radius = 23 + 4 * Math.cos(angle * 6);

          const x = Math.cos(angle) * radius;
          const y = Math.sin(angle) * radius;

          if (i === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }

        ctx.closePath();
        ctx.moveTo(10, 0);
        ctx.arc(0, 0, 10, 0, Math.PI * 2);

        ctx.fill("evenodd");
        break;
      }
    }
  }

  function drawSprite(ctx, sprite, width, height) {
    if (!sprite.visible) return;

    const x = width / 2 + sprite.x;
    const y = height / 2 - sprite.y;
    const scale = sprite.size / 100;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(((sprite.direction - 90) * Math.PI) / 180);
    ctx.scale(scale, scale);

    drawShape(ctx, sprite);

    ctx.restore();

    if (sprite.speech) {
      drawSpeech(ctx, String(sprite.speech), x, y - 30 * scale, width, height);
    }
  }

  function drawSpeech(ctx, message, x, y, width, height) {
    ctx.save();

    ctx.font = "13px Segoe UI, sans-serif";

    let display = message.slice(0, 100);

    while (ctx.measureText(display).width > width - 40 && display.length > 1) {
      display = display.slice(0, -1);
    }

    if (display !== message) {
      display = display.slice(0, -1) + "…";
    }

    const bubbleWidth = Math.max(45, ctx.measureText(display).width + 24);

    const bubbleHeight = 32;

    const bx = Math.max(5, Math.min(width - bubbleWidth - 5, x + 10));

    const by = Math.max(5, Math.min(height - bubbleHeight - 5, y - 40));

    ctx.beginPath();
    ctx.roundRect(bx, by, bubbleWidth, bubbleHeight, 9);

    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1.5;

    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#182230";
    ctx.textBaseline = "middle";
    ctx.fillText(display, bx + 12, by + bubbleHeight / 2);

    ctx.restore();
  }

  function render(canvas, project) {
    const ctx = canvas.getContext("2d");

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = project.background || "#ffffff";

    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (const sprite of project.sprites) {
      drawSprite(ctx, sprite, canvas.width, canvas.height);
    }
  }

  function thumbnail(canvas, sprite) {
    const ctx = canvas.getContext("2d");

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.save();
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.scale(0.75, 0.75);

    drawShape(ctx, sprite);

    ctx.restore();
  }

  function radius(sprite) {
    return (27 * sprite.size) / 100;
  }

  function touchingEdge(sprite, width = 480, height = 360) {
    const r = radius(sprite);

    return (
      sprite.x - r <= -width / 2 ||
      sprite.x + r >= width / 2 ||
      sprite.y - r <= -height / 2 ||
      sprite.y + r >= height / 2
    );
  }

  function touchingSprite(a, b) {
    if (!a.visible || !b.visible) return false;

    return Math.hypot(a.x - b.x, a.y - b.y) <= radius(a) + radius(b);
  }

  window.CreativeSprites = {
    createSprite,
    drawSprite,
    render,
    thumbnail,
    touchingEdge,
    touchingSprite,
  };
})();
