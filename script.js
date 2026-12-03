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
  "The green button is practically a billboard now.",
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
const sadCat = document.getElementById("sad-cat");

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

noBtn.addEventListener("click", () => {
  if (noCount >= MAX_NO_CLICKS) return;
  noCount += 1;

  // Reveal and animate the sad cat on every No tap
  sadCat.hidden = false;
  sadCat.classList.remove("sad-cat--shake");
  void sadCat.offsetWidth;
  sadCat.classList.add("sad-cat--shake");

  // Unique escalating red ink message below Yes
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

  if (noCount >= MAX_NO_CLICKS) {
    // 50th No: break the cat's heart and end the No sequence
    sadCat.classList.add("sad-cat--broken");
    noBtn.hidden = true;
    return;
  }

  // Move the No button smoothly inside the viewport
  moveNoButton();
});

yesBtn.addEventListener("click", () => {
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
