(() => {
  const button = document.querySelector(".menu-button");
  const nav = document.querySelector("#primary-nav");
  if (button && nav) {
    button.addEventListener("click", () => {
      const open = button.getAttribute("aria-expanded") === "true";
      button.setAttribute("aria-expanded", String(!open));
      nav.classList.toggle("is-open", !open);
    });
    nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
      button.setAttribute("aria-expanded", "false");
      nav.classList.remove("is-open");
    }));
  }
  const currentFile = location.pathname.split("/").filter(Boolean).pop() || "index.html";
  document.querySelectorAll("#primary-nav a").forEach(link => {
    const href = (link.getAttribute("href") || "").split("/").filter(Boolean).pop();
    if (href === currentFile) link.setAttribute("aria-current", "page");
  });
})();