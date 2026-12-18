/* ==========================================================================
   Vaibhav Kumar — Full-Screen Continuous Block-Robot & Particle Engine
   - Blocks fly in across the full viewport to build the humanoid robot while
     the portfolio cards materialize simultaneously.
   - Continuously animates in the background across the entire screen:
     drifting full-screen blocks/particles + living robot blocks detaching
     and re-docking smoothly in low contrast behind foreground content.
   ========================================================================== */

(function () {
  const stage = document.getElementById("scene-stage");
  const canvas = document.getElementById("robot-blocks-canvas");
  const skipBtn = document.getElementById("skip-intro-btn");
  const replayBtn = document.getElementById("replay-blocks-btn");
  const motionControls = skipBtn ? skipBtn.parentElement : null;
  const humanSvg = document.querySelector(".scene-human");

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const urlParams = new URLSearchParams(window.location.search);
  const skipOnLoad = urlParams.get("skip") === "1" || Boolean(window.location.hash);

  // 16x22 modular block blueprint for a left-facing humanoid robot
  const ROBOT_BLUEPRINT = [
    "......######....",
    "....##########..",
    "...############.",
    "..######++######",
    "..####****######",
    "..####****###+##",
    "..###########+##",
    "...##########...",
    "....########....",
    "......####......",
    "......+##+......",
    "......####......",
    "....########....",
    "..############..",
    ".##############.",
    ".###+######+###.",
    ".##############.",
    "..############..",
    "..############..",
    "..###+####+###..",
    "...##########...",
    "...##########..."
  ];

  let width = 0;
  let height = 0;
  let blocks = [];
  let ambientBlocks = [];
  let animFrameId = null;
  let assemblyStart = 0;
  const ASSEMBLY_DURATION = 1650;
  let settled = false;

  function syncHumanViewBox() {
    if (!humanSvg) return;
    if (window.innerWidth < 768) {
      humanSvg.setAttribute("viewBox", "210 155 460 540");
      humanSvg.setAttribute("preserveAspectRatio", "xMinYMid meet");
    } else {
      humanSvg.setAttribute("viewBox", "0 0 1200 720");
      humanSvg.setAttribute("preserveAspectRatio", "xMidYMid slice");
    }
  }

  function easeOutExpo(t) {
    return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
  }

  function resizeCanvas() {
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  function buildRobotBlocks(instant) {
    blocks = [];
    const rows = ROBOT_BLUEPRINT.length;
    const cols = ROBOT_BLUEPRINT[0].length;

    const cellSize = width < 640
      ? Math.max(10, Math.floor(width / 34))
      : Math.min(22, Math.max(15, Math.floor(height / 34)));
    const gap = Math.max(2, Math.floor(cellSize * 0.14));
    const step = cellSize + gap;
    const totalW = cols * step;
    const totalH = rows * step;

    const originX = width < 640
      ? Math.round(width * 0.46)
      : Math.round(width * 0.65 - totalW * 0.5);
    const originY = Math.round(height * 0.52 - totalH * 0.5);

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const ch = ROBOT_BLUEPRINT[r][c];
        if (ch === ".") continue;

        const targetX = originX + c * step;
        const targetY = originY + r * step;

        // Spawn from across the full screen so blocks sweep from all edges to build the robot
        const startX = ((r * 197 + c * 313) % Math.max(320, width));
        const startY = ((r * 271 + c * 149) % Math.max(320, height));

        const isPerimeter =
          r === 0 ||
          r === rows - 1 ||
          c <= 1 ||
          c >= cols - 2 ||
          ROBOT_BLUEPRINT[r][c - 1] === "." ||
          ROBOT_BLUEPRINT[r][c + 1] === ".";

        blocks.push({
          type: ch,
          row: r,
          col: c,
          targetX: targetX,
          targetY: targetY,
          startX: instant ? targetX : startX,
          startY: instant ? targetY : startY,
          size: cellSize,
          delay: instant ? 0 : ((rows - r) * 16 + (c % 5) * 32),
          duration: instant ? 1 : 850 + ((r * 17 + c * 29) % 450),
          phase: r * 0.38 + c * 0.29,
          perimeter: isPerimeter,
          cycleOffset: ((r * 41 + c * 67) % 100) / 100
        });
      }
    }

    // Full-screen continuously drifting blocks & particles across 100% of the viewport
    const bgCount = width < 640 ? 42 : 76;
    ambientBlocks = [];
    for (let i = 0; i < bgCount; i++) {
      const isSquareBlock = i % 2 === 0;
      ambientBlocks.push({
        x: Math.random() * width,
        y: Math.random() * height,
        size: isSquareBlock ? (Math.random() * 8 + 5) : (Math.random() * 1.8 + 0.8),
        isBlock: isSquareBlock,
        filled: i % 6 === 0,
        vx: (Math.random() - 0.5) * 0.45,
        vy: -(Math.random() * 0.42 + 0.14),
        alpha: isSquareBlock ? (Math.random() * 0.24 + 0.10) : (Math.random() * 0.42 + 0.14),
        green: i % 4 !== 0,
        pulsePhase: Math.random() * Math.PI * 2
      });
    }
  }

  function settleIntoAmbient() {
    if (settled) return;
    settled = true;

    if (stage) {
      stage.classList.remove("is-assembling");
      stage.classList.add("is-ambient");
    }
    if (motionControls) {
      motionControls.classList.add("is-hidden");
    }
  }

  function snapInstant() {
    document.body.classList.add("skip-instant");
    settleIntoAmbient();
    for (let i = 0; i < blocks.length; i++) {
      blocks[i].startX = blocks[i].targetX;
      blocks[i].startY = blocks[i].targetY;
      blocks[i].delay = 0;
    }
    drawScene(performance.now());
  }

  function replayAssembly() {
    if (prefersReducedMotion) return;
    document.body.classList.remove("skip-instant");
    settled = false;
    if (stage) {
      stage.classList.remove("is-ambient");
      stage.classList.add("is-assembling");
    }
    if (motionControls) {
      motionControls.classList.remove("is-hidden");
    }
    buildRobotBlocks(false);
    assemblyStart = performance.now();
  }

  function drawScene(now) {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, width, height);

    const elapsed = Math.max(0, now - assemblyStart);
    if (!settled && elapsed >= ASSEMBLY_DURATION) {
      settleIntoAmbient();
    }

    const timeSec = now * 0.001;

    // 1. Full-screen continuously moving background blocks & dust motes
    for (let i = 0; i < ambientBlocks.length; i++) {
      const m = ambientBlocks[i];
      if (!prefersReducedMotion) {
        m.x += m.vx;
        m.y += m.vy;
        if (m.y < -20) {
          m.y = height + 20;
          m.x = Math.random() * width;
        }
        if (m.x < -20) m.x = width + 20;
        if (m.x > width + 20) m.x = -20;
      }

      const wave = prefersReducedMotion ? 1 : (0.75 + 0.25 * Math.sin(timeSec * 1.4 + m.pulsePhase));
      const rgb = m.green ? "74, 222, 128" : "255, 255, 255";
      const alpha = (m.alpha * wave).toFixed(3);

      if (m.isBlock) {
        if (m.filled) {
          ctx.fillStyle = "rgba(" + rgb + ", " + (m.alpha * 0.45 * wave).toFixed(3) + ")";
          ctx.fillRect(m.x, m.y, m.size, m.size);
        }
        ctx.strokeStyle = "rgba(" + rgb + ", " + alpha + ")";
        ctx.lineWidth = 1;
        ctx.strokeRect(m.x + 0.5, m.y + 0.5, m.size - 1, m.size - 1);
      } else {
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.size, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(" + rgb + ", " + alpha + ")";
        ctx.fill();
      }
    }

    // 2. Robot blocks: initial full-screen assembly -> continuous living movement
    for (let i = 0; i < blocks.length; i++) {
      const b = blocks[i];
      let progress = 1;
      if (!prefersReducedMotion && !settled) {
        const localT = Math.max(0, Math.min(1, (elapsed - b.delay) / b.duration));
        progress = easeOutExpo(localT);
      }

      let liveOffsetX = 0;
      let liveOffsetY = 0;
      let liveScale = 1;

      if (!prefersReducedMotion) {
        // Gentle harmonic movement across every block continuously
        liveOffsetX = Math.sin(timeSec * 1.15 + b.phase) * (settled ? 2.4 : 0.6);
        liveOffsetY = Math.cos(timeSec * 1.05 + b.phase) * (settled ? 3.0 : 0.7);

        // Perimeter blocks periodically drift outward & smoothly re-dock into the robot
        if (settled && b.perimeter) {
          const cycle = (timeSec * 0.16 + b.cycleOffset) % 1;
          if (cycle > 0.72) {
            const p = Math.sin(((cycle - 0.72) / 0.28) * Math.PI);
            liveOffsetX += Math.cos(b.phase * 2.1) * 26 * p;
            liveOffsetY += Math.sin(b.phase * 1.7) * 22 * p;
            liveScale = 1 - 0.18 * p;
          }
        }
      }

      const x = b.startX + (b.targetX - b.startX) * progress + liveOffsetX;
      const y = b.startY + (b.targetY - b.startY) * progress + liveOffsetY;
      const size = b.size * (0.55 + 0.45 * progress) * liveScale;

      if (b.type === "*") {
        const visorPulse = prefersReducedMotion ? 0.9 : (0.72 + 0.28 * Math.sin(timeSec * 2.2));
        ctx.fillStyle = "rgba(74, 222, 128, " + visorPulse.toFixed(3) + ")";
        ctx.fillRect(x, y, size, size);
      } else if (b.type === "+") {
        const seamWave = prefersReducedMotion ? 0.65 : (0.45 + 0.4 * Math.sin(timeSec * 2.0 - b.row * 0.35));
        ctx.fillStyle = "rgba(20, 83, 45, 0.85)";
        ctx.fillRect(x, y, size, size);
        ctx.strokeStyle = "rgba(74, 222, 128, " + seamWave.toFixed(3) + ")";
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 0.5, y + 0.5, size - 1, size - 1);
      } else {
        ctx.fillStyle = "rgba(10, 18, 13, 0.90)";
        ctx.fillRect(x, y, size, size);
        const rimAlpha = progress < 0.98
          ? 0.55
          : (0.22 + 0.14 * Math.sin(timeSec * 1.5 - b.row * 0.25));
        ctx.strokeStyle = "rgba(74, 222, 128, " + rimAlpha.toFixed(3) + ")";
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 0.5, y + 0.5, size - 1, size - 1);
      }
    }

    if (!prefersReducedMotion) {
      animFrameId = window.requestAnimationFrame(drawScene);
    }
  }

  if (skipBtn) {
    skipBtn.addEventListener("click", snapInstant);
  }

  if (replayBtn) {
    replayBtn.addEventListener("click", replayAssembly);
  }

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && !settled) {
      snapInstant();
    }
  });

  syncHumanViewBox();
  resizeCanvas();

  if (prefersReducedMotion || skipOnLoad) {
    document.body.classList.add("skip-instant");
    buildRobotBlocks(true);
    settleIntoAmbient();
    drawScene(performance.now());
  } else {
    buildRobotBlocks(false);
    assemblyStart = performance.now();
    animFrameId = window.requestAnimationFrame(drawScene);
  }

  window.addEventListener("resize", function () {
    syncHumanViewBox();
    resizeCanvas();
    buildRobotBlocks(settled || prefersReducedMotion);
    if (prefersReducedMotion) {
      drawScene(performance.now());
    }
  });
})();
