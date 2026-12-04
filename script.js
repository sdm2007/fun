// ============================================================================
// Configuration: replace with your own email address to receive date bookings.
// Powered by FormSubmit.co (no backend required; first submission sends a
// one-time activation link to your inbox).
// ============================================================================
const CONFIG = {
  ownerEmail: "dishasaini2609@gmail.com",
  subject: "New pond walk plan",
};

const MAX_NO_CLICKS = 50;

const NO_PROMPTS = [
  "Are you sure?",
  "Think again.",
  "Really, think again.",
  "Look at the pond, it is calm today.",
  "Are you completely sure about that?",
  "Give it a second thought.",
  "The ducks are already waiting.",
  "Still no? Look at the yes button.",
  "That no button is running out of room.",
  "You know you want to go.",
  "Just one quiet walk by the water.",
  "Why are you chasing the no button?",
  "Yes is getting harder to miss.",
  "The lily pads look great right now.",
  "Even the reeds are swaying for you.",
  "No is not the answer you meant.",
  "Take another look at that green button.",
  "I brought extra snacks for the walk.",
  "Well, maybe oats for the ducks too.",
  "You are testing how big yes can get.",
  "The bench by the water is still free.",
  "Golden hour is going to be nice.",
  "Almost everyone says yes by now.",
  "Your cursor looks tired from chasing no.",
  "Just one click on yes and we are set.",
  "The water ripples are getting impatient.",
  "This red ink is starting to worry.",
  "Even the cat is getting sad now.",
  "Look at the cat, how can you say no?",
  "Halfway through all my reasons to go.",
  "Still holding out? Yes is right there.",
  "We will only stay as long as you want.",
  "Fresh air by the pond fixes everything.",
  "The cat is literally crying.",
  "Please reconsider before no runs out.",
  "You are really making me work for this.",
  "Ten-ish tries left before I give up.",
  "The blue button is practically a billboard now.",
  "Are you just clicking no for fun?",
  "Okay, that one actually hurt a little.",
  "My optimism is hanging by a thread.",
  "Only a few no taps left.",
  "Seriously, just tap yes.",
  "The cat's little heart is trembling.",
  "Five more and I am out of words.",
  "Four more. Still time to switch to yes.",
  "Three more. Think of the pond.",
  "Two more. Please?",
  "Last no left. Are you really doing this?",
  "You are breaking my heart, but it's okay.",
];

function getNoPrompt(count) {
  const index = Math.min(count, MAX_NO_CLICKS) - 1;
  return NO_PROMPTS[index];
}

// DOM elements
const askView = document.getElementById("ask-view");
const bookView = document.getElementById("book-view");
const doneView = document.getElementById("done-view");

const yesBtn = document.getElementById("yes-btn");
const noBtn = document.getElementById("no-btn");
const redInkPrompt = document.getElementById("red-ink-prompt");
const catStage = document.getElementById("cat-stage");
const sadCat = document.getElementById("sad-cat");
const catEarLeft = document.getElementById("cat-ear-left");
const catEarRight = document.getElementById("cat-ear-right");
const catBrowLeft = document.getElementById("cat-brow-left");
const catBrowRight = document.getElementById("cat-brow-right");
const catEyeLeft = document.getElementById("cat-eye-left");
const catEyeRight = document.getElementById("cat-eye-right");
const catGaze = document.getElementById("cat-gaze");
const catTears = document.getElementById("cat-tears");
const catMouth = document.getElementById("cat-mouth");
const catBlushLeft = document.getElementById("cat-blush-left");
const catBlushRight = document.getElementById("cat-blush-right");

const monthLabel = document.getElementById("month-label");
const calendarDays = document.getElementById("calendar-days");
const prevMonthBtn = document.getElementById("prev-month");
const nextMonthBtn = document.getElementById("next-month");
const selectedDateText = document.getElementById("selected-date-text");

const timePills = document.querySelectorAll(".pill[data-time]");
const bookingForm = document.getElementById("booking-form");
const guestNoteInput = document.getElementById("guest-note");
const formError = document.getElementById("form-error");
const submitBtn = document.getElementById("submit-btn");

const doneSummary = document.getElementById("done-summary");
const doneMeta = document.getElementById("done-meta");
const setupNotice = document.getElementById("setup-notice");
const mailtoFallback = document.getElementById("mailto-fallback");
const backupSubject = document.getElementById("backup-subject");
const backupDay = document.getElementById("backup-day");
const backupTime = document.getElementById("backup-time");
const backupNote = document.getElementById("backup-note");
const backupNocount = document.getElementById("backup-nocount");
const resetBtn = document.getElementById("reset-btn");
const waterCanvas = document.getElementById("water-canvas");
const stoneBtn = document.getElementById("stone-btn");

// State
let noCount = 0;
let noPos = null;
let selectedDate = null;
let selectedTime = "Morning";

const today = new Date();
today.setHours(0, 0, 0, 0);
let viewYear = today.getFullYear();
let viewMonth = today.getMonth();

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

  // Try up to 30 random positions strictly inside the viewport that avoid the Yes button
  for (let attempt = 0; attempt < 30; attempt += 1) {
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

    const movedEnough =
      Math.hypot(candidateX - noPos.x, candidateY - noPos.y) > 75 ||
      bounds.maxX - bounds.margin < 90;

    if (!rectsOverlap(candidateRect, yesRect, 14) && movedEnough) {
      nextX = candidateX;
      nextY = candidateY;
      break;
    }

    nextX = candidateX;
    nextY = candidateY;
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

function updateCatReaction(count) {
  const ratio = Math.min(1, count / MAX_NO_CLICKS);

  // 1. Progressive ear droop on every tap
  const earDroop = (ratio * 16).toFixed(1);
  if (catEarLeft) catEarLeft.style.transform = `rotate(-${earDroop}deg)`;
  if (catEarRight) catEarRight.style.transform = `rotate(${earDroop}deg)`;

  // 2. Eyebrows tilt steeper & sadder with every tap
  const browDrop = (ratio * 3.5).toFixed(2);
  if (catBrowLeft) {
    catBrowLeft.setAttribute("d", `M64 ${(52 - Number(browDrop) * 0.6).toFixed(1)}L76 ${(54 + Number(browDrop)).toFixed(1)}`);
  }
  if (catBrowRight) {
    catBrowRight.setAttribute("d", `M116 ${(52 - Number(browDrop) * 0.6).toFixed(1)}L104 ${(54 + Number(browDrop)).toFixed(1)}`);
  }

  // 3. Eyes widen slightly with pleading shine
  const eyeRadius = (6.6 + ratio * 1.1).toFixed(2);
  if (catEyeLeft) catEyeLeft.setAttribute("r", eyeRadius);
  if (catEyeRight) catEyeRight.setAttribute("r", eyeRadius);

  // 4. Tears appear & grow with taps
  if (catTears) {
    catTears.style.opacity = count >= 2 ? String(Math.min(1, 0.25 + ratio * 0.9)) : "0";
  }

  // 5. Cheek blush deepens as she gets more emotional
  const blushOpacity = (ratio * 0.45).toFixed(2);
  if (catBlushLeft) catBlushLeft.setAttribute("opacity", blushOpacity);
  if (catBlushRight) catBlushRight.setAttribute("opacity", blushOpacity);

  // 6. Mouth expression changes across stages + subtle per-tap tilt
  if (catMouth) {
    if (count <= 5) {
      catMouth.setAttribute("d", "M85 77C87 76.2 93 76.2 95 77");
    } else if (count <= 14) {
      catMouth.setAttribute("d", "M84 78C86.5 75.5 93.5 75.5 96 78");
    } else if (count <= 26) {
      catMouth.setAttribute("d", "M83 79C85.5 74.5 94.5 74.5 97 79");
    } else if (count <= 39) {
      catMouth.setAttribute("d", "M82 79C85 75 88 78 90 76C92 78 95 75 98 79");
    } else if (count < MAX_NO_CLICKS) {
      catMouth.setAttribute("d", "M83 80C86 73.5 94 73.5 97 80");
    } else {
      catMouth.setAttribute("d", "M82 81C86 73 94 73 98 81");
    }
  }

  // 7. Quick blink + head nudge on every single tap
  sadCat.classList.add("sad-cat--blink");
  setTimeout(() => {
    sadCat.classList.remove("sad-cat--blink");
  }, 150);
}

// Natural pet idle blinking, cursor watching, and blocking No after 5 taps
const DRAG_CRY_PROMPTS = [
  "Noo, don't push me away...",
  "Please don't drag me, just tap yes...",
  "I am not moving, please...",
  "Stop pushing me aside, I'm begging...",
  "Nooo, leave the no button alone...",
];

let isCatBlocking = false;
let isDraggingCat = false;
let catOffset = { x: 0, y: 0 };
let dragStartPointer = { x: 0, y: 0 };
let dragStartOffset = { x: 0, y: 0 };
let blockOffset = { x: 0, y: 0 };

function scheduleNaturalBlink() {
  const delay = 2600 + Math.random() * 2800;
  setTimeout(() => {
    if (!catStage.hidden && !askView.hidden) {
      sadCat.classList.add("sad-cat--blink");
      setTimeout(() => sadCat.classList.remove("sad-cat--blink"), 140);
    }
    scheduleNaturalBlink();
  }, delay);
}
scheduleNaturalBlink();

window.addEventListener("pointermove", (event) => {
  if (!catGaze || catStage.hidden || askView.hidden) return;
  const rect = sadCat.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height * 0.4;
  const dx = Math.max(-2.2, Math.min(2.2, (event.clientX - cx) / 90));
  const dy = Math.max(-1.8, Math.min(1.8, (event.clientY - cy) / 90));
  catGaze.style.transform = `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px)`;
});

function returnCatHome() {
  isCatBlocking = false;
  isDraggingCat = false;
  catOffset = { x: 0, y: 0 };
  sadCat.classList.remove("sad-cat--pouncing", "sad-cat--dragging", "sad-cat--resisting");
  sadCat.style.transform = "translate3d(0px, 0px, 0)";
}

function blockNoButton() {
  if (
    catStage.hidden ||
    askView.hidden ||
    noBtn.hidden ||
    noCount < 5 ||
    noCount >= MAX_NO_CLICKS
  ) {
    return;
  }

  // Measure home position cleanly before leaping onto No
  sadCat.style.transform = "translate3d(0px, 0px, 0)";
  const catRect = sadCat.getBoundingClientRect();
  const noRect = noBtn.getBoundingClientRect();

  const dx = Math.round(noRect.left + noRect.width / 2 - (catRect.left + catRect.width / 2));
  const dy = Math.round(noRect.top + noRect.height / 2 - (catRect.top + catRect.height * 0.65));

  isCatBlocking = true;
  blockOffset = { x: dx, y: dy };
  catOffset = { x: dx, y: dy };
  sadCat.classList.add("sad-cat--pouncing");

  requestAnimationFrame(() => {
    sadCat.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(0.95)`;
  });
}

// Dragging the blocking cat away (with resistance & crying)
sadCat.addEventListener("pointerdown", (event) => {
  if (!isCatBlocking || askView.hidden) return;
  event.preventDefault();
  isDraggingCat = true;
  dragStartPointer = { x: event.clientX, y: event.clientY };
  dragStartOffset = { ...catOffset };

  sadCat.setPointerCapture(event.pointerId);
  sadCat.classList.add("sad-cat--dragging", "sad-cat--resisting");

  // Cry while resisting
  const cryText = DRAG_CRY_PROMPTS[Math.floor(Math.random() * DRAG_CRY_PROMPTS.length)];
  redInkPrompt.textContent = cryText;
  if (catMouth) {
    catMouth.setAttribute("d", "M82 80C85 74 88 78 90 75C92 78 95 74 98 80");
  }
});

sadCat.addEventListener("pointermove", (event) => {
  if (!isDraggingCat) return;

  // Resistance factor (0.58) so the cat feels heavy and resists being pushed aside
  const resistance = 0.58;
  const rawDx = (event.clientX - dragStartPointer.x) * resistance;
  const rawDy = (event.clientY - dragStartPointer.y) * resistance;

  // Tilt slightly against the push direction as she digs her paws in
  const leanDeg = Math.max(-12, Math.min(12, -rawDx * 0.12));

  catOffset = {
    x: Math.round(dragStartOffset.x + rawDx),
    y: Math.round(dragStartOffset.y + rawDy),
  };

  sadCat.style.transform = `translate3d(${catOffset.x}px, ${catOffset.y}px, 0) rotate(${leanDeg.toFixed(1)}deg) scale(0.95)`;
});

function finishCatDrag(event) {
  if (!isDraggingCat) return;
  isDraggingCat = false;
  sadCat.classList.remove("sad-cat--dragging", "sad-cat--resisting");
  if (sadCat.hasPointerCapture && sadCat.hasPointerCapture(event.pointerId)) {
    sadCat.releasePointerCapture(event.pointerId);
  }

  const catRect = sadCat.getBoundingClientRect();
  const noRect = noBtn.getBoundingClientRect();
  const distFromNo = Math.hypot(
    catRect.left + catRect.width / 2 - (noRect.left + noRect.width / 2),
    catRect.top + catRect.height * 0.65 - (noRect.top + noRect.height / 2)
  );

  if (distFromNo >= 88) {
    // Successfully dragged away: cat returns sadly to her spot, leaving No open
    redInkPrompt.textContent = "Okay... you pushed me aside.";
    returnCatHome();
  } else {
    // Not dragged far enough: cat stubbornly snaps back onto the No button
    catOffset = { ...blockOffset };
    sadCat.style.transform = `translate3d(${blockOffset.x}px, ${blockOffset.y}px, 0) scale(0.95)`;
    redInkPrompt.textContent = "Nice try, I am staying right on top of no.";
  }
}

sadCat.addEventListener("pointerup", finishCatDrag);
sadCat.addEventListener("pointercancel", finishCatDrag);

noBtn.addEventListener("click", () => {
  if (noCount >= MAX_NO_CLICKS) return;
  noCount += 1;

  // Reveal and animate the sad cat + speech bubble on every No tap
  catStage.hidden = false;
  sadCat.classList.remove("sad-cat--shake");
  void sadCat.offsetWidth;
  sadCat.classList.add("sad-cat--shake");
  updateCatReaction(noCount);

  // Unique escalating red ink message inside the cat's speech bubble
  redInkPrompt.textContent = getNoPrompt(noCount);
  redInkPrompt.classList.remove("red-ink--animate");
  void redInkPrompt.offsetWidth;
  redInkPrompt.classList.add("red-ink--animate");

  // Keep increasing the Yes button size smoothly on every No click
  const fontSize = 15 + noCount * 4;
  const padY = 10 + noCount * 2.5;
  const padX = 22 + noCount * 6;

  yesBtn.style.fontSize = `${fontSize}px`;
  yesBtn.style.padding = `${padY}px ${padX}px`;

  // Only reveal the heart near the end (hidden initially)
  if (noCount >= 44 && noCount < MAX_NO_CLICKS) {
    sadCat.classList.add("sad-cat--show-heart");
  }

  if (noCount >= MAX_NO_CLICKS) {
    // 50th No: break the cat's heart and end the No sequence
    returnCatHome();
    sadCat.classList.remove("sad-cat--show-heart");
    sadCat.classList.add("sad-cat--broken");
    noBtn.hidden = true;
    return;
  }

  // Move the No button smoothly inside the viewport
  returnCatHome();
  moveNoButton();

  // Starting at the 5th No, the cat leaps onto No and blocks it until dragged away
  if (noCount >= 5) {
    setTimeout(blockNoButton, 480);
  }
});

yesBtn.addEventListener("click", () => {
  returnCatHome();
  noBtn.hidden = true;
  askView.hidden = true;
  askView.classList.remove("view--active");
  bookView.hidden = false;
  bookView.classList.add("view--active");
  renderCalendar();
});

// ----------------------------------------------------------------------------
// Step 2: Calendar & date booking
// ----------------------------------------------------------------------------
const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

function formatDateReadable(date) {
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function formatDateISO(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function renderCalendar() {
  monthLabel.textContent = `${MONTH_NAMES[viewMonth]} ${viewYear}`;
  calendarDays.innerHTML = "";

  const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  for (let i = 0; i < firstDayOfMonth; i += 1) {
    const empty = document.createElement("span");
    empty.className = "day-empty";
    calendarDays.appendChild(empty);
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    const cellDate = new Date(viewYear, viewMonth, day);
    cellDate.setHours(0, 0, 0, 0);

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "day-btn";
    btn.textContent = String(day);
    btn.setAttribute("aria-label", formatDateReadable(cellDate));

    if (cellDate < today) {
      btn.disabled = true;
    }

    if (cellDate.getTime() === today.getTime()) {
      btn.classList.add("day-btn--today");
    }

    if (selectedDate && cellDate.getTime() === selectedDate.getTime()) {
      btn.classList.add("day-btn--selected");
    }

    btn.addEventListener("click", () => {
      selectedDate = cellDate;
      selectedDateText.textContent = formatDateReadable(selectedDate);
      formError.hidden = true;
      renderCalendar();
    });

    calendarDays.appendChild(btn);
  }
}

prevMonthBtn.addEventListener("click", () => {
  viewMonth -= 1;
  if (viewMonth < 0) {
    viewMonth = 11;
    viewYear -= 1;
  }
  renderCalendar();
});

nextMonthBtn.addEventListener("click", () => {
  viewMonth += 1;
  if (viewMonth > 11) {
    viewMonth = 0;
    viewYear += 1;
  }
  renderCalendar();
});

timePills.forEach((pill) => {
  pill.addEventListener("click", () => {
    timePills.forEach((p) => p.classList.remove("pill--active"));
    pill.classList.add("pill--active");
    selectedTime = pill.dataset.time;
  });
});

// ----------------------------------------------------------------------------
// Step 3: Send email with chosen date
// ----------------------------------------------------------------------------
function isEmailConfigured() {
  return (
    CONFIG.ownerEmail &&
    CONFIG.ownerEmail !== "your-email@example.com" &&
    CONFIG.ownerEmail.includes("@")
  );
}

function buildMailtoHref(payload) {
  const recipient = isEmailConfigured() ? CONFIG.ownerEmail : "";
  const bodyLines = [
    `Chosen day: ${payload.dateReadable} (${payload.dateISO})`,
    `Time of day: ${payload.time}`,
    `Note: ${payload.note || "None"}`,
    `No taps before saying yes: ${payload.noCount}`,
  ];
  const params = new URLSearchParams({
    subject: CONFIG.subject,
    body: bodyLines.join("\n"),
  });
  return `mailto:${recipient}?${params.toString()}`;
}

function showConfirmation(payload, emailSentLive) {
  bookView.hidden = true;
  bookView.classList.remove("view--active");
  doneView.hidden = false;
  doneView.classList.add("view--active");

  doneSummary.textContent = emailSentLive
    ? "Your chosen day has been sent to my inbox."
    : "Your chosen day is ready below.";

  const rows = [
    ["Day", payload.dateReadable],
    ["Time", payload.time],
    ["Note", payload.note || "None"],
  ];

  doneMeta.innerHTML = "";
  rows.forEach(([label, value]) => {
    const row = document.createElement("div");
    row.className = "done-meta-row";

    const labelEl = document.createElement("span");
    labelEl.className = "done-meta-label";
    labelEl.textContent = label;

    const valueEl = document.createElement("span");
    valueEl.className = "done-meta-value";
    valueEl.textContent = value;

    row.appendChild(labelEl);
    row.appendChild(valueEl);
    doneMeta.appendChild(row);
  });

  if (!emailSentLive) {
    setupNotice.hidden = false;
    mailtoFallback.href = buildMailtoHref(payload);
    backupSubject.value = `${CONFIG.subject}: ${payload.dateReadable}`;
    backupDay.value = `${payload.dateReadable} (${payload.dateISO})`;
    backupTime.value = payload.time;
    backupNote.value = payload.note || "None";
    backupNocount.value = String(payload.noCount);
  } else {
    setupNotice.hidden = true;
  }
}

bookingForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!selectedDate) {
    formError.textContent = "Please select a day on the calendar first.";
    formError.hidden = false;
    return;
  }

  formError.hidden = true;
  submitBtn.disabled = true;
  submitBtn.textContent = "Sending...";

  const payload = {
    dateISO: formatDateISO(selectedDate),
    dateReadable: formatDateReadable(selectedDate),
    time: selectedTime,
    note: guestNoteInput.value.trim(),
    noCount,
  };

  if (!isEmailConfigured() || window.location.protocol === "file:") {
    submitBtn.disabled = false;
    submitBtn.textContent = "Confirm and send";
    showConfirmation(payload, false);
    if (window.location.protocol === "file:") {
      setupNotice.querySelector(".setup-notice-title").textContent =
        "Opened as a local file (file://)";
      setupNotice.querySelector(".setup-notice-body").textContent =
        "Background email delivery requires running on a web server (http/https). Use the backup form or your mail app below.";
    }
    return;
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 15000);

  try {
    const formData = new FormData();
    formData.append("_subject", `${CONFIG.subject}: ${payload.dateReadable}`);
    formData.append("_captcha", "false");
    formData.append("day", payload.dateReadable);
    formData.append("day_iso", payload.dateISO);
    formData.append("time_of_day", payload.time);
    formData.append("note", payload.note || "None");
    formData.append("no_taps_before_yes", String(payload.noCount));

    const response = await fetch(
      `https://formsubmit.co/ajax/${encodeURIComponent(CONFIG.ownerEmail)}`,
      {
        method: "POST",
        signal: controller.signal,
        headers: {
          Accept: "application/json",
        },
        body: formData,
      }
    );

    const data = await response.json().catch(() => null);
    if (!response.ok || (data && (data.success === "false" || data.success === false))) {
      const serverMsg = data && data.message ? data.message : "Email request failed";
      throw new Error(serverMsg);
    }

    showConfirmation(payload, true);
  } catch (err) {
    // Fallback to backup form + mailto with an accurate status message
    showConfirmation(payload, false);
    const msg = err && err.message ? err.message : "";
    if (msg.toLowerCase().includes("activat")) {
      setupNotice.querySelector(".setup-notice-title").textContent =
        "One-time email activation required";
      setupNotice.querySelector(".setup-notice-body").textContent =
        `FormSubmit sent an activation link to ${CONFIG.ownerEmail}. Check your inbox (and spam folder), click Activate, or use the backup form below.`;
    } else if (err && err.name === "AbortError") {
      setupNotice.querySelector(".setup-notice-title").textContent =
        "Email service took too long to respond";
      setupNotice.querySelector(".setup-notice-body").textContent =
        "Use the backup form or your mail app below to send this right away.";
    } else {
      setupNotice.querySelector(".setup-notice-title").textContent =
        "Could not reach background email service";
      setupNotice.querySelector(".setup-notice-body").textContent =
        "Use the backup form or your mail app below to send this right away.";
    }
  } finally {
    clearTimeout(timeoutId);
    submitBtn.disabled = false;
    submitBtn.textContent = "Confirm and send";
  }
});

resetBtn.addEventListener("click", () => {
  doneView.hidden = true;
  doneView.classList.remove("view--active");
  bookView.hidden = false;
  bookView.classList.add("view--active");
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
