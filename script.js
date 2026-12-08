const $ = id => document.getElementById(id);
const title = SITE.names.join(" & ");
document.title = title + " · " + SITE.city;
$("names").textContent = title;
$("when").textContent = SITE.dateText + ", " + SITE.city;
$("rsvp-by").textContent = "Please reply by " + SITE.rsvpBy + ".";

function tick() {
  const s = Math.max(0, Math.floor((new Date(SITE.date) - Date.now()) / 1000));
  $("countdown").textContent = s
    ? `${Math.floor(s/86400)} days ${Math.floor(s/3600)%24} hours ${Math.floor(s/60)%60} minutes ${s%60} seconds`
    : "The celebrations have begun";
}
tick(); setInterval(tick, 1000);

const stamp = d => d.toISOString().replace(/[-:]|\.\d{3}/g, "");
SITE.events.forEach(e => {
  const start = new Date(e.start), end = new Date(+start + 7200000);
  const when = start.toLocaleString("en-IN", { dateStyle: "full", timeStyle: "short", timeZone: "Asia/Kolkata" });
  const cal = "https://calendar.google.com/calendar/render?action=TEMPLATE&text=" +
    encodeURIComponent(`${title}: ${e.name}`) + `&dates=${stamp(start)}/${stamp(end)}&location=` + encodeURIComponent(e.venue);
  $("events").insertAdjacentHTML("beforeend",
    `<li><h3>${e.name}</h3><div>${when}<br>${e.venue}<br>${e.note}</div>
     <a href="${cal}" target="_blank">Add to calendar</a>${e.map ? `<a href="${e.map}" target="_blank">Open map</a>` : ""}</li>`);
});

SITE.photos.forEach((src, i) => {
  $("gallery-section").hidden = false;
  const img = Object.assign(new Image(), { src, alt: `Photo ${i + 1} of ${title}`, loading: "lazy" });
  $("gallery").append(img);
});

if (SITE.music) {
  const audio = new Audio(SITE.music), b = $("music");
  audio.loop = true; b.hidden = false;
  b.onclick = () => audio.paused ? audio.play() : audio.pause();
  audio.onplay = () => b.textContent = "Pause music";
  audio.onpause = () => b.textContent = "Play music";
}

$("rsvp").onsubmit = async ev => {
  ev.preventDefault();
  const form = ev.target, say = t => $("status").textContent = t;
  if (!SITE.rsvpUrl) return say("RSVP is not set up yet. Add rsvpUrl in config.js.");
  say("Sending…");
  try {
    const r = await fetch(SITE.rsvpUrl, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } });
    if (!r.ok) throw 0;
    form.reset(); say("RSVP sent. Thank you!");
  } catch { say("RSVP was not sent. Please try again."); }
};
