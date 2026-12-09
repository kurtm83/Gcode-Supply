// Data-driven portfolio: grid, category filter, native-dialog project viewer, reveal.

const CAT_LABEL = { tv: "TV", theatre: "Theatre", retail: "Retail", events: "Events", product: "Product" };
const byId = Object.fromEntries(PROJECTS.map((p) => [p.id, p]));

const grid = document.getElementById("grid");
const count = document.getElementById("count");

function firstSentence(text) {
  const m = String(text).match(/^[^.!?]+[.!?]/);
  return (m ? m[0] : text).trim();
}

function openProject(p) {
  const shots = [{ img: p.img, w: p.w, h: p.h, alt: p.alt }]
    .concat(GALLERY_DATA[p.id] || []);

  dlgTitle.textContent = p.title;
  dlgMeta.textContent = p.meta;
  dlgDesc.textContent = p.desc;
  dlgGoal.textContent = p.goal;
  dlgSkills.replaceChildren(...p.skills.map((s) => {
    const li = document.createElement("li");
    li.textContent = s;
    return li;
  }));

  const setViewer = () => setViewerShots(shots, p.title);

  const dlgVideo = document.getElementById("dlg-video");
  const dlgVideoLink = document.getElementById("dlg-video-link");
  if (p.video) {
    dlgVideo.hidden = false;
    dlgVideoLink.href = p.video;
    dlgVideoLink.textContent = p.videoText || "▶ Watch the build video";
  } else {
    dlgVideo.hidden = true;
    dlgVideoLink.removeAttribute("href");
  }

  setViewer();
  dialog.showModal();
}

for (const p of PROJECTS) {
  const art = document.createElement("article");
  art.className = "card";
  art.dataset.cat = p.cat;
  art.tabIndex = 0;
  art.setAttribute("role", "button");
  art.setAttribute("aria-haspopup", "dialog");
  art.setAttribute("aria-label", `Open project: ${p.title}`);
  art.innerHTML = `
    <figure>
      <img src="${p.img}" alt="${p.alt}" width="${p.w}" height="${p.h}" loading="lazy">
      <figcaption>${CAT_LABEL[p.cat] || p.cat}</figcaption>
    </figure>
    <div class="card-body">
      <h3></h3>
      <p></p>
    </div>`;
  art.querySelector("h3").textContent = p.title;
  art.querySelector(".card-body p").textContent = firstSentence(p.desc);
  art.addEventListener("click", () => openProject(p));
  art.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openProject(p);
    }
  });
  grid.appendChild(art);
}

const cards = document.querySelectorAll(".card");

function applyFilter(cat) {
  let shown = 0;
  for (const card of cards) {
    const match = cat === "all" || card.dataset.cat === cat;
    card.hidden = !match;
    if (match) shown += 1;
  }
  count.textContent = `${shown} project${shown === 1 ? "" : "s"}`;
}

const chips = document.querySelectorAll(".chip");
for (const chip of chips) {
  chip.addEventListener("click", () => {
    for (const c of chips) c.setAttribute("aria-pressed", String(c === chip));
    applyFilter(chip.dataset.filter);
  });
}
applyFilter("all");

// ---- Project dialog ----
const dialog = document.getElementById("project-dialog");
const dlgTitle = document.getElementById("dlg-title");
const dlgMeta = document.getElementById("dlg-meta");
const dlgDesc = document.getElementById("dlg-desc");
const dlgGoal = document.getElementById("dlg-goal");
const dlgSkills = document.getElementById("dlg-skills");
const dlgMain = document.getElementById("dlg-main");
const dlgThumbs = document.getElementById("dlg-thumbs");

const GALLERY_DATA = (typeof GALLERY !== "undefined") ? GALLERY : {};

// ---- Shared dialog image viewer: arrows, arrow keys, thumbs, live status ----
const dlgPrev = document.getElementById("dlg-prev");
const dlgNext = document.getElementById("dlg-next");
const dlgStatus = document.getElementById("dlg-status");
let dlgShots = [];
let dlgIndex = 0;
let dlgProjectTitle = "";

function showImage(index) {
  if (!dlgShots.length) return;
  dlgIndex = (index + dlgShots.length) % dlgShots.length; // loop end to end
  const shot = dlgShots[dlgIndex];
  dlgMain.src = shot.img;
  dlgMain.alt = shot.alt || dlgProjectTitle;
  dlgMain.width = shot.w;
  dlgMain.height = shot.h;
  for (const b of dlgThumbs.children) {
    b.setAttribute("aria-current", String(Number(b.dataset.index) === dlgIndex));
  }
  dlgStatus.textContent = `Image ${dlgIndex + 1} of ${dlgShots.length}`;
}

function setViewerShots(shots, title) {
  dlgShots = shots;
  dlgProjectTitle = title;
  dlgThumbs.replaceChildren(...shots.map((shot, index) => {
    const li = document.createElement("li");
    const b = document.createElement("button");
    b.type = "button";
    b.dataset.index = String(index);
    b.setAttribute("aria-label", `Image ${index + 1} of ${shots.length}`);
    const img = document.createElement("img");
    img.src = shot.img;
    img.alt = "";
    img.width = 92;
    img.height = 70;
    img.loading = "lazy";
    b.appendChild(img);
    b.addEventListener("click", () => showImage(index));
    li.appendChild(b);
    return li;
  }));
  showImage(0);
}

dlgPrev.addEventListener("click", () => showImage(dlgIndex - 1));
dlgNext.addEventListener("click", () => showImage(dlgIndex + 1));
dialog.addEventListener("keydown", (e) => {
  if (!dlgShots.length) return;
  if (e.key === "ArrowLeft") { e.preventDefault(); showImage(dlgIndex - 1); }
  else if (e.key === "ArrowRight") { e.preventDefault(); showImage(dlgIndex + 1); }
});

document.addEventListener("click", (event) => {
  const trigger = event.target.closest("[data-open]");
  if (!trigger) return;
  const data = byId[trigger.dataset.open];
  if (!data) return;

  const shots = [{ img: data.img, w: data.w, h: data.h, alt: data.alt }]
    .concat(GALLERY_DATA[trigger.dataset.open] || []);

  dlgTitle.textContent = data.title;
  dlgMeta.textContent = data.meta;
  dlgDesc.textContent = data.desc;
  dlgGoal.textContent = data.goal;
  dlgSkills.replaceChildren(...data.skills.map((s) => {
    const li = document.createElement("li");
    li.textContent = s;
    return li;
  }));

  const setMain = (shot, index) => {
    dlgMain.src = shot.img;
    dlgMain.alt = shot.alt || data.title;
    dlgMain.width = shot.w;
    dlgMain.height = shot.h;
    for (const b of dlgThumbs.children) {
      b.setAttribute("aria-current", String(Number(b.dataset.index) === index));
    }
  };

  setViewerShots(shots, data.title);
  dialog.showModal();
});

// ---- Reveal on scroll (motion optional) ----
const revealables = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window && matchMedia("(prefers-reduced-motion: no-preference)").matches) {
  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add("in");
        io.unobserve(entry.target);
      }
    }
  }, { rootMargin: "0px 0px -8% 0px" });
  for (const el of revealables) io.observe(el);
} else {
  for (const el of revealables) el.classList.add("in");
}
