const copy = {
  sk: {
    title: "Arax — ručne kreslená fantasy stolná hra",
    description:
      "Arax je stredoveká fantasy stolná hra vo vývoji. Tridsať úrovní, hrdinovia, bossovia a kampaň na dokončenie hry.",
  },
  en: {
    title: "Arax — a hand-drawn fantasy board game",
    description:
      "Arax is a medieval fantasy board game in development. Thirty levels, heroes, bosses, and a campaign to finish the game.",
  },
};

const header = document.querySelector(".site-header");
const nav = document.querySelector(".nav-scroll");
const links = [...nav.querySelectorAll("a")];
const sections = [...document.querySelectorAll("main section[id]")];
const progress = document.querySelector(".progress");
const lightbox = document.querySelector(".lightbox");
const lightboxImg = lightbox.querySelector("img");
const lightboxClose = lightbox.querySelector(".lightbox-close");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let currentId = "";
let lastFocus = null;

function setLang(lang) {
  const next = lang === "en" ? "en" : "sk";
  document.documentElement.lang = next;
  try {
    localStorage.setItem("arax-lang", next);
  } catch (error) {
    /* Storage can be blocked. The language still switches for this visit. */
  }

  document.title = copy[next].title;
  const description = document.querySelector('meta[name="description"]');
  if (description) description.setAttribute("content", copy[next].description);

  document.querySelectorAll("[data-set-lang]").forEach((button) => {
    button.setAttribute("aria-pressed", button.dataset.setLang === next ? "true" : "false");
  });

  document.querySelectorAll("[data-label-sk]").forEach((element) => {
    element.setAttribute(
      "aria-label",
      next === "en" ? element.dataset.labelEn : element.dataset.labelSk
    );
  });

  if (document.querySelector(".crest-picker")) updateCrest();
}

function markCurrent(id) {
  if (id === currentId) return;
  currentId = id;
  const active = links.find((link) => link.getAttribute("href") === `#${id}`);
  links.forEach((link) => {
    if (link === active) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  if (!active) return;
  const left = active.offsetLeft - (nav.clientWidth - active.clientWidth) / 2;
  nav.scrollTo({ left: Math.max(0, left), behavior: reduceMotion ? "auto" : "smooth" });
}

function onScroll() {
  const line = window.scrollY + header.offsetHeight + 28;
  let current = sections[0];
  sections.forEach((section) => {
    if (section.offsetTop <= line) current = section;
  });
  if (current) markCurrent(current.id);

  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const amount = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
  progress.style.width = `${amount}%`;
}

function openLightbox(src, label) {
  lastFocus = document.activeElement;
  lightboxImg.src = src;
  lightboxImg.alt = label;
  lightbox.hidden = false;
  document.body.classList.add("locked");
  lightboxClose.focus();
}

function closeLightbox() {
  if (lightbox.hidden) return;
  lightbox.hidden = true;
  lightboxImg.removeAttribute("src");
  lightboxImg.alt = "";
  document.body.classList.remove("locked");
  if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
}

document.querySelectorAll("[data-set-lang]").forEach((button) => {
  button.addEventListener("click", () => setLang(button.dataset.setLang));
});

document.querySelectorAll(".zoom").forEach((button) => {
  button.addEventListener("click", () => {
    const image = button.querySelector("img");
    const caption = document.getElementById(button.getAttribute("aria-labelledby"));
    openLightbox(image.currentSrc || image.src, caption ? caption.innerText.trim() : "");
  });
});

lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) closeLightbox();
});

lightboxClose.addEventListener("click", closeLightbox);

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeLightbox();
});

let ticking = false;
document.addEventListener(
  "scroll",
  () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      onScroll();
      ticking = false;
    });
  },
  { passive: true }
);

const crestCopy = {
  sk: {
    bronze: "Bronzový erb · 5 €",
    silver: "Strieborný erb · 10 €",
    gold: "Zlatý erb · 20 €",
    anon: "V pravidlách ostane bez mena.",
    named: (name) => `V zozname Finanční podporovatelia Araxu ako ${name}`,
    empty: "Dopíšte krstné meno a prvé písmeno priezviska.",
    sample: (name) => `Vzor zápisu: ${name}`,
  },
  en: {
    bronze: "Bronze crest · €5",
    silver: "Silver crest · €10",
    gold: "Gold crest · €20",
    anon: "It stays in the rulebook without a name.",
    named: (name) => `In the Arax Financial Supporters list as ${name}`,
    empty: "Add a first name and the first letter of the surname.",
    sample: (name) => `Sample entry: ${name}`,
  },
};

const crestSamples = {
  woman: { first: "Jana", last: "B" },
  man: { first: "Peter", last: "K" },
};

const SHIELD = `<svg class="shield-svg" viewBox="0 0 120 148" aria-hidden="true">
  <path class="plate" d="M8 10H112V78C112 108 86 128 60 140C34 128 8 108 8 78Z" stroke="#24170f" stroke-width="4" clip-path="url(#crest-clip)"/>
  <g class="quarters" clip-path="url(#crest-clip)" fill="none" stroke="#24170f" stroke-width="3">
    <path d="M60 12V132M14 72H106"/>
  </g>
  <g stroke="#24170f" stroke-width="3" stroke-linejoin="round">
    <path fill="#ffd84a" d="M44 50L49 36L55 48L60 32L65 48L71 36L76 50Z"/>
    <circle cx="60" cy="64" r="11" fill="#2c46b0"/>
    <path fill="#2c46b0" d="M49 74Q44 96 40 112H80Q76 96 71 74Q65 80 60 80Q55 80 49 74Z"/>
    <ellipse cx="60" cy="114" rx="22" ry="7" fill="#2c46b0"/>
  </g>
</svg>`;

function tidyFirst(value) {
  const clean = value.trim().replace(/\s+/g, " ");
  if (!clean) return "";
  const lower = clean.toLocaleLowerCase("sk");
  const upper = clean.toLocaleUpperCase("sk");
  const base = clean === lower || clean === upper ? lower : clean;
  return base.charAt(0).toLocaleUpperCase("sk") + base.slice(1);
}

function formatCrestName(first, letter) {
  const name = tidyFirst(first);
  const initial = letter.trim().charAt(0);
  const pretty = initial ? initial.toLocaleUpperCase("sk") + "." : "";
  if (name && pretty) return `${name} ${pretty}`;
  return name || pretty;
}

function updateCrest() {
  const picker = document.querySelector(".crest-picker");
  if (!picker) return;
  const lang = document.documentElement.lang === "en" ? "en" : "sk";
  const text = crestCopy[lang];
  const tier = picker.querySelector('input[name="crest-tier"]:checked')?.value || "bronze";
  const style = picker.querySelector('input[name="crest-style"]:checked')?.value || "woman";
  const first = document.getElementById("crest-first");
  const last = document.getElementById("crest-last");
  const preview = document.getElementById("crest-preview-shield");
  const sample = crestSamples[style] || crestSamples.woman;

  preview.dataset.crest = tier;
  picker.classList.toggle("is-anon", style === "anon");
  if (style !== "anon") {
    first.placeholder = sample.first;
    last.placeholder = sample.last;
  }

  const written = formatCrestName(first.value, last.value);
  const kicker = document.getElementById("crest-kicker");
  const name = document.getElementById("crest-name");
  const hint = document.getElementById("crest-hint");
  kicker.textContent = text[tier];

  if (style === "anon") {
    name.textContent = lang === "en" ? "Anonymous" : "Anonym";
    hint.textContent = text.anon;
    return;
  }

  if (written) {
    name.textContent = written;
    hint.textContent = text.named(written);
    return;
  }

  const sampleName = `${sample.first} ${sample.last}.`;
  name.textContent = sampleName;
  hint.textContent = text.sample(sampleName);
}

document.querySelectorAll(".shield").forEach((node) => {
  node.insertAdjacentHTML("beforeend", SHIELD);
});

document.querySelectorAll(".crest-picker input").forEach((input) => {
  input.addEventListener("input", updateCrest);
  input.addEventListener("change", updateCrest);
});

const initial = document.documentElement.lang === "en" ? "en" : "sk";
setLang(initial);
onScroll();
