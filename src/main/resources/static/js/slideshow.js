// slideshow.js (fixed)
// --- CONFIG ---
const NORMAL_PER_SLIDE_MS = 8000;  // increased time (≈ 4s more than before)
const HERO_PER_SLIDE_MS   = 12000; // keep the finale longer
const TYPE_H_SPEED = 30;           // ms per character for heading
const TYPE_P_SPEED = 18;           // ms per character for paragraph

let slideIndex = 0;
let confettiDone = false;
let playToken = 0;     // guard to stop old runs on replay
let nextTimeout = null;

const slides = () => Array.from(document.getElementsByClassName("slide"));
const music  = () => document.getElementById("bg-music");

// --- REPLAY BUTTON HELPERS ---
function hideReplayButton() {
  const btn = document.getElementById("replay-btn");
  if (btn) btn.style.display = "none";
}
function showReplayButton() {
  const btn = document.getElementById("replay-btn");
  if (btn) btn.style.display = "inline-block";
}

// --- AUDIO AUTOPLAY HANDLING ---
function tryPlayMusic({ restart=false } = {}) {
  const a = music();
  if (!a) return;

  if (restart) a.currentTime = 0;

  const attempt = a.play();
  if (attempt && typeof attempt.then === "function") {
    attempt.then(() => {
      // success → hide helper if visible
      const helper = document.getElementById("tap-to-play");
      if (helper) helper.style.display = "none";
    }).catch(() => {
      // blocked by browser; show helper + bind one-time pointer gesture
      const helper = document.getElementById("tap-to-play");
      if (helper) helper.style.display = "inline-block";
      const once = () => {
        a.play().finally(() => {
          if (helper) helper.style.display = "none";
        });
        window.removeEventListener("pointerdown", once, true);
      };
      window.addEventListener("pointerdown", once, true);
    });
  }
}

// --- TYPEWRITER ---
function typeText(el, text, speed) {
  return new Promise(resolve => {
    el.textContent = "";
    let i = 0;
    const tick = () => {
      el.textContent += text.charAt(i);
      i++;
      if (i < text.length) setTimeout(tick, speed);
      else resolve();
    };
    tick();
  });
}

async function typeSlideText(slideEl) {
  const h = slideEl.querySelector("h1, h2");
  const p = slideEl.querySelector("p");

  const hText = h.getAttribute("data-full") || h.textContent;
  const pText = p ? (p.getAttribute("data-full") || p.textContent) : "";

  h.setAttribute("data-full", hText);
  if (p) p.setAttribute("data-full", pText);

  await typeText(h, hText, TYPE_H_SPEED);
  if (p) await typeText(p, pText, TYPE_P_SPEED);
}

// --- CONFETTI ---
function fireConfetti() {
  const duration = 5000;
  const end = Date.now() + duration;

  (function frame() {
    confetti({ particleCount: 7, angle: 60, spread: 55, origin: { x: 0 } });
    confetti({ particleCount: 7, angle: 120, spread: 55, origin: { x: 1 } });
    if (Date.now() < end) requestAnimationFrame(frame);
  })();
}

// --- SLIDESHOW CORE (promise-driven so we can time total per slide) ---
async function showSlideLoop(token) {
  const all = slides();
  if (!all.length) return;

  // STOP condition: if index has advanced past last slide => show replay and quit
  // (Important: do this BEFORE hiding slides so the last slide remains visible)
  if (slideIndex >= all.length) {
    nextTimeout = null;
    showReplayButton();
    return;
  }

  // hide all, show current
  all.forEach(s => (s.style.display = "none"));
  const current = all[slideIndex];
  current.style.display = "block";

  const t0 = performance.now();
  await typeSlideText(current);

  // Finale confetti on last slide (only once each run)
  const isHero = (slideIndex === all.length - 1);
  if (isHero && !confettiDone) { fireConfetti(); confettiDone = true; }

  const target = isHero ? HERO_PER_SLIDE_MS : NORMAL_PER_SLIDE_MS;
  const elapsed = performance.now() - t0;
  const waitMs = Math.max(1000, target - elapsed);

  // schedule next slide if this run is still valid
  nextTimeout = setTimeout(() => {
    if (token !== playToken) return; // a replay started; drop this chain
    slideIndex++;
    showSlideLoop(token);
  }, waitMs);
}

// --- PUBLIC CONTROLS ---
function startShow({ restartMusic = false } = {}) {
  playToken++;                // invalidate any previous run
  if (nextTimeout) { clearTimeout(nextTimeout); nextTimeout = null; }
  slideIndex = 0;
  confettiDone = false;
  hideReplayButton();         // ensure replay is hidden while show runs
  if (restartMusic) tryPlayMusic({ restart: true });
  else tryPlayMusic();
  showSlideLoop(playToken);
}

function replayShow() {
  startShow({ restartMusic: true }); // also restarts music from the beginning
}

// --- BOOT ---
document.addEventListener("DOMContentLoaded", () => {
  hideReplayButton();  // hide immediately on load (safe even if CSS differs)
  startShow();         // autoplay once on page load
});

// expose for button
window.replayShow = replayShow;
