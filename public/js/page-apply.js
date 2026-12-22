document.querySelectorAll("[data-save]").forEach(box => {
  const key = "check-" + box.dataset.save;
  try { box.checked = localStorage.getItem(key) === "1"; } catch (e) {}
  box.addEventListener("change", () => { try { localStorage.setItem(key, box.checked ? "1" : "0"); } catch (e) {} });
});
startLanguage();
