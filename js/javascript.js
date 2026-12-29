// FLOATING TABLE OF CONTENTS
document.addEventListener("DOMContentLoaded", function () {
  const menuToggle = document.getElementById("dr-menu-toggle");
  const menuModal = document.getElementById("dr-menu-modal");
  const menuClose = document.getElementById("dr-menu-close");
  const menuList = document.getElementById("dr-menu-list");
  const originalToc = document.querySelector(".dr-toc-list");
  if (!menuToggle || !menuModal || !menuClose || !menuList || !originalToc) {
    return;
  }
  // COPY EXISTING TABLE OF CONTENTS
  menuList.replaceChildren(
    ...Array.from(originalToc.querySelectorAll("li"), (item) =>
      item.cloneNode(true),
    ),
  );
  const menuLinks = menuList.querySelectorAll('a[href^="#"]');
  menuToggle.addEventListener("click", function () {
    for (const link of menuLinks) {
      link.classList.remove("is-active");
      link.removeAttribute("aria-current");
    }
    let activeLink = null;
    let closestTop = -Infinity;
    const readingPosition = window.innerHeight * 0.3;
    menuLinks.forEach(function (link) {
      const id = link.getAttribute("href").slice(1);
      const section = document.getElementById(id);
      if (!section) return;
      const rect = section.getBoundingClientRect();
      if (
        rect.top <= readingPosition &&
        rect.bottom > readingPosition &&
        rect.top >= closestTop
      ) {
        closestTop = rect.top;
        activeLink = link;
      }
    });
    if (activeLink) {
      activeLink.classList.add("is-active");
      activeLink.setAttribute("aria-current", "location");
    }
    menuModal.showModal();
    menuModal.scrollTop = 0;
    menuToggle.setAttribute("aria-expanded", "true");
    document.documentElement.classList.add("dr-menu-open");
    menuClose.focus({
      preventScroll: true,
    });
  });
  // CLOSE MENU
  function closeMenu() {
    if (menuModal.open) {
      menuModal.close();
    }
    resetMenu();
  }
  menuClose.addEventListener("click", closeMenu);
  menuModal.addEventListener("close", resetMenu);
  function resetMenu() {
    if (menuModal.open) return;
    document.documentElement.classList.remove("dr-menu-open");
    menuToggle.setAttribute("aria-expanded", "false");
  }
  // CLICK OUTSIDE MENU
  menuModal.addEventListener("click", function (event) {
    if (event.target !== menuModal) return;
    const rect = menuModal.getBoundingClientRect();
    const outside =
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom;
    if (outside) {
      closeMenu();
    }
  });
  // NAVIGATE TO SECTION
  menuModal.addEventListener("click", function (event) {
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    const targetId = link.getAttribute("href").slice(1);
    const target = document.getElementById(targetId);
    if (!target) return;
    event.preventDefault();
    closeMenu();
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    requestAnimationFrame(function () {
      target.scrollIntoView({
        behavior: reducedMotion ? "instant" : "smooth",
        block: "start",
      });
      if (!target.hasAttribute("tabindex")) {
        target.setAttribute("tabindex", "-1");
        target.addEventListener(
          "blur",
          function () {
            target.removeAttribute("tabindex");
          },
          { once: true },
        );
      }
      target.focus({
        preventScroll: true,
      });
      history.pushState(null, "", "#" + targetId);
    });
  });
});
const plot = document.getElementById("drLaserChart");
if (plot) {
  const totals = [17121, 23082, 28906, 30411, 33290, 36636, 49704];
  plot.replaceChildren();
  totals.forEach((total, i) => {
    const year = 2019 + i;
    const count = total.toLocaleString("ja-JP");
    const bar = document.createElement("div");
    bar.className = "dr-year";
    bar.style.cursor = "default";
    const color = year === 2025 ? "#20b2aa" : "#09588d";
    bar.innerHTML = `
            <span class="dr-stack"
                style="
                    height:${total / 550}%;
                    background:${color};
                    border-radius:6px 6px 0 0;
                ">
                <b>${count}</b>
            </span>
            <span class="dr-year-label">
                ${year}
            </span>
        `;
    plot.appendChild(bar);
  });
  plot.classList.add("dr-in-view");
}
// Open the existing career disclosure for navigation and deep links.
function openCareer(hash) {
  const target = document.getElementById(hash.slice(1));
  const panel =
    target?.closest(".jp-more") ||
    target?.querySelector(":scope.jp-path > .jp-more");
  if (panel) panel.open = true;
}
document.addEventListener(
  "click",
  (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (link) openCareer(link.hash);
  },
  true,
);
window.addEventListener("hashchange", () => openCareer(location.hash));
if (location.hash) {
  openCareer(location.hash);
  requestAnimationFrame(() =>
    document.getElementById(location.hash.slice(1))?.scrollIntoView(),
  );
}
