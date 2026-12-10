"use strict";
// Runs before first paint so a saved light theme does not flash dark.
(() => {
  let theme = "dark";
  try { if (localStorage.getItem("qadam-theme") === "light") theme = "light"; } catch {}
  document.documentElement.dataset.theme = theme;
})();
