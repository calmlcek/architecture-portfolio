// Keep the three-line button available even when the navigation slides away.
const header = document.querySelector(".mainNav");
const menu = document.querySelector("#mainMenu");
const menuButton = document.querySelector(".menuToggle");
const phone = window.matchMedia("(max-width: 767.98px)");

function showNavigation(open) {
  header.classList.toggle("isClosed", !open);
  menu.inert = !open;
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Hide navigation" : "Show navigation");
}

function updateHeader() {
  header.classList.toggle("isScrolled", window.scrollY > 16);
}

showNavigation(!phone.matches);
updateHeader();
window.addEventListener("scroll", updateHeader, { passive: true });
window.addEventListener("pageshow", updateHeader);
phone.addEventListener("change", () => showNavigation(!phone.matches));

menuButton.addEventListener("click", function () {
  showNavigation(header.classList.contains("isClosed"));
});

document.addEventListener("keydown", function (event) {
  if (event.key === "Escape" && !menu.inert && !document.querySelector("dialog[open]")) {
    showNavigation(false);
    menuButton.focus();
  }
});

function closeOutsideMenu(event) {
  if (phone.matches && !menu.inert && !header.contains(event.target)) {
    showNavigation(false);
  }
}
document.addEventListener("click", closeOutsideMenu);
document.addEventListener("focusin", closeOutsideMenu);

// Home page. Visitors can swipe, use the buttons or press the arrow keys.
const feature = document.querySelector("#feature");
if (feature) {
  const slides = feature.querySelectorAll(".carousel-item");
  const status = document.querySelector("#slideStatus");
  const carousel = new bootstrap.Carousel(feature, { interval: 9000, pause: false });
  const playback = document.querySelector("#playback");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  playback.hidden = false;

  function setPlayback(playing) {
    if (playing) carousel.cycle();
    else carousel.pause();
    playback.classList.toggle("playing", playing);
    playback.setAttribute("aria-label", playing ? "Pause slideshow" : "Play slideshow");
    status.setAttribute("aria-live", playing ? "off" : "polite");
  }

  setPlayback(!motion.matches);
  playback.onclick = () => setPlayback(!playback.classList.contains("playing"));
  motion.addEventListener("change", () => setPlayback(false));
  feature.addEventListener("pointerdown", function (event) {
    if (!playback.contains(event.target)) setPlayback(false);
  });
  feature.addEventListener("keydown", function (event) {
    if (event.target !== playback) setPlayback(false);
  });

  feature.addEventListener("slide.bs.carousel", function (event) {
    const number = event.to + 1;
    status.textContent = number + " of " + slides.length + ". " + slides[event.to].querySelector("img").alt;
  });
}

// Projects page. Both layouts use the same HTML.
const projects = document.querySelector("#projectList");
if (projects) {
  const choices = document.querySelectorAll(".viewOptions button");
  document.querySelector(".viewOptions").hidden = false;
  choices.forEach(function (button) {
    button.addEventListener("click", function () {
      projects.classList.toggle("listView", button.dataset.view === "list");
      choices.forEach(function (choice) {
        choice.setAttribute("aria-pressed", choice === button);
      });
    });
  });
}

// Project pages. The native dialog handles focus and the Escape key.
const viewer = document.querySelector("#imageViewer");
if (viewer) {
  const images = document.querySelectorAll(".enlarge");
  let current = 0;

  function showImage(index) {
    current = (index + images.length) % images.length;
    const button = images[current];
    const photo = button.querySelector("img").cloneNode();
    photo.loading = "eager";
    document.querySelector("#largePhoto").replaceChildren(photo);
    document.querySelector("#photoNumber").textContent = (current + 1) + " / " + images.length;
    document.querySelector("#photoCaption").textContent = button.nextElementSibling.textContent;
  }

  images.forEach(function (button, index) {
    button.addEventListener("click", function () {
      showImage(index);
      viewer.showModal();
    });
  });

  document.querySelector("#prevPhoto").onclick = () => showImage(current - 1);
  document.querySelector("#nextPhoto").onclick = () => showImage(current + 1);
  document.querySelector("#closePhoto").onclick = () => viewer.close();
  viewer.addEventListener("keydown", function (event) {
    if (event.key === "ArrowLeft") showImage(current - 1);
    if (event.key === "ArrowRight") showImage(current + 1);
  });
}
