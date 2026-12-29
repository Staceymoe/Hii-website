(() => {
  const shareLinks = document.querySelectorAll("[data-share-invitation]");
  if (!shareLinks.length) return;
  const roundtableUrl = new URL("/mental-health/roundtable/", window.location.origin).href;
  const title = "Hii Clinician Roundtable";
  const text = "Hii invites clinicians to express interest in a future facilitated roundtable on human-AI relationships in clinical practice. Dates are not currently announced.";
  shareLinks.forEach((link) => {
    link.addEventListener("click", async (event) => {
      if (!navigator.share) return;
      event.preventDefault();
      try { await navigator.share({ title, text, url: roundtableUrl }); }
      catch (error) {
        if (error?.name === "AbortError") return;
        document.querySelectorAll("[data-share-status]").forEach((node) => { node.textContent = "Your email app will open with the roundtable link."; });
        window.location.href = link.href;
      }
    });
  });
})();
