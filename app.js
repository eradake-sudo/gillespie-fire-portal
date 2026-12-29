// Events and training links — add your real ones here
const sampleEvents = [];

const sampleTrainingLinks = [];

// Local storage keys
const BULLETIN_KEY = "gfd_bulletin";
const SIGNIN_KEY = "gfd_signin";

// Init
document.addEventListener("DOMContentLoaded", () => {
  renderFeaturedEvents();
  renderLatestBulletin();
  renderEvents();
  renderTrainingLinks();
  renderBulletin();
  renderSignins();

  // Set today's date as default for sign-in
  const today = new Date().toISOString().split("T")[0];
  document.getElementById("signin-date").value = today;

  document.getElementById("bulletin-form").addEventListener("submit", addBulletinPost);
  document.getElementById("signin-form").addEventListener("submit", addSignin);
});

function renderFeaturedEvents() {
  const container = document.getElementById("featured-events");
  const upcoming = sampleEvents.slice(0, 3);
  if (!upcoming.length) {
    container.innerHTML = '<div class="empty">No upcoming events.</div>';
    return;
  }
  container.innerHTML = upcoming.map(ev => `
    <div class="event-item" style="margin-bottom:0.5rem;">
      <strong>${ev.title}</strong>
      <div class="event-date">${formatDate(ev.date)} • ${ev.time}</div>
    </div>
  `).join("");
}

function renderLatestBulletin() {
  const posts = getBulletin();
  const container = document.getElementById("latest-bulletin");
  if (!posts.length) {
    container.innerHTML = '<div class="empty">No announcements yet.</div>';
    return;
  }
  const latest = posts[posts.length - 1];
  container.innerHTML = `
    <div class="post-item" style="border:none; padding:0; background:transparent;">
      <div>${escapeHtml(latest.text)}</div>
      <div class="post-meta">${escapeHtml(latest.author)} • ${formatDateTime(latest.timestamp)}</div>
    </div>
  `;
}

function renderEvents() {
  const container = document.getElementById("events-list");
  if (!sampleEvents.length) {
    container.innerHTML = '<div class="empty">No upcoming events.</div>';
    return;
  }
  container.innerHTML = sampleEvents.map(ev => `
    <div class="event-item">
      <strong>${ev.title}</strong>
      <div class="event-date">${formatDate(ev.date)} • ${ev.time} • ${ev.location}</div>
    </div>
  `).join("");
}

function renderTrainingLinks() {
  const container = document.getElementById("training-links");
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
  const posts = getBulletin();
  const container = document.getElementById("bulletin-posts");
  if (!posts.length) {
    container.innerHTML = '<div class="empty">No announcements yet.</div>';
    return;
  }
  container.innerHTML = posts.slice().reverse().map(p => `
    <div class="post-item">
      <div>${escapeHtml(p.text)}</div>
      <div class="post-meta">${escapeHtml(p.author)} • ${formatDateTime(p.timestamp)}</div>
    </div>
  `).join("");
}

function renderSignins() {
  const signins = getSignins();
  const container = document.getElementById("signin-list");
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

function addBulletinPost(e) {
  e.preventDefault();
  const author = document.getElementById("post-author").value.trim();
  const text = document.getElementById("post-text").value.trim();
  if (!author || !text) return;

  const posts = getBulletin();
  posts.push({ author, text, timestamp: Date.now() });
  localStorage.setItem(BULLETIN_KEY, JSON.stringify(posts));

  document.getElementById("post-text").value = "";
  renderLatestBulletin();
  renderBulletin();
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

function getBulletin() {
  try {
    return JSON.parse(localStorage.getItem(BULLETIN_KEY)) || [];
  } catch {
    return [];
  }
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
  const d = new Date(ts);
  return d.toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}
