// script.js
document.addEventListener("DOMContentLoaded", function () {
  const music = document.getElementById("bg-music");
  const tapBtn = document.getElementById("tap-to-play");
  const customPopup = document.getElementById("customPopup"); // optional in your markup
  const popupText = document.getElementById("popup-text");
  const celebrateBtn = document.getElementById("celebrateBtn");
  const surpriseDiv = document.getElementById("surprise"); // optional element (may be null)
  const surpriseModal = document.getElementById("surpriseModal");
  const closeModalBtn = document.querySelector(".close");

  let confettiActive = false;

  // Try to play music; if blocked show the tap helper
  function tryPlayMusic({ restart = false } = {}) {
    if (!music) return Promise.resolve();
    try {
      if (restart) music.currentTime = 0;
      // sensible default volume
      if (typeof music.volume === "number") music.volume = 0.8;
      music.muted = false;
      const p = music.play();
      if (p && typeof p.then === "function") {
        return p.then(() => {
          if (tapBtn) tapBtn.style.display = "none";
        }).catch((err) => {
          // play was blocked — show tap helper
          if (tapBtn) tapBtn.style.display = "inline-block";
          console.warn("Autoplay blocked, user gesture required to play audio.", err);
        });
      }
    } catch (err) {
      if (tapBtn) tapBtn.style.display = "inline-block";
      console.warn("Error while trying to play audio:", err);
    }
    return Promise.resolve();
  }

  // Stop background music and reset to start
  function stopMusic() {
    if (!music) return;
    try {
      music.pause();
      music.currentTime = 0;
    } catch (err) {
      console.warn("Error stopping music:", err);
    }
    // hide tap helper when modal closed (so it doesn't float unexpectedly)
    if (tapBtn) tapBtn.style.display = "none";
  }

  // Show custom popup (if used)
  function showPopup(text) {
    if (text && popupText) popupText.textContent = text;
    if (customPopup) customPopup.style.display = "flex";
  }

  // Close custom popup (if used)
  function closePopup() {
    if (customPopup) customPopup.style.display = "none";
  }

  // Stop confetti by disabling further frames
  function stopConfetti() {
    confettiActive = false;
  }

  // Fire confetti for duration ms (respects confettiActive flag)
  function fireConfetti(duration = 4000) {
    confettiActive = true;
    const end = Date.now() + duration;
    (function frame() {
      if (!confettiActive) return; // stop early if requested
      confetti({ particleCount: 7, angle: 60, spread: 55, origin: { x: 0 } });
      confetti({ particleCount: 7, angle: 120, spread: 55, origin: { x: 1 } });
      if (Date.now() < end && confettiActive) requestAnimationFrame(frame);
    })();
  }

  // Close modal and stop music/confetti
  function closeModal() {
    if (surpriseModal) surpriseModal.style.display = "none";
    if (surpriseDiv) surpriseDiv.style.display = "none";
    stopMusic();
    stopConfetti();
    closePopup();
  }

  // Start celebration (called by button listener)
  function startCelebration() {
    // show surprise area if present
    if (surpriseDiv) surpriseDiv.style.display = "block";

    // open modal if present
    if (surpriseModal) surpriseModal.style.display = "block";

    // attempt to play music (restart from 0 each time user explicitly clicks)
    tryPlayMusic({ restart: true }).finally(() => {
      // show popup and fire confetti after trying to play music
      showPopup("🎉 Happy Birthday Sourish 🎉");
      fireConfetti(5000);
    });
  }

  // Attach event listeners (guard for null elements)
  if (celebrateBtn) {
    celebrateBtn.addEventListener("click", startCelebration);
  }

  if (closeModalBtn) {
    closeModalBtn.addEventListener("click", closeModal);
  }

  // Close modal when clicking outside of the modal content AND stop music/confetti
  window.addEventListener("click", (event) => {
    if (event.target === surpriseModal) {
      closeModal();
    }
  });

  // Tap-to-play fallback: user clicks this to allow audio (visible only if autoplay blocked)
  if (tapBtn) {
    tapBtn.addEventListener("click", function () {
      // only attempt play — don't automatically open modal
      tryPlayMusic({ restart: true });
      tapBtn.style.display = "none";
    });
  }

  // expose helpers if you want to call them from console or inline markup
  window.startCelebration = startCelebration;
  window.showPopup = showPopup;
  window.closePopup = closePopup;
  window.closeModal = closeModal;
});
