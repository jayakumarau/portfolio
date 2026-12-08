// ---- Settings: your GitHub username ----
const GITHUB_USER = "jayakumarau";

// Year in footer
document.getElementById("year").textContent = new Date().getFullYear();

// Mobile nav
const toggle = document.querySelector(".nav-toggle");
const links = document.querySelector(".nav-links");
toggle.addEventListener("click", () => {
  const open = links.classList.toggle("open");
  toggle.setAttribute("aria-expanded", String(open));
});
links.querySelectorAll("a").forEach((a) =>
  a.addEventListener("click", () => {
    links.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
  })
);

// Reveal on scroll
const io = new IntersectionObserver(
  (entries) => entries.forEach((e) => e.isIntersecting && (e.target.classList.add("visible"), io.unobserve(e.target))),
  { threshold: 0.12 }
);
document.querySelectorAll(".section h2, .tl-item, .skill-card, .cert, .course-list li, .stat").forEach((el) => {
  el.classList.add("reveal");
  io.observe(el);
});

// GitHub repos: loaded live from GitHub, so new public repos show up automatically
const grid = document.getElementById("repo-grid");
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function showFallback() {
  grid.innerHTML = `<div class="repo-empty">My projects live on GitHub. <a href="https://github.com/${GITHUB_USER}" target="_blank" rel="noopener">Browse them at github.com/${GITHUB_USER} →</a></div>`;
}

fetch(`https://api.github.com/users/${GITHUB_USER}/repos?per_page=100&sort=updated`)
  .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
  .then((repos) => {
    const list = repos
      .filter((r) => !r.fork && !r.archived && r.name.toLowerCase() !== `${GITHUB_USER}.github.io`)
      .sort((a, b) => b.stargazers_count - a.stargazers_count || new Date(b.pushed_at) - new Date(a.pushed_at))
      .slice(0, 6);
    if (!list.length) return showFallback();
    grid.innerHTML = list
      .map(
        (r) => `
        <a class="repo" href="${esc(r.html_url)}" target="_blank" rel="noopener">
          <h3>${esc(r.name)}</h3>
          <p>${esc(r.description || "No description yet.")}</p>
          <div class="repo-meta">
            ${r.language ? `<span class="lang">${esc(r.language)}</span>` : ""}
            <span>★ ${r.stargazers_count}</span>
            <span>Updated ${new Date(r.pushed_at).toLocaleDateString(undefined, { month: "short", year: "numeric" })}</span>
          </div>
        </a>`
      )
      .join("");
  })
  .catch(showFallback);
