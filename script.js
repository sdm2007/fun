const MAX_NO_CLICKS = 50;

const NO_PROMPTS = [
  "Are you sure?",
  "Think again.",
  "Really, think again.",
  "You literally said you wanted to visit there.",
  "Are you completely sure about that?",
  "Give it a second thought.",
  "The crocodiles are already waiting.",
  "Still no? Look at the yes button.",
  "That no button is running out of room.",
  "You know you want to go.",
  "I know you want to go.",
  "Just one quiet walk by the water.",
  "Why are you chasing the no button?",
  "Yes is getting harder to miss.",
  "The lily pads look great right now.",
  "Even the reeds are swaying for you.",
  "No is not the answer you meant.",
  "Take another look at that blue button.",
  "Okay, I will buy extra snacks too.",
  "We can go see the crocodiles up close.",
  "You are testing how big yes can get.",
  "The bench by the water is still free.",
  "Golden hour is going to be nice.",
  "Almost everyone says yes by now.",
  "Your cursor looks tired from chasing no.",
  "Just one click on yes and we are set.",
  "The water ripples are getting impatient.",
  "This red ink is starting to worry.",
  "You told me you wanted to go to this pond.",
  "That is literally why I am asking you.",
  "Still holding out? Yes is right there.",
  "We will only stay as long as you want.",
  "Fresh air by the pond fixes everything.",
  "The crocodiles are sunbathing right now.",
  "Please reconsider.",
  "You are really making me work for this.",
  "The blue button is practically a billboard now.",
  "Are you just clicking no for fun?",
  "Okay, that one actually hurt a little.",
  "My optimism is hanging by a thread.",
  "Seriously, just tap yes.",
  "Don't leave the crocodiles waiting.",
  "Still time to switch to yes.",
  "Think of the pond walk.",
  "Okay, I admire the commitment.",
  "Even the water is judging that no click.",
  "I am still not giving up on this walk.",
  "Please?",
  "Are you really doing this?",
  "You are breaking my heart, but it's okay.",
];

function getNoPrompt(count) {
  const index = Math.min(count, MAX_NO_CLICKS) - 1;
  return NO_PROMPTS[index];
}

// DOM elements
const askView = document.getElementById("ask-view");

const yesBtn = document.getElementById("yes-btn");
const noBtn = document.getElementById("no-btn");
const redInkPrompt = document.getElementById("red-ink-prompt");
const kaomojiMood = document.getElementById("kaomoji-mood");
const glassShatter = document.getElementById("glass-shatter");
const yesModal = document.getElementById("yes-modal");

const waterCanvas = document.getElementById("water-canvas");
const stoneBtn = document.getElementById("stone-btn");

// State
let noCount = 0;
let noPos = null;

// ----------------------------------------------------------------------------
// Step 1: Ask view interactions
// ----------------------------------------------------------------------------
function rectsOverlap(a, b, buffer = 16) {
  return !(
    a.right + buffer < b.left ||
    a.left - buffer > b.right ||
    a.bottom + buffer < b.top ||
    a.top - buffer > b.bottom
  );
}

function clampNoPosition(x, y, width, height) {
  const margin = 20;
  const vw = document.documentElement.clientWidth;
  const vh = document.documentElement.clientHeight;
  const maxX = Math.max(margin, vw - width - margin);
  const maxY = Math.max(margin, vh - height - margin);
  return {
    x: Math.round(Math.min(Math.max(margin, x), maxX)),
    y: Math.round(Math.min(Math.max(margin, y), maxY)),
    maxX,
    maxY,
    margin,
  };
}

function moveNoButton() {
  const noRect = noBtn.getBoundingClientRect();
  const yesRect = yesBtn.getBoundingClientRect();
  const cardEl = document.querySelector(".card");
  const cardRect = cardEl ? cardEl.getBoundingClientRect() : yesRect;
  const stoneRect = stoneBtn ? stoneBtn.getBoundingClientRect() : null;

  if (!noBtn.classList.contains("btn--no-floating")) {
    const start = clampNoPosition(noRect.left, noRect.top, noRect.width, noRect.height);
    noPos = { x: start.x, y: start.y };
    // Move to body so fixed positioning is relative to the viewport, not an animated parent
    document.body.appendChild(noBtn);
    noBtn.classList.add("btn--no-floating");
    noBtn.style.transform = `translate3d(${noPos.x}px, ${noPos.y}px, 0)`;
    // Force layout so the next transform transitions smoothly from the starting spot
    void noBtn.offsetWidth;
  }

  const bounds = clampNoPosition(noPos.x, noPos.y, noRect.width, noRect.height);
  let nextX = bounds.x;
  let nextY = bounds.y;
  let foundSafeSpot = false;

  // Try up to 60 random positions in open water outside the card (where text lives) & Throw stone button
  for (let attempt = 0; attempt < 60; attempt += 1) {
    const candidateX =
      bounds.margin + Math.random() * Math.max(1, bounds.maxX - bounds.margin);
    const candidateY =
      bounds.margin + Math.random() * Math.max(1, bounds.maxY - bounds.margin);
    const candidateRect = {
      left: candidateX,
      top: candidateY,
      right: candidateX + noRect.width,
      bottom: candidateY + noRect.height,
    };

    const hitsCard = rectsOverlap(candidateRect, cardRect, 14);
    const hitsYes = rectsOverlap(candidateRect, yesRect, 14);
    const hitsStone = stoneRect ? rectsOverlap(candidateRect, stoneRect, 12) : false;
    const movedEnough =
      Math.hypot(candidateX - noPos.x, candidateY - noPos.y) > 75 ||
      bounds.maxX - bounds.margin < 90;

    if (!hitsCard && !hitsYes && !hitsStone && movedEnough) {
      nextX = candidateX;
      nextY = candidateY;
      foundSafeSpot = true;
      break;
    }
  }

  // Deterministic fallback into the largest open band around the card (top, bottom, left, or right)
  if (!foundSafeSpot) {
    const bands = [];
    if (cardRect.left - bounds.margin >= noRect.width + 14) {
      bands.push({
        x1: bounds.margin,
        x2: cardRect.left - noRect.width - 14,
        y1: bounds.margin,
        y2: bounds.maxY,
      });
    }
    if (bounds.maxX - (cardRect.right + 14) >= 1) {
      bands.push({
        x1: cardRect.right + 14,
        x2: bounds.maxX,
        y1: bounds.margin,
        y2: bounds.maxY,
      });
    }
    if (cardRect.top - bounds.margin >= noRect.height + 14) {
      bands.push({
        x1: bounds.margin,
        x2: bounds.maxX,
        y1: bounds.margin,
        y2: cardRect.top - noRect.height - 14,
      });
    }
    if (bounds.maxY - (cardRect.bottom + 14) >= 1) {
      bands.push({
        x1: bounds.margin,
        x2: bounds.maxX,
        y1: cardRect.bottom + 14,
        y2: bounds.maxY,
      });
    }

    if (bands.length > 0) {
      const band = bands[Math.floor(Math.random() * bands.length)];
      nextX = band.x1 + Math.random() * Math.max(0, band.x2 - band.x1);
      nextY = band.y1 + Math.random() * Math.max(0, band.y2 - band.y1);
    }
  }

  const clamped = clampNoPosition(nextX, nextY, noRect.width, noRect.height);
  noPos = { x: clamped.x, y: clamped.y };
  requestAnimationFrame(() => {
    noBtn.style.transform = `translate3d(${noPos.x}px, ${noPos.y}px, 0)`;
  });
}

window.addEventListener("resize", () => {
  if (!noPos || askView.hidden) return;
  const noRect = noBtn.getBoundingClientRect();
  const clamped = clampNoPosition(noPos.x, noPos.y, noRect.width, noRect.height);
  noPos = { x: clamped.x, y: clamped.y };
  noBtn.style.transform = `translate3d(${noPos.x}px, ${noPos.y}px, 0)`;
});

const MOCK_PROMPTS = [
  "HAHA! Rejected again!",
  "Skill issue.",
  "Aww, poor thing!",
  "Not again!",
  "LOL!",
  "Look at her getting sadder.",
  "Still no? That is rough.",
  "She clearly prefers clicking no.",
  "Keep begging, maybe it works.",
  "She is literally trembling now.",
  "Haha, look at those little tears.",
  "You are losing to a tiny button.",
  "Bestie, just give up already.",
  "That white fur is soaked in tears.",
];

const KAOMOJI_REACTIONS = [
  ":(",
  "(˘･_･˘)",
  "(｡•́︿•̀｡)",
  "(╯︵╰,)",
  "(っ- ‸ – ς)",
  "(ಥ﹏ಥ)",
  "(T_T)",
  "(；′⌒`)",
  "(︶^︶)",
  "(｡╯︵╰｡)",
  "(´･_･`)",
  "(⊙_⊙;)",
  "(・_・;)",
  "(✖╭╮✖)",
  "(´；ω；`)",
  "(ノ_<。)",
  "(｡•́ - •̀｡)",
  "(｡•́_•̀｡)",
  "(っ˘̩╭╮˘̩)っ",
  "(´-﹏-`；)",
  "(｡T ω T｡)",
  "(╥_╥)",
  "(ಥ_ಥ)",
  "(︶︹︺)",
  "( ；∀；)",
  "(´；д；`)",
  "(p_-)",
  "(o;TωT)o",
  "(｡ŏ﹏ŏ)",
  "(・へ・)",
  "(˘̩╭╮˘̩)",
  "( ﾟДﾟ)b",
  "(｡•́︿•̀｡)ﾉ",
  "(-_-;)",
  "(´･ω･`)",
  "(ó﹏ò｡)",
  "(っ´ω`)ﾉ(╥ω╥)",
  "(╯_╰)",
  "(μ_μ)",
  "(｡•́ - •̀｡)...",
  "(；ω；｀)",
  "(ಥ⌣ಥ)",
  "( ；´Д｀)",
  "(´・ω・｀)",
  "(ノ_・。)",
  "(｡•́︿•̀｡) ?",
  "(っ- ‸ - ς)",
  "(T⌓T)",
  "(ಥ﹏ಥ) ...",
  "(╥﹏╥)",
];

function updateKaomoji(count) {
  if (!kaomojiMood) return;
  const index = Math.min(count, MAX_NO_CLICKS) - 1;
  kaomojiMood.textContent = KAOMOJI_REACTIONS[index];
  kaomojiMood.classList.remove("kaomoji-mood--pop");
  void kaomojiMood.offsetWidth;
  kaomojiMood.classList.add("kaomoji-mood--pop");
}

noBtn.addEventListener("click", () => {
  if (noCount >= MAX_NO_CLICKS) return;
  noCount += 1;

  const whiteText = getNoPrompt(noCount);
  const isFinal = noCount >= MAX_NO_CLICKS;

  updateKaomoji(noCount);
  redInkPrompt.textContent = isFinal ? `${whiteText} (╥﹏╥)` : whiteText;
  redInkPrompt.classList.remove("red-ink--animate");
  void redInkPrompt.offsetWidth;
  redInkPrompt.classList.add("red-ink--animate");

  // Animate Yes & No buttons
  yesBtn.classList.add("btn--yes-alive");
  noBtn.classList.add("btn--no-nervous");

  // Smaller, steady Yes growth across 50 Nos so it never shifts the screen
  const fontSize = (15 + noCount * 0.7).toFixed(1);
  const padY = (10 + noCount * 0.35).toFixed(1);
  const padX = (22 + noCount * 1.1).toFixed(1);

  yesBtn.style.fontSize = `${fontSize}px`;
  yesBtn.style.padding = `${padY}px ${padX}px`;

  if (isFinal) {
    noBtn.hidden = true;
    yesBtn.disabled = true;
    yesBtn.classList.remove("btn--yes-alive");
    if (glassShatter) {
      glassShatter.hidden = false;
    }
    const cardEl = document.querySelector(".card");
    if (cardEl) {
      cardEl.classList.remove("screen-shatter-shake");
      void cardEl.offsetWidth;
      cardEl.classList.add("screen-shatter-shake");
    }
    return;
  }

  // Move the No button smoothly inside the viewport
  moveNoButton();
});

yesBtn.addEventListener("click", () => {
  if (kaomojiMood) kaomojiMood.textContent = "(●'◡'●) :)";
  if (glassShatter) glassShatter.hidden = true;
  noBtn.hidden = true;
  redInkPrompt.textContent = "";

  if (yesModal) {
    yesModal.hidden = false;
  }
});

// ----------------------------------------------------------------------------
// Interactive Pond Water Background & Stone Skipping
// ----------------------------------------------------------------------------
(function initPondWater() {
  if (!waterCanvas) return;
  const ctx = waterCanvas.getContext("2d");
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let dpr = 1;

  const ripples = [];
  const droplets = [];
  const stones = [];
  const glints = [];
  const bgLeaves = [];

  const pointer = {
    x: -9999,
    y: -9999,
    vx: 0,
    vy: 0,
    active: false,
    lastWakeTime: 0,
  };

  function seedWaterDetails() {
    glints.length = 0;
    bgLeaves.length = 0;

    const glintCount = Math.min(48, Math.max(20, Math.floor((width * height) / 26000)));
    for (let i = 0; i < glintCount; i += 1) {
      glints.push({
        x: Math.random() * width,
        y: Math.random() * height,
        phase: Math.random() * Math.PI * 2,
        speed: 0.2 + Math.random() * 0.35,
        size: 1.2 + Math.random() * 2.2,
      });
    }

    const leafCount = 6;
    for (let i = 0; i < leafCount; i += 1) {
      bgLeaves.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: 0.12 + Math.random() * 0.14,
        vy: 0.03 + (Math.random() - 0.5) * 0.06,
        size: 10 + Math.random() * 10,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.004,
      });
    }
  }

  function resizeCanvas() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = document.documentElement.clientWidth;
    height = document.documentElement.clientHeight;
    waterCanvas.width = Math.floor(width * dpr);
    waterCanvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seedWaterDetails();
  }

  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  function addRipple(x, y, maxRadius = 90, alpha = 0.42, rings = 3) {
    for (let i = 0; i < rings; i += 1) {
      ripples.push({
        x,
        y,
        radius: 4 + i * 6,
        maxRadius: maxRadius + i * 24,
        speed: 1.5 - i * 0.16,
        alpha: alpha * (1 - i * 0.22),
        delay: i * 5,
      });
    }
  }

  function addSplash(x, y, count = 8) {
    for (let i = 0; i < count; i += 1) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const speed = 1.2 + Math.random() * 2.4;
      droplets.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.2,
        radius: 1.5 + Math.random() * 1.8,
        life: 1,
      });
    }
  }

  // Move water with cursor
  window.addEventListener("pointermove", (event) => {
    const dx = event.clientX - pointer.x;
    const dy = event.clientY - pointer.y;
    pointer.vx = pointer.active ? dx : 0;
    pointer.vy = pointer.active ? dy : 0;
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.active = true;

    const now = performance.now();
    const speed = Math.hypot(pointer.vx, pointer.vy);
    const overUI = Boolean(event.target.closest(".card, button, input, a"));

    if (!overUI && speed > 4 && now - pointer.lastWakeTime > 48) {
      pointer.lastWakeTime = now;
      addRipple(pointer.x, pointer.y, Math.min(58, 26 + speed * 0.7), 0.24, 2);
    }
  });

  window.addEventListener("pointerleave", () => {
    pointer.active = false;
  });

  // Click anywhere on water to create ripples
  window.addEventListener("pointerdown", (event) => {
    if (event.target.closest(".card, button, input, a")) return;
    addRipple(event.clientX, event.clientY, 115, 0.48, 3);
    addSplash(event.clientX, event.clientY, 6);
  });

  // Throw stone in water
  if (stoneBtn) {
    stoneBtn.addEventListener("click", () => {
      const cardEl = document.querySelector(".card");
      const cardRect = cardEl ? cardEl.getBoundingClientRect() : null;

      // Pick an open water target outside the card
      let targetX = width * (Math.random() < 0.5 ? 0.16 : 0.84);
      let targetY = height * (0.22 + Math.random() * 0.56);

      if (cardRect) {
        const leftSpace = cardRect.left;
        const rightSpace = width - cardRect.right;
        const topSpace = cardRect.top;
        const bottomSpace = height - cardRect.bottom;

        if (leftSpace > 70 || rightSpace > 70) {
          const useLeft =
            leftSpace > rightSpace ? Math.random() < 0.7 : Math.random() < 0.3;
          if (useLeft && leftSpace > 60) {
            targetX = 36 + Math.random() * Math.max(20, leftSpace - 72);
          } else if (rightSpace > 60) {
            targetX =
              cardRect.right + 36 + Math.random() * Math.max(20, rightSpace - 72);
          }
        } else if (topSpace > 60 || bottomSpace > 60) {
          targetX = 40 + Math.random() * Math.max(40, width - 80);
          targetY =
            topSpace > bottomSpace
              ? 30 + Math.random() * Math.max(20, topSpace - 50)
              : cardRect.bottom + 24 + Math.random() * Math.max(20, bottomSpace - 80);
        }
      }

      const startX = width - 44;
      const startY = height - 40;

      stones.push({
        startX,
        startY,
        targetX,
        targetY,
        progress: 0,
        duration: 1.25,
        bouncesTriggered: [false, false, false],
      });
    });
  }

  let time = 0;

  function drawFrame() {
    time += 0.016;

    // 1. Deep 3D pond base gradient (sunlit sky reflection -> deeper water)
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, "#cfe2f0");
    grad.addColorStop(0.38, "#a8cbe2");
    grad.addColorStop(0.75, "#82b0cf");
    grad.addColorStop(1, "#6394b8");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // 2. Soft underwater sunlit glow
    const sunGlow = ctx.createRadialGradient(
      width * 0.3,
      height * 0.18,
      20,
      width * 0.35,
      height * 0.25,
      Math.max(width, height) * 0.7
    );
    sunGlow.addColorStop(0, "rgba(255, 253, 245, 0.34)");
    sunGlow.addColorStop(0.5, "rgba(210, 236, 250, 0.12)");
    sunGlow.addColorStop(1, "rgba(70, 120, 160, 0)");
    ctx.fillStyle = sunGlow;
    ctx.fillRect(0, 0, width, height);

    // 3. Flowing underwater caustic light bands
    ctx.save();
    for (let c = 0; c < 5; c += 1) {
      const baseY = height * (0.14 + c * 0.19);
      ctx.beginPath();
      for (let x = -40; x <= width + 40; x += 32) {
        const y =
          baseY +
          Math.sin(x * 0.005 + time * 0.9 + c * 1.4) * 28 +
          Math.cos(x * 0.009 - time * 0.65 + c) * 16;
        if (x === -40) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = "rgba(235, 248, 255, 0.14)";
      ctx.lineWidth = 26 + c * 6;
      ctx.lineCap = "round";
      ctx.stroke();
    }
    ctx.restore();

    // 4. 3D perspective surface swells (specular crest + trough shadow)
    const waveRows = 16;
    for (let r = 0; r < waveRows; r += 1) {
      const depthRatio = (r + 0.5) / waveRows;
      // Perspective foreshortening: tighter near top, wider near bottom
      const yBase = Math.pow(depthRatio, 1.18) * height;
      const amp = 4 + depthRatio * 7;

      ctx.beginPath();
      for (let x = 0; x <= width; x += 22) {
        let waveY =
          yBase +
          Math.sin(x * 0.011 - time * (1.1 + depthRatio * 0.4) + r * 0.9) * amp +
          Math.cos(x * 0.0055 + time * 0.75 + r * 1.7) * (amp * 0.55);

        if (pointer.active) {
          const dx = x - pointer.x;
          const dy = waveY - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 165) {
            const influence = 1 - dist / 165;
            waveY += Math.sin(dist * 0.09 - time * 5.2) * influence * 14;
          }
        }

        if (x === 0) ctx.moveTo(x, waveY);
        else ctx.lineTo(x, waveY);
      }

      // Soft trough shadow
      ctx.strokeStyle = `rgba(33, 72, 105, ${0.06 + depthRatio * 0.06})`;
      ctx.lineWidth = 2.4;
      ctx.stroke();

      // Sunlit crest highlight
      ctx.strokeStyle = `rgba(255, 255, 255, ${0.14 + (1 - depthRatio) * 0.12})`;
      ctx.lineWidth = 1.1;
      ctx.stroke();
    }

    // 5. Drifting 3D pond leaves with underwater shadows
    for (let i = 0; i < bgLeaves.length; i += 1) {
      const leaf = bgLeaves[i];
      leaf.x += leaf.vx;
      leaf.y += leaf.vy + Math.sin(time + i) * 0.08;
      leaf.angle += leaf.spin;

      if (pointer.active) {
        const dx = leaf.x - pointer.x;
        const dy = leaf.y - pointer.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 110 && dist > 1) {
          const push = (1 - dist / 110) * 1.1;
          leaf.x += (dx / dist) * push;
          leaf.y += (dy / dist) * push;
        }
      }

      if (leaf.x > width + 30) leaf.x = -30;
      if (leaf.y > height + 30) leaf.y = -30;
      if (leaf.y < -30) leaf.y = height + 30;

      // Shadow below leaf in water
      ctx.save();
      ctx.translate(leaf.x + 5, leaf.y + 8);
      ctx.rotate(leaf.angle);
      ctx.beginPath();
      ctx.ellipse(0, 0, leaf.size, leaf.size * 0.56, 0, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(25, 58, 86, 0.16)";
      ctx.fill();
      ctx.restore();

      // Leaf body
      ctx.save();
      ctx.translate(leaf.x, leaf.y);
      ctx.rotate(leaf.angle);
      ctx.beginPath();
      ctx.ellipse(0, 0, leaf.size, leaf.size * 0.56, 0, 0.25, Math.PI * 2 - 0.15);
      ctx.lineTo(0, 0);
      ctx.closePath();
      ctx.fillStyle = "rgba(74, 130, 114, 0.55)";
      ctx.fill();
      ctx.strokeStyle = "rgba(245, 250, 248, 0.35)";
      ctx.lineWidth = 0.9;
      ctx.stroke();
      ctx.restore();
    }

    // 6. Sunlit water sparkles
    for (let i = 0; i < glints.length; i += 1) {
      const g = glints[i];
      g.x += g.speed * 0.4;
      if (g.x > width + 10) g.x = -10;
      const shimmer = Math.max(0, Math.sin(time * 2.2 + g.phase));
      if (shimmer > 0.35) {
        const alpha = (shimmer - 0.35) * 0.65;
        ctx.beginPath();
        ctx.arc(g.x, g.y + Math.sin(time + g.phase) * 2, g.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 253, 246, ${alpha})`;
        ctx.fill();
      }
    }

    // 7. Soft cursor reflection on water
    if (pointer.active) {
      const aura = ctx.createRadialGradient(
        pointer.x,
        pointer.y,
        4,
        pointer.x,
        pointer.y,
        110
      );
      aura.addColorStop(0, "rgba(255, 253, 247, 0.28)");
      aura.addColorStop(1, "rgba(255, 253, 247, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(pointer.x, pointer.y, 110, 0, Math.PI * 2);
      ctx.fill();
    }

    // 8. Update & draw 3D perspective ripples
    for (let i = ripples.length - 1; i >= 0; i -= 1) {
      const r = ripples[i];
      if (r.delay > 0) {
        r.delay -= 1;
        continue;
      }
      r.radius += r.speed;
      const progress = r.radius / r.maxRadius;
      const currentAlpha = r.alpha * (1 - progress);

      if (currentAlpha <= 0.01 || r.radius >= r.maxRadius) {
        ripples.splice(i, 1);
        continue;
      }

      ctx.beginPath();
      ctx.ellipse(r.x, r.y, r.radius, r.radius * 0.56, 0, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255, 253, 247, ${currentAlpha * 1.25})`;
      ctx.lineWidth = 1.8;
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(
        r.x,
        r.y + 1.5,
        Math.max(1, r.radius - 2.2),
        Math.max(1, (r.radius - 2.2) * 0.56),
        0,
        0,
        Math.PI * 2
      );
      ctx.strokeStyle = `rgba(34, 76, 110, ${currentAlpha * 0.42})`;
      ctx.lineWidth = 1.1;
      ctx.stroke();
    }

    // Update & draw splash droplets
    for (let i = droplets.length - 1; i >= 0; i -= 1) {
      const d = droplets[i];
      d.x += d.vx;
      d.y += d.vy;
      d.vy += 0.11;
      d.life -= 0.032;

      if (d.life <= 0) {
        droplets.splice(i, 1);
        continue;
      }

      ctx.beginPath();
      ctx.arc(d.x, d.y, d.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(253, 251, 247, ${d.life * 0.75})`;
      ctx.fill();
    }

    // Update & draw skipping stones
    for (let i = stones.length - 1; i >= 0; i -= 1) {
      const s = stones[i];
      s.progress += 1 / (60 * s.duration);
      const t = Math.min(1, s.progress);

      const x = s.startX + (s.targetX - s.startX) * t;
      const baseY = s.startY + (s.targetY - s.startY) * t;

      // 3-skip arc
      let arcHeight = 0;
      if (t < 0.42) {
        const localT = t / 0.42;
        arcHeight = Math.sin(localT * Math.PI) * 58;
      } else if (t < 0.74) {
        const localT = (t - 0.42) / 0.32;
        arcHeight = Math.sin(localT * Math.PI) * 30;
        if (!s.bouncesTriggered[0]) {
          s.bouncesTriggered[0] = true;
          addRipple(x, baseY, 56, 0.36, 2);
          addSplash(x, baseY, 5);
        }
      } else {
        const localT = (t - 0.74) / 0.26;
        arcHeight = Math.sin(localT * Math.PI) * 14;
        if (!s.bouncesTriggered[1]) {
          s.bouncesTriggered[1] = true;
          addRipple(x, baseY, 68, 0.4, 2);
          addSplash(x, baseY, 6);
        }
      }

      const drawY = baseY - arcHeight;

      // Shadow on water
      ctx.beginPath();
      ctx.ellipse(x, baseY + 2, 6, 3, 0, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(31, 27, 22, 0.16)";
      ctx.fill();

      // Pebble
      ctx.beginPath();
      ctx.ellipse(x, drawY, 7, 5, t * 6, 0, Math.PI * 2);
      ctx.fillStyle = "#5e554a";
      ctx.fill();
      ctx.strokeStyle = "#1f1b16";
      ctx.lineWidth = 1;
      ctx.stroke();

      if (t >= 1 && !s.bouncesTriggered[2]) {
        s.bouncesTriggered[2] = true;
        addRipple(s.targetX, s.targetY, 125, 0.55, 3);
        addSplash(s.targetX, s.targetY, 10);
        stones.splice(i, 1);
      }
    }

    requestAnimationFrame(drawFrame);
  }

  requestAnimationFrame(drawFrame);
})();
