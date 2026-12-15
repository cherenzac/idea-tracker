(() => {
  "use strict";
  const stops = [];
  function stopAll() { stops.forEach(stop => stop()); }
  document.querySelectorAll(".concept").forEach(card => {
    const image = card.querySelector("img[data-gif]");
    const button = card.querySelector("button");
    if (!image || !button) return;
    // A slug maps to a local asset; never load a remote URL from markup.
    const slug = image.dataset.gif;
    if (!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return;
    const clip = `clips/${slug}.gif`;
    function stop() {
      image.hidden = true;
      image.removeAttribute("src");
      // Play and Stop are different actions. The current label already names the action.
      button.textContent = "Play GIF";
    }
    // Start with the same label and unloaded state used after Stop or an error.
    stop();
    stops.push(stop);
    card.addEventListener("toggle", () => { if (!card.open) stop(); });
    button.addEventListener("click", () => {
      const wasPlaying = !image.hidden;
      stopAll();
      if (wasPlaying) return;
      image.src = clip;
      image.hidden = false;
      button.textContent = "Stop GIF";
    });
    image.addEventListener("error", stop);
    button.hidden = false;
  });
  window.matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", stopAll);
  // Back/Forward can restore the page from memory, so leave it stopped.
  window.addEventListener("pagehide", stopAll);
  document.addEventListener("visibilitychange", () => { if (document.hidden) stopAll(); });
  function openLinkedConcept() {
    const card = document.getElementById(window.location.hash.slice(1));
    if (card && card.matches(".concept")) card.open = true;
  }
  window.addEventListener("hashchange", openLinkedConcept);
  openLinkedConcept();
})();