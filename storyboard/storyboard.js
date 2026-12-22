"use strict";

const movies = [
  ["afterlight", "Afterlight", "2027-03-19", 0, "A stranded pilot follows a signal through an eclipse to find a way home."],
  ["the-last-coast", "The Last Coast", "2027-03-26", 1, "A ferry captain braves a rising storm to reach an island cut off from the mainland."],
  ["night-platform", "Night Platform", "2027-04-02", 2, "A passenger boards the last train and finds herself in a station that should no longer exist."],
  ["the-hollow-pines", "The Hollow Pines", "2027-04-09", 3, "Two hikers follow a trail into the woods that leads back to the same clearing."],
  ["salt-road", "Salt Road", "2027-04-16", 4, "A mechanic takes a restored car across the desert to settle a promise."],
  ["beyond-the-ridge", "Beyond the Ridge", "2027-04-23", 5, "An astronomer at a remote observatory picks up a signal she recognizes."],
  ["field-notes", "Field Notes", "2027-04-30", 6, "Estranged siblings return to their childhood farm for one last harvest."],
  ["the-midnight-house", "The Midnight House", "2027-05-07", 7, "A projectionist discovers an unnamed reel in the booth of a shuttered theater."],
  ["signal-fire", "Signal Fire", "2027-05-14", null, "A rescue team follows a flare into an abandoned valley."],
  ["the-blue-hour", "The Blue Hour", "2027-05-21", null, "An overnight shift gives two strangers an unexpected chance to start over."],
  ["paper-moons", "Paper Moons", "2027-05-28", null, "A student rediscovers the stop-motion films she made as a child."],
  ["courier-west", "Courier West", "2027-06-04", null, "A bicycle courier in a mountain town accepts one delivery too many."],
  ["a-quiet-orbit", "A Quiet Orbit", "2027-06-11", null, "A caretaker keeps a deserted space station running until its next visitor arrives."],
  ["winter-harbor", "Winter Harbor", "2027-06-18", null, "A brother and sister spend a winter repairing the boat their father left them."],
  ["under-one-sky", "Under One Sky", "2027-06-25", null, "A delayed bus brings a group of travelers together for the night."],
  ["static-line", "Static Line", "2027-07-02", null, "A radio engineer traces a series of strange broadcasts across the hills."],
  ["east-of-here", "East of Here", "2027-07-09", null, "A teacher drives east to return a letter delivered to the wrong person."],
  ["the-glass-garden", "The Glass Garden", "2027-07-16", null, "An apprentice botanist tries to keep a greenhouse alive through a blackout."],
  ["borrowed-summer", "Borrowed Summer", "2027-07-23", null, "Two old friends trade apartments and discover how much their lives have changed."],
  ["a-distant-bell", "A Distant Bell", null, null, "A sound recordist travels to a remote village to capture a bell heard only at dawn."]
].map(([id, title, date, art, description], index) => ({ id, title, date, art, description, rank: index + 1 }));

const homepage = "https://moviechase.example/";
const calendarMethods = [
  {
    id: "apple",
    label: "Apple Calendar",
    mobileLabel: "Device calendar",
    web: "Open or download an iCalendar (.ics) file.",
    mobile: "Open the iPhone’s calendar editor."
  },
  {
    id: "google",
    label: "Google Calendar",
    web: "Open a prefilled Google Calendar event.",
    mobile: "Open a prefilled Google Calendar event."
  },
  {
    id: "ics",
    label: "Outlook or other calendar",
    web: "Download an iCalendar (.ics) file to import.",
    mobile: "Share or download an iCalendar (.ics) file to import."
  }
];

const stage = document.querySelector(".stage");
const device = document.querySelector("#device");
const screen = document.querySelector("#screen");
const appHeader = document.querySelector("#app-header");
const appView = document.querySelector("#app-view");
const subview = document.querySelector("#subview");
const searchToggle = document.querySelector("#search-toggle");
const searchBar = document.querySelector("#movie-search");
const query = document.querySelector("#query");
const movieList = document.querySelector("#movies");
const calendarDialog = document.querySelector("#calendar-dialog");
const status = document.querySelector("#status");
const shortDate = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
const fullDate = new Intl.DateTimeFormat("en-US", { dateStyle: "full", timeZone: "UTC" });

let mode = "web";
let view = "home";
let currentMovie;
let homeScroll = 0;
let calendarOrigin;
let pendingMovie;
const ratings = readStorage("movie-chase-storyboard-ratings");
const preferredCalendar = readStorage("movie-chase-storyboard-calendar");

function readStorage(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    if (value && typeof value === "object" && !Array.isArray(value)) return value;
  } catch {
    // Keep the storyboard usable if browser storage is unavailable.
  }
  return {};
}

function saveStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Retain the change in memory for this visit.
  }
}

function icon(name) {
  return `<svg aria-hidden="true"><use href="#i-${name}"/></svg>`;
}

function route(movie) {
  return `#/movies/${movie.id}`;
}

function releaseDate(movie, formatter) {
  return movie.date ? formatter.format(new Date(movie.date)) : "Release date TBA";
}

function poster(movie, showRank = false) {
  const rank = showRank ? `<span class="rank">${movie.rank}</span>` : "";
  if (movie.art === null) return `<span class="poster poster-missing" aria-hidden="true">${icon("film")}${rank}</span>`;
  const position = `${(movie.art % 4) * 100 / 3}% ${Math.floor(movie.art / 4) * 100}%`;
  return `<span class="poster" style="background-position:${position}" aria-hidden="true">${rank}</span>`;
}

function rating(movie) {
  return [1, 2].includes(ratings[movie.id]) ? ratings[movie.id] : 0;
}

function ratingLabel(movie, score) {
  return `Thumbs up for ${movie.title}, ${score} out of 2. Tap to change.`;
}

function quickActions(movie, detail = false) {
  const score = rating(movie);
  return `
    <button class="button ${score ? "rated" : ""}" type="button" data-action="rate" data-movie="${movie.id}"
      aria-label="${ratingLabel(movie, score)}">${icon("thumb")} <span class="rating-count">${score}</span></button>
    <button class="button" type="button" data-action="calendar" data-movie="${movie.id}"
      aria-label="${movie.date ? `Add ${movie.title} to calendar` : `Calendar unavailable for ${movie.title}. Release date TBA.`}"
      ${movie.date ? "" : "disabled"}>${icon("calendar")} <span class="${detail ? "" : "calendar-label"}">${detail ? "Add to calendar" : "Calendar"}</span></button>`;
}

function cycleRating(movie, button) {
  const score = (rating(movie) + 1) % 3;
  ratings[movie.id] = score;
  saveStorage("movie-chase-storyboard-ratings", ratings);
  button.classList.toggle("rated", score !== 0);
  button.querySelector(".rating-count").textContent = score;
  button.setAttribute("aria-label", ratingLabel(movie, score));
  status.textContent = `${movie.title}, ${score} out of 2.`;
}

function setScene(scene) {
  document.querySelectorAll("[data-scene]").forEach(button => {
    if (button.dataset.scene === scene) {
      button.setAttribute("aria-current", "step");
    } else {
      button.removeAttribute("aria-current");
    }
  });
  const searching = scene === "search";
  document.querySelector("#scene-title").textContent = searching ? "Find a title from a few letters" : "During the previews";
  document.querySelector("#scene-description").textContent = searching ?
    "Open search from the upper right. The list filters as you type and keeps each movie’s rank and quick actions." :
    "Scroll the list as you watch. Tap the thumb to cycle through 0, 1, and 2. The calendar button adds a release-day reminder.";
  document.querySelector("#scene-action").textContent = searching ?
    "Try part of a title or close search to see all 20." :
    "Choose a calendar the first time. Later taps go straight to that calendar.";
}

function renderMovies() {
  const term = query.value.trim().toLowerCase();
  const matches = movies.filter(movie => movie.title.toLowerCase().includes(term));
  document.querySelector("#feed-title").textContent = term ? "Search results" : "Popular trailers for upcoming theatrical releases";
  document.querySelector("#feed-count").textContent = term ? `${matches.length} of ${movies.length}` : "";
  document.querySelector("#empty").hidden = matches.length !== 0;
  movieList.innerHTML = matches.map(movie => `
    <li class="movie">
      <a href="${route(movie)}" class="movie-link">
        ${poster(movie, true)}
        <span class="movie-copy"><strong>${movie.title}</strong><span>${releaseDate(movie, shortDate)}</span></span>
      </a>
      <div class="movie-actions">${quickActions(movie)}</div>
    </li>`).join("");
  return matches.length;
}

function setSearch(expanded, value = "", focus = false) {
  searchBar.hidden = !expanded;
  searchToggle.setAttribute("aria-expanded", String(expanded));
  searchToggle.setAttribute("aria-label", expanded ? "Close search" : "Search");
  searchToggle.innerHTML = expanded ? '<span aria-hidden="true">×</span>' : icon("search");
  query.value = value;
  screen.scrollTop = 0;
  setScene(expanded ? "search" : "browse");
  renderMovies();
  if (focus) (expanded ? query : searchToggle).focus();
}

function setView(nextView) {
  if (view === "home" && nextView !== "home") homeScroll = screen.scrollTop;
  view = nextView;
  const home = nextView === "home";
  appHeader.hidden = !home;
  appView.hidden = !home;
  subview.hidden = home;
  const label = document.querySelector("#device-label");
  if (home) {
    renderMovies();
    label.textContent = "moviechase.example";
  } else if (view === "detail") {
    renderDetail();
    label.textContent = `moviechase.example/movies/${currentMovie.id}`;
  } else {
    renderHandoff();
    label.textContent = "Calendar handoff preview";
  }
  screen.scrollTop = home ? homeScroll : 0;
}

function renderDetail() {
  const movie = currentMovie;
  subview.innerHTML = `
    <button type="button" class="button back" data-action="back-home">${icon("back")} Back to previews</button>
    <section class="detail" aria-labelledby="movie-title">
      ${poster(movie)}
      <div>
        <h2 id="movie-title" tabindex="-1">${movie.title}</h2>
        <p class="detail-date">${releaseDate(movie, fullDate)}</p>
        <p class="detail-description">${movie.description}</p>
      </div>
      <div class="detail-actions">${quickActions(movie, true)}</div>
    </section>`;
}

function calendarMethod() {
  return calendarMethods.find(method => method.id === preferredCalendar[mode]);
}

function methodLabel(method) {
  return (mode === "mobile" && method.mobileLabel) || method.label;
}

function renderHandoff() {
  const movie = calendarOrigin.movie;
  const method = calendarMethod();
  subview.innerHTML = `
    <button class="button back" type="button" data-action="back-calendar">${icon("back")} Back to Movie Chase</button>
    <section class="event-panel" aria-labelledby="event-title">
      <div class="view-heading">
        <h2 id="event-title" tabindex="-1">${methodLabel(method)}</h2>
        ${icon("calendar")}
      </div>
      <p class="muted">Simulated handoff. ${method[mode]}</p>
      <dl>
        <dt>Event</dt><dd>${movie.title} in theaters</dd>
        <dt>Date</dt><dd>${releaseDate(movie, fullDate)} · All day</dd>
        <dt>Created by</dt><dd><a class="event-link" href="${homepage}" data-action="visit-homepage">${homepage}</a></dd>
      </dl>
    </section>`;
}

function positionChooser() {
  const frame = device.getBoundingClientRect();
  calendarDialog.style.setProperty("--dialog-center", `${frame.left + frame.width / 2}px`);
  calendarDialog.style.setProperty("--dialog-width", `${frame.width - 20}px`);
  calendarDialog.style.setProperty("--dialog-bottom", `${Math.max(12, window.innerHeight - frame.bottom + 12)}px`);
}

function showCalendarChooser(movie) {
  pendingMovie = movie;
  document.querySelector("#calendar-title").textContent = movie ? "Choose a calendar" : "Calendar settings";
  const selected = calendarMethod();
  document.querySelector("#calendar-options").innerHTML = calendarMethods.map(method => `
    <button class="button calendar-option ${selected === method ? "rated" : ""}" type="button"
      data-action="choose-calendar" data-method="${method.id}" aria-pressed="${selected === method}">
      <strong>${methodLabel(method)}</strong><span>${method[mode]}</span>
    </button>`).join("");
  positionChooser();
  calendarDialog.showModal();
  (calendarDialog.querySelector('[aria-pressed="true"]') || calendarDialog.querySelector(".calendar-option")).focus();
}

function handOffCalendar(movie) {
  calendarOrigin = { movie, view };
  setView("handoff");
  document.querySelector("#event-title").focus();
}

function chooseCalendar(method) {
  preferredCalendar[mode] = method;
  saveStorage("movie-chase-storyboard-calendar", preferredCalendar);
  const movie = pendingMovie;
  calendarDialog.close();
  if (movie) {
    handOffCalendar(movie);
  } else {
    status.textContent = `Calendar set to ${methodLabel(calendarMethod())}.`;
  }
}

function clearRoute() {
  if (location.hash) history.replaceState(null, "", location.href.split("#")[0]);
}

function syncRoute() {
  const movie = movies.find(entry => route(entry) === location.hash);
  if (movie) {
    currentMovie = movie;
    setView("detail");
    document.querySelector("#movie-title").focus();
  } else {
    setView("home");
  }
}

function showHome() {
  clearRoute();
  homeScroll = 0;
  setView("home");
  setSearch(false);
}

document.querySelector(".modes").addEventListener("click", event => {
  const button = event.target.closest("[data-mode]");
  if (!button || mode === button.dataset.mode) return;
  if (view === "handoff") setView(calendarOrigin.view);
  mode = button.dataset.mode;
  stage.dataset.platform = mode;
  document.querySelectorAll("[data-mode]").forEach(option => {
    option.setAttribute("aria-pressed", String(option === button));
  });
});

document.querySelector(".scenes").addEventListener("click", event => {
  const button = event.target.closest("[data-scene]");
  if (!button) return;
  showHome();
  if (button.dataset.scene === "search") setSearch(true, "after");
});

query.addEventListener("input", () => {
  const count = renderMovies();
  status.textContent = `${count} of ${movies.length} trailers.`;
});

query.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    event.preventDefault();
    setSearch(false, "", true);
  }
});

stage.addEventListener("click", event => {
  const control = event.target.closest("[data-action]");
  if (!control) return;
  const movie = movies.find(entry => entry.id === control.dataset.movie);
  switch (control.dataset.action) {
    case "toggle-search":
      setSearch(searchBar.hidden, "", true);
      break;
    case "back-home":
      clearRoute();
      setView("home");
      (movieList.querySelector(`[href="${route(currentMovie)}"]`) || searchToggle).focus({ preventScroll: true });
      break;
    case "rate":
      cycleRating(movie, control);
      break;
    case "calendar-settings":
      showCalendarChooser();
      break;
    case "calendar":
      if (!movie.date) break;
      if (calendarMethod()) {
        handOffCalendar(movie);
      } else {
        showCalendarChooser(movie);
      }
      break;
    case "choose-calendar":
      chooseCalendar(control.dataset.method);
      break;
    case "close-calendar":
      calendarDialog.close();
      break;
    case "back-calendar":
      setView(calendarOrigin.view);
      screen.querySelector(`[data-action="calendar"][data-movie="${calendarOrigin.movie.id}"]`)?.focus({ preventScroll: true });
      break;
    case "visit-homepage":
      event.preventDefault();
      showHome();
      searchToggle.focus({ preventScroll: true });
      break;
  }
});

window.addEventListener("hashchange", syncRoute);
window.addEventListener("resize", () => {
  if (calendarDialog.open) positionChooser();
});
setScene("browse");
syncRoute();
