// Events and training links — add your real ones here
const sampleTrainingLinks = [];

// Google Calendar public iCal feed
const CALENDAR_ICAL = "https://calendar.google.com/calendar/ical/gillespiefiredept%40gmail.com/public/basic.ics";

// Google Apps Script web app URL for bulletin board
const BULLETIN_URL = "https://script.google.com/macros/s/AKfycbzJcg5CIkdhnlx8FDOrVjOGfRUHquloLHgbd33kYR6ixLjmqzOCNdMmKgRGaOh4yjVqDQ/exec";

// Local storage keys (sign-in still local for now)
const SIGNIN_KEY = "gfd_signin";

let bulletinPosts = [];
let calendarEvents = [];

// Init
document.addEventListener("DOMContentLoaded", () => {
  loadCalendarEvents();
  loadBulletin();
  renderEvents();
  renderTrainingLinks();
  renderSignins();

  // Auto-refresh bulletin every 2 minutes, calendar every 5 minutes
  setInterval(loadBulletin, 120000);
  setInterval(loadCalendarEvents, 300000);

  const today = new Date().toISOString().split("T")[0];
  const dateInput = document.getElementById("signin-date");
  if (dateInput) dateInput.value = today;

  const bulletinForm = document.getElementById("bulletin-form");
  if (bulletinForm) bulletinForm.addEventListener("submit", addBulletinPost);

  const signinForm = document.getElementById("signin-form");
  if (signinForm) signinForm.addEventListener("submit", addSignin);
});

async function loadCalendarEvents() {
  try {
    const res = await fetch(CALENDAR_ICAL);
    const text = await res.text();
    calendarEvents = parseICal(text);
  } catch (err) {
    console.error("Failed to load calendar", err);
    calendarEvents = [];
  }
  renderFeaturedEvents();
  renderEvents();
}

function parseICal(icsText) {
  const events = [];
  const lines = icsText.split(/\r?\n/);
  let current = null;
  for (let line of lines) {
    if (line.startsWith("BEGIN:VEVENT")) {
      current = {};
    } else if (line.startsWith("END:VEVENT")) {
      if (current && current.summary && current.dtstart) {
        events.push(current);
      }
      current = null;
    } else if (current) {
      if (line.startsWith("SUMMARY:")) {
        current.summary = line.substring(8).trim();
      } else if (line.startsWith("DTSTART")) {
        const match = line.match(/DTSTART[^:]*:(.+)/);
        if (match) current.dtstart = match[1].trim();
      } else if (line.startsWith("LOCATION:")) {
        current.location = line.substring(9).trim();
      }
    }
  }
  // Filter to upcoming and sort
  const now = new Date();
  return events
    .map(ev => {
      const start = parseICalDate(ev.dtstart);
      return { title: ev.summary, date: start, location: ev.location || "", raw: ev.dtstart };
    })
    .filter(ev => ev.date && ev.date >= now)
    .sort((a, b) => a.date - b.date);
}

function parseICalDate(str) {
  if (!str) return null;
  // Handle YYYYMMDD or YYYYMMDDTHHMMSS
  const cleaned = str.replace(/Z$/, "");
  if (cleaned.length === 8) {
    return new Date(cleaned.slice(0,4), cleaned.slice(4,6)-1, cleaned.slice(6,8));
  }
  if (cleaned.length >= 15) {
    return new Date(
      cleaned.slice(0,4),
      cleaned.slice(4,6)-1,
      cleaned.slice(6,8),
      cleaned.slice(9,11) || 0,
      cleaned.slice(11,13) || 0
    );
  }
  return null;
}

function renderFeaturedEvents() {
  const container = document.getElementById("featured-events");
  if (!container) return;
  const upcoming = calendarEvents.slice(0, 3);
  if (!upcoming.length) {
    container.innerHTML = '<div class="empty">No upcoming events.</div>';
    return;
  }
  container.innerHTML = upcoming.map(ev => `
    <div class="event-item" style="margin-bottom:0.5rem;">
      <strong>${escapeHtml(ev.title)}</strong>
      <div class="event-date">${formatEventDate(ev.date)}</div>
    </div>
  `).join("");
}

function renderEvents() {
  const container = document.getElementById("events-list");
  if (!container) return;
  if (!calendarEvents.length) {
    container.innerHTML = '<div class="empty">No upcoming events.</div>';
    return;
  }
  container.innerHTML = calendarEvents.map(ev => `
    <div class="event-item">
      <strong>${escapeHtml(ev.title)}</strong>
      <div class="event-date">${formatEventDate(ev.date)}${ev.location ? " • " + escapeHtml(ev.location) : ""}</div>
    </div>
  `).join("");
}

function formatEventDate(d) {
  if (!d) return "";
  return d.toLocaleString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: d.getHours() || d.getMinutes() ? "numeric" : undefined,
    minute: d.getHours() || d.getMinutes() ? "2-digit" : undefined
  });
}

async function loadBulletin() {
  try {
    const res = await fetch(BULLETIN_URL);
    bulletinPosts = await res.json();
  } catch (err) {
    console.error("Failed to load bulletin", err);
    bulletinPosts = [];
  }
  renderLatestBulletin();
  renderBulletin();
}

function renderLatestBulletin() {
  const container = document.getElementById("latest-bulletin");
  if (!container) return;
  if (!bulletinPosts.length) {
    container.innerHTML = '<div class="empty">No announcements yet.</div>';
    return;
  }
  const latest = bulletinPosts[bulletinPosts.length - 1];
  container.innerHTML = `
    <div class="post-item" style="border:none; padding:0; background:transparent;">
      <div>${escapeHtml(latest.message)}</div>
      <div class="post-meta">${escapeHtml(latest.author)} • ${formatDateTime(latest.timestamp)}</div>
    </div>
  `;
}

function renderTrainingLinks() {
  const container = document.getElementById("training-links");
  if (!container) return;
  if (!sampleTrainingLinks.length) {
    container.innerHTML = '<div class="empty">No training links added yet.</div>';
    return;
  }
  container.innerHTML = sampleTrainingLinks.map(link => `
    <div class="link-item">
      <a href="${link.url}" target="_blank" rel="noopener">${link.title}</a>
    </div>
  `).join("");
}

function renderBulletin() {
  const container = document.getElementById("bulletin-posts");
  if (!container) return;
  if (!bulletinPosts.length) {
    container.innerHTML = '<div class="empty">No announcements yet.</div>';
    return;
  }
  container.innerHTML = bulletinPosts.slice().reverse().map(p => `
    <div class="post-item">
      <div>${escapeHtml(p.message)}</div>
      <div class="post-meta">${escapeHtml(p.author)} • ${formatDateTime(p.timestamp)}</div>
    </div>
  `).join("");
}

function renderSignins() {
  const container = document.getElementById("signin-list");
  if (!container) return;
  const signins = getSignins();
  if (!signins.length) {
    container.innerHTML = '<div class="empty">No sign-ins recorded yet.</div>';
    return;
  }
  container.innerHTML = signins.slice().reverse().map(s => `
    <div class="signin-item">
      <strong>${escapeHtml(s.name)}</strong>
      <div class="signin-meta">${formatDate(s.date)} • ${escapeHtml(s.topic)}</div>
    </div>
  `).join("");
}

async function addBulletinPost(e) {
  e.preventDefault();
  const author = document.getElementById("post-author").value.trim();
  const text = document.getElementById("post-text").value.trim();
  if (!author || !text) return;

  try {
    await fetch(BULLETIN_URL, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ author, message: text })
    });
    document.getElementById("post-text").value = "";
    setTimeout(loadBulletin, 800);
  } catch (err) {
    console.error("Failed to post", err);
    alert("Could not post. Try again.");
  }
}

function addSignin(e) {
  e.preventDefault();
  const name = document.getElementById("signin-name").value.trim();
  const date = document.getElementById("signin-date").value;
  const topic = document.getElementById("signin-topic").value.trim();
  if (!name || !date || !topic) return;

  const signins = getSignins();
  signins.push({ name, date, topic, timestamp: Date.now() });
  localStorage.setItem(SIGNIN_KEY, JSON.stringify(signins));

  document.getElementById("signin-name").value = "";
  document.getElementById("signin-topic").value = "";
  renderSignins();
}

function getSignins() {
  try {
    return JSON.parse(localStorage.getItem(SIGNIN_KEY)) || [];
  } catch {
    return [];
  }
}

function formatDate(iso) {
  if (!iso) return "";
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric", year: "numeric" });
}

function formatDateTime(ts) {
  if (!ts) return "";
  const d = new Date(ts);
  if (isNaN(d)) return "";
  return d.toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
}

function escapeHtml(str) {
  if (!str) return "";
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}
