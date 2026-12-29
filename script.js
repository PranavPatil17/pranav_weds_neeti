const config = window.WEDDING_CONFIG;

const setText = (id, value) => {
  const element = document.getElementById(id);
  if (element) element.textContent = value;
};

setText("invitation-line", config.invitationLine);
setText("invitation-subline", config.invitationSubline);
setText("date-label", config.dateLabel);
setText("location-label", config.locationLabel);
const locationLink = document.getElementById("location-link");
if (locationLink) locationLink.href = config.locationUrl;
setText("moments-eyebrow", config.momentsEyebrow);
setText("moments-title", config.momentsTitle);
setText("moments-subtitle", config.momentsSubtitle);
config.momentImages?.forEach((source, index) => {
  const image = document.getElementById(`moment-${index + 1}`);
  if (image) image.src = source;
});
setText("schedule-eyebrow", config.scheduleEyebrow);
setText("schedule-title", config.scheduleTitle);
setText("day-one-label", config.dayOneLabel);
setText("day-one-date", config.dayOneDate);
setText("day-two-label", config.dayTwoLabel);
setText("day-two-date", config.dayTwoDate);
setText("rsvp-title", config.rsvpTitle);
setText("rsvp-prompt", config.rsvpPrompt);
setText("rsvp-label", config.rsvpLabel);
setText("rsvp-submit", config.rsvpSubmitLabel);
Object.entries(config.scheduleEvents || {}).forEach(([dayKey, events]) => {
  events.forEach((event, index) => {
    const prefix = dayKey === "dayOne" ? "day-one" : "day-two";
    const suffix = `${prefix}-${index + 1}`;
    setText(`${suffix}-time`, event.time);
    setText(`${suffix}-title`, event.title);
    setText(`${suffix}-description`, event.description || "");

    const time = document.getElementById(`${suffix}-time`);
    const title = document.getElementById(`${suffix}-title`);
    const description = document.getElementById(`${suffix}-description`);
    const article = time?.closest("article");
    if (article) {
      article.classList.add("event-card", "glass", "rounded-2xl", "p-5");
      article.style.setProperty("--event-accent", event.accent);
    }
    description?.classList.toggle("hidden", !event.description);
    description?.style.setProperty("white-space", "pre-line");
    time?.classList.add("event-time");
    title?.classList.add("event-title");
  });
});

const calendarLink = document.getElementById("calendar-wedding");
if (calendarLink && config.calendarStart && config.calendarEnd) {
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: `${config.personOne} & ${config.personTwo} — Wedding Celebration`,
    dates: `${config.calendarStart.replace(/-/g, "")}/${config.calendarEnd.replace(/-/g, "")}`,
    details: "Wedding invitation: " + config.dayOneDate + " and " + config.dayTwoDate,
    location: config.locationLabel
  });
  calendarLink.href = `https://calendar.google.com/calendar/render?${params.toString()}`;
}

setText("family-one-label", config.familyOneLabel);
setText("family-two-label", config.familyTwoLabel);
setText("family-one-detail", config.familyOneDetail);
setText("family-two-detail", config.familyTwoDetail);
setText("footer-date", config.footerDateText);
setText("footer-venue", config.footerVenueText);
const footerAddressLink = document.getElementById("footer-venue");
if (footerAddressLink) footerAddressLink.href = config.locationUrl;
document.title = config.pageTitle;

const couple = document.getElementById("couple-name");
if (couple) {
  couple.innerHTML = `${config.personOne}<span class="mx-1.5 inline-block text-champagne/90 sm:mx-3">&amp;</span>${config.personTwo}`;
}

const countdownIds = ["countdown-days", "countdown-hours", "countdown-minutes", "countdown-seconds"];

const updateCountdown = () => {
  const target = new Date(config.countdownDate);
  if (!config.countdownDate || Number.isNaN(target.getTime())) return;

  const remaining = Math.max(0, target.getTime() - Date.now());
  const totalSeconds = Math.floor(remaining / 1000);
  const values = [
    Math.floor(totalSeconds / 86400),
    Math.floor((totalSeconds % 86400) / 3600),
    Math.floor((totalSeconds % 3600) / 60),
    totalSeconds % 60
  ];

  countdownIds.forEach((id, index) => {
    setText(id, String(values[index]).padStart(2, "0"));
  });
};

updateCountdown();
if (config.countdownDate) window.setInterval(updateCountdown, 1000);

const music = document.getElementById("wedding-music");
const musicControl = document.getElementById("music-control");
const musicIcon = document.getElementById("music-icon");
const musicBars = document.getElementById("music-bars");
music.src = config.musicFile;
music.volume = 0.55;
music.muted = false;
music.loop = true;

const startMusic = () => {
  music.muted = false;
  music.volume = 0.55;
  if (music.paused) {
    music.play().catch(() => setMusicState(false));
  }
};

window.addEventListener("pointerdown", startMusic, { once: true });
window.addEventListener("keydown", startMusic, { once: true });

const setMusicState = (playing) => {
  musicControl.setAttribute("aria-pressed", String(playing));
  musicControl.setAttribute("aria-label", playing ? "Pause wedding song" : "Play wedding song");
  musicControl.classList.toggle("is-playing", playing);
  musicIcon.innerHTML = playing
    ? '<svg class="size-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 5h4v14H6zm8 0h4v14h-4z"/></svg>'
    : '<svg class="size-4 translate-x-[1px]" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';

  [...musicBars.children].forEach((bar, index) => {
    bar.style.animation = playing ? `equalize 0.9s ease-in-out ${0.15 * index}s infinite` : "none";
    bar.style.transform = playing ? "" : "scaleY(0.3)";
  });
};

music.addEventListener("play", () => setMusicState(true));
music.addEventListener("pause", () => setMusicState(false));
musicControl.addEventListener("click", async () => {
  if (!music.paused) {
    music.pause();
    return;
  }
  try {
    music.muted = false;
    music.volume = 0.55;
    await music.play();
  } catch (_) {
    setMusicState(false);
  }
});

const startOnLoad = () => {
  music.muted = false;
  music.volume = 0.55;
  music.play().catch(() => setMusicState(false));
};

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", startOnLoad, { once: true });
} else {
  startOnLoad();
}

const rsvpForm = document.getElementById("rsvp-form");
if (rsvpForm) {
  const nameInput = document.getElementById("name");
  const mobileInput = document.getElementById("mobile");
  const submitButton = document.getElementById("rsvp-submit");
  const status = document.getElementById("rsvp-status");

  nameInput.addEventListener("input", () => {
    nameInput.value = nameInput.value.toUpperCase().replace(/[^A-Z ]/g, "");
  });

  mobileInput.addEventListener("input", () => {
    mobileInput.value = mobileInput.value.replace(/[^0-9]/g, "");
  });

  rsvpForm.addEventListener("submit", async event => {
    event.preventDefault();

    const formData = new FormData(rsvpForm);
    const payload = {
      name: String(formData.get("name") || "").trim().toUpperCase().replace(/[^A-Z ]/g, ""),
      mobile: String(formData.get("mobile") || "").replace(/[^0-9]/g, ""),
      guestCount: Number(formData.get("guestCount"))
    };

    status.className = "text-center text-sm text-cream/70";

    if (!/^[A-Z][A-Z ]*$/.test(payload.name)) {
      status.textContent = "Name must contain only capital letters and spaces.";
      nameInput.focus();
      return;
    }

    if (!/^[0-9]{10,15}$/.test(payload.mobile)) {
      status.textContent = "Mobile number must contain 10 to 15 digits only.";
      mobileInput.focus();
      return;
    }

    if (!Number.isSafeInteger(payload.guestCount) || payload.guestCount < 1) {
      status.textContent = "Enter a whole number of guests, at least 1.";
      document.getElementById("guestCount").focus();
      return;
    }

    if (!config.rsvpEndpoint) {
      status.textContent = "RSVP endpoint is not configured yet.";
      return;
    }

    submitButton.disabled = true;
    submitButton.textContent = "Submitting…";

    try {
      const response = await fetch(config.rsvpEndpoint, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload)
      });

      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Unable to save RSVP");

      status.className = "text-center text-sm text-emerald-700";
      status.textContent = "Thank you — your RSVP has been saved.";
      rsvpForm.reset();
    } catch (error) {
      status.className = "text-center text-sm text-red-700";
      status.textContent = "Unable to save your RSVP. Please try again.";
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = config.rsvpSubmitLabel;
    }
  });
}
