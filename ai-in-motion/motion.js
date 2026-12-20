(() => {
  "use strict";
  const stops = [];
  function stopAll() { stops.forEach(stop => stop()); }
  document.querySelectorAll(".concept").forEach(card => {
    const image = card.querySelector("img[data-gif]");
    const button = card.querySelector("button");
    const status = card.querySelector(".clip-status");
    if (!image || !button || !status) return;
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
    // Start with the clip unloaded; the written steps are always available.
    stop();
    stops.push(stop);
    card.addEventListener("toggle", () => { if (!card.open) stop(); });
    button.addEventListener("click", () => {
      const wasPlaying = !image.hidden;
      stopAll();
      if (wasPlaying) return;
      status.textContent = "";
      image.hidden = false;
      button.textContent = "Stop GIF";
      image.src = clip;
    });
    image.addEventListener("error", () => {
      if (image.hidden) return;
      stop();
      status.textContent = "The GIF couldn’t load. Try again or follow the written steps.";
    });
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
