const DATA_URL = "data/portfolio.json"; // relative path: works on GitHub Pages subpaths
const $ = (sel, root = document) => root.querySelector(sel);
let GALLERIES = []; // optional per-project image galleries from the JSON

// Small helper that builds an element. Using textContent keeps JSON text safe.
function el(tag, { text, cls, attrs = {} } = {}, kids = []) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (cls) node.className = cls;
  Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v));
  kids.forEach(k => node.append(k));
  return node;
}

/* ---------- 1. Fetch + error handling ---------- */
async function loadPortfolio() {
  const status = $("#status");
  try {
    const response = await fetch(DATA_URL);
    if (!response.ok) throw new Error(`Could not load ${DATA_URL} (HTTP ${response.status}).`);
    const data = await response.json();
    renderAll(data);
    status.hidden = true;
    $("#main").hidden = false;
    initFeatures();
    initExtras();
  } catch (err) {
    console.error(err);
    status.className = "status error";
    status.textContent = "The portfolio could not be loaded. Check data/portfolio.json and refresh the page. " + err.message;
  }
}

/* ---------- 2. Rendering (every list is a loop; no per-item HTML) ---------- */
function renderAll(d) {
  const p = d.personalInfo;
  document.title = `${p.name} | Portfolio`;
  $("#brand").textContent = p.name;

  // Hero
  $("#home").replaceChildren(
    el("div", { cls: "frame" }, [
      el("h1", { attrs: { id: "hero-name" } }, p.name.split(" ").map(w => el("span", { text: w }))),
      el("figure", { cls: "portrait" }, [el("img", { attrs: { src: p.profileImage, alt: p.profileAlt, width: 200, height: 250 } })])
    ]),
    el("div", { cls: "hero-text" }, [
      el("p", { text: p.role, cls: "role" }),
      el("p", { text: p.tagline, cls: "tagline" }),
      el("a", { text: p.ctaText, cls: "btn", attrs: { href: p.ctaLink } })
    ])
  );

  // About
  $("#about-content").replaceChildren(
    el("div", {}, p.about.map(t => el("p", { text: t }))),
    el("aside", {}, [
      el("h3", { text: "Interests" }),
      el("ul", {}, p.interests.map(i => el("li", { text: i }))),
      el("h3", { text: "Goals", attrs: { style: "margin-top:1rem" } }),
      el("p", { text: p.goals })
    ])
  );

  // Skills
  $("#skills-list").replaceChildren(...d.skills.map(s =>
    el("article", { cls: "card skill" }, [
      el("h3", { text: s.category }),
      el("ul", { cls: "tags" }, s.items.map(i => el("li", { text: i })))
    ])
  ));

  // Projects
  GALLERIES = d.projects.map(pr => pr.gallery || []);
  $("#projects-list").replaceChildren(...d.projects.map((pr, idx) => {
    const card = el("article", { cls: "card", attrs: { "data-tech": pr.technologies.join("|") } }, [
      el("div", { cls: "media" }, [el("img", { attrs: { src: pr.image, alt: pr.imageAlt || pr.title, loading: "lazy", width: 640, height: 800 } }), el("a", { cls: "go", text: "\u2197", attrs: { href: pr.link, target: "_blank", rel: "noopener", "aria-hidden": "true", tabindex: "-1" } })]),
      el("div", { cls: "body" }, [
        el("h3", { text: pr.title }),
        el("p", { text: pr.description }),
        el("ul", { cls: "tags" }, pr.technologies.map(t => el("li", { text: t }))),
        ...(pr.gallery && pr.gallery.length ? [el("button", { text: `View designs (${pr.gallery.length})`, cls: "chip gallery-btn", attrs: { type: "button", "data-project": String(idx) } })] : []),
        el("a", { text: "View project", attrs: { href: pr.link, target: "_blank", rel: "noopener" } })
      ])
    ]);
    return card;
  }));

  // Education
  $("#education-list").replaceChildren(...d.education.map(e =>
    el("article", {}, [
      el("h3", { text: e.institution }),
      el("p", { text: e.program }),
      el("p", { text: e.years, cls: "years" }),
      el("p", { text: e.description })
    ])
  ));

  // Contact (email + every social link)
  const links = [{ label: "Email", url: `mailto:${p.email}` }, ...d.socialLinks];
  $("#contact-list").replaceChildren(...links.map(l =>
    el("li", {}, [el("a", { text: l.label, attrs: { href: l.url, target: l.url.startsWith("mailto:") ? "_self" : "_blank", rel: "noopener" } })])
  ));

  // Footer (generated)
  $("#footer-text").textContent = `© ${new Date().getFullYear()} ${p.name}. All rights reserved.`;
}

/* ---------- 3. Interactive features ---------- */
function initFeatures() {
  // Feature 2: mobile menu
  const menuBtn = $("#menu-btn"), nav = $("#nav");
  menuBtn.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(open));
  });
  nav.addEventListener("click", e => {
    if (e.target.closest("a")) { nav.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false"); }
  });

  // Feature 3: project filter (buttons are built from the technologies in the JSON)
  const cards = [...document.querySelectorAll("#projects-list .card")];
  const techs = [...new Set(cards.flatMap(c => c.dataset.tech.split("|")))].sort();
  const bar = $("#project-filters");
  const chips = ["All", ...techs].map(name => el("button", { text: name, cls: "chip", attrs: { type: "button", "aria-pressed": String(name === "All") } }));
  bar.replaceChildren(...chips);
  bar.addEventListener("click", e => {
    const chip = e.target.closest(".chip");
    if (!chip) return;
    chips.forEach(c => c.setAttribute("aria-pressed", String(c === chip)));
    cards.forEach(c => { c.hidden = chip.textContent !== "All" && !c.dataset.tech.split("|").includes(chip.textContent); });
  });

  // Feature 4: back-to-top button
  const topBtn = $("#to-top");
  addEventListener("scroll", () => { topBtn.hidden = scrollY < 500; }, { passive: true });
  topBtn.addEventListener("click", () => scrollTo({ top: 0 }));

  // Feature 5: highlight the nav link of the section in view
  const navLinks = [...document.querySelectorAll("#nav a")];
  const observer = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) navLinks.forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + en.target.id));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  document.querySelectorAll("main section").forEach(s => observer.observe(s));

  // Feature 6: sections ease in on scroll; mountains drift slower than the page
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const rise = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add("in"); rise.unobserve(e.target); }
    }), { threshold: 0.1 });
    document.querySelectorAll("main section:not(#home)").forEach(s => { s.classList.add("reveal"); rise.observe(s); });
    const hero = $("#home");
    addEventListener("scroll", () => hero.style.setProperty("--sy", Math.min(scrollY, 700) * 0.15 + "px"), { passive: true });
  }

  // In-page links (hero button, nav) scroll with JS so they also work inside embedded previews
  document.addEventListener("click", e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.getAttribute("href") === "#") return;
    const target = document.getElementById(a.getAttribute("href").slice(1));
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    try { history.replaceState(null, "", a.getAttribute("href")); } catch (err) { /* ignored in sandboxed frames */ }
  });

  // Feature 7: project gallery lightbox (only for projects that have a "gallery" array in the JSON)
  const dlg = $("#gallery"), gImg = $("#gallery-img"), gCap = $("#gallery-cap");
  let gList = [], gPos = 0;
  const showSlide = n => {
    gPos = (n + gList.length) % gList.length;
    const g = gList[gPos];
    gImg.src = g.src; gImg.alt = g.alt || g.caption || "";
    gCap.textContent = `${g.caption || ""} (${gPos + 1} of ${gList.length})`.trim();
  };
  $("#projects-list").addEventListener("click", e => {
    const btn = e.target.closest(".gallery-btn");
    if (!btn) return;
    gList = GALLERIES[Number(btn.dataset.project)] || [];
    if (!gList.length) return;
    showSlide(0);
    dlg.showModal();
  });
  $("#gallery-prev").addEventListener("click", () => showSlide(gPos - 1));
  $("#gallery-next").addEventListener("click", () => showSlide(gPos + 1));
  $("#gallery-close").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener("keydown", e => {
    if (e.key === "ArrowLeft") showSlide(gPos - 1);
    if (e.key === "ArrowRight") showSlide(gPos + 1);
  });
}

loadPortfolio();

/* Extra motion: scroll progress bar, staggered entrances, pointer-following hero glow */
function initExtras() {
  const bar = $("#progress");
  const update = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  };
  addEventListener("scroll", update, { passive: true });
  update();
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  document.querySelectorAll(".grid, .timeline, .contact").forEach(g =>
    [...g.children].forEach((c, i) => c.style.setProperty("--i", i)));
  const hero = $("#home");
  if (matchMedia("(hover: hover)").matches) {
    hero.addEventListener("pointermove", e => {
      const r = hero.getBoundingClientRect();
      hero.style.setProperty("--mx", (e.clientX - r.left) + "px");
      hero.style.setProperty("--my", (e.clientY - r.top) + "px");
    });
  }
}
