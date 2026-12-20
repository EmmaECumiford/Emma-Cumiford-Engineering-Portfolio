/* ===========================================
   1. LAYERED STARFIELD
   Draws stars on a <canvas> fixed behind the page.
   Each layer moves at a different speed when you scroll (parallax),
   so close stars move faster than far ones, which gives depth.
   =========================================== */

// EDIT these to change the look of each layer
const STAR_LAYERS = [
  { count: 180, size: 0.6, speed: 0.05, brightness: 0.5 },  // far: tiny, dim, slow
  { count: 90,  size: 1.0, speed: 0.15, brightness: 0.75 }, // middle
  { count: 35,  size: 1.6, speed: 0.30, brightness: 1.0 },  // near: big, bright, fast
];
const STAR_COLORS = ["#ffffff", "#cfe0ff", "#9cc3ff"]; // white + light blues

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const canvas = document.createElement("canvas");
canvas.className = "starfield";
canvas.setAttribute("aria-hidden", "true");
// Pin the canvas behind everything (also set in style.css under .starfield).
// Set here too so the layout can never get pushed down by the canvas.
Object.assign(canvas.style, {
  position: "fixed", inset: "0", width: "100%", height: "100%",
  zIndex: "-2", pointerEvents: "none",
});
document.body.prepend(canvas);
const ctx = canvas.getContext("2d");

let width, height, stars = [];

function makeStars() {
  const ratio = window.devicePixelRatio || 1;
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

  stars = [];
  STAR_LAYERS.forEach((layer) => {
    // scale star count with screen size so phones aren't overcrowded
    const n = Math.round(layer.count * (width * height) / (1440 * 900));
    for (let i = 0; i < n; i++) {
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: layer.size * (0.7 + Math.random() * 0.6),
        speed: layer.speed,
        brightness: layer.brightness,
        color: STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)],
        twinkle: Math.random() * Math.PI * 2, // each star twinkles out of sync
      });
    }
  });
}

function drawStars(time) {
  ctx.clearRect(0, 0, width, height);
  const scroll = window.scrollY;

  for (const s of stars) {
    // move up with scroll, wrapping around the bottom so stars never run out
    const y = ((s.y - scroll * s.speed) % height + height) % height;
    const flicker = reduceMotion ? 1 : 0.65 + 0.35 * Math.sin(time / 900 + s.twinkle);
    ctx.globalAlpha = s.brightness * flicker;
    ctx.fillStyle = s.color;
    ctx.beginPath();
    ctx.arc(s.x, y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function animate(time) {
  drawStars(time);
  if (!reduceMotion) requestAnimationFrame(animate);
}

makeStars();
requestAnimationFrame(animate);
window.addEventListener("resize", makeStars);
if (reduceMotion) window.addEventListener("scroll", () => drawStars(0));


/* ===========================================
   2. ROCKET SCROLL TRACKER
   A thin line on the right side. The line fills in and the rocket
   moves down it as you scroll through the page.
   =========================================== */

const tracker = document.createElement("div");
tracker.className = "scroll-tracker";
tracker.setAttribute("aria-hidden", "true");
tracker.innerHTML = `
  <div class="track-fill"></div>
  <div class="rocket">
    <svg viewBox="0 0 24 48" fill="none" stroke-width="1.4" stroke-linejoin="round">
      <!-- flame (at the top, because the rocket flies down the page) -->
      <path class="flame" d="M9 6 L12 0 L15 6" />
      <!-- body, pointing down -->
      <path d="M8 8 h8 v20 c0 6 -2 11 -4 14 c-2 -3 -4 -8 -4 -14 z" />
      <!-- window -->
      <circle cx="12" cy="24" r="2.2" />
      <!-- fins -->
      <path d="M8 10 L3 6 V14 L8 17 M16 10 L21 6 V14 L16 17" />
    </svg>
  </div>
`;
document.body.appendChild(tracker);

const fill = tracker.querySelector(".track-fill");
const rocket = tracker.querySelector(".rocket");

function updateTracker() {
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const progress = maxScroll > 0 ? window.scrollY / maxScroll : 0; // 0 at top, 1 at bottom
  fill.style.height = progress * 100 + "%";
  rocket.style.top = progress * 100 + "%";
}

updateTracker();
window.addEventListener("scroll", updateTracker, { passive: true });
window.addEventListener("resize", updateTracker);


/* ===========================================
   3. PROJECT FILTER BUTTONS (only runs on the Projects page)
   Each card has data-category="...". Clicking a button hides the
   cards that don't match.
   =========================================== */

const filterButtons = document.querySelectorAll(".filter-btn");
const projectCards = document.querySelectorAll(".project-card");

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;
    filterButtons.forEach((b) => b.classList.toggle("active", b === button));
    projectCards.forEach((card) => {
      const categories = card.dataset.category.split(" ");
      card.classList.toggle("hidden", filter !== "all" && !categories.includes(filter));
    });
  });
});

// Flip the rocket when the scroll direction changes
{
  const rocket = document.querySelector('.rocket'); // change .rocket to your rocket's class or id
  let lastY = window.scrollY;

  if (rocket) {
    window.addEventListener('scroll', () => {
      const y = window.scrollY;
      if (y < lastY) rocket.classList.add('going-up');      // scrolling up
      else if (y > lastY) rocket.classList.remove('going-up'); // scrolling down
      lastY = y;
    }, { passive: true });
  }
}