(() => {
  const shareLinks = document.querySelectorAll("[data-share-invitation]");
  const url = new URL("/mental-health/roundtable/", window.location.origin).href;
  const title = "Hii Clinician Roundtable";
  const text = "Hii is collecting interest in a clinician conversation on AI in clinical practice. Future dates are to be confirmed.";
  shareLinks.forEach((link) => link.addEventListener("click", async (event) => {
    if (!navigator.share) return;
    event.preventDefault();
    try { await navigator.share({ title, text, url }); }
    catch (error) { if (error?.name !== "AbortError") window.location.href = link.href; }
  }));
})();
