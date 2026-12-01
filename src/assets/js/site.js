// Shared behaviour for every page. Page-specific blocks run only when their element exists.
document.documentElement.classList.add("js");

const WHATSAPP = "917006955831";
const COLLECTIONS = {
  louver: "Louver panels",
  kurve: "VersaKurve panels",
  luxe: "Luxe marble panels",
  prima: "Prima panels",
  wallpaper: "Wallpapers",
  flooring: "Flooring",
};
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const waLink = (text) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;

// Mobile menu
const menuBtn = $("[data-menu-btn]");
const menu = $("[data-menu]");
menuBtn?.addEventListener("click", () => {
  const open = menuBtn.getAttribute("aria-expanded") === "true";
  menuBtn.setAttribute("aria-expanded", String(!open));
  menu.classList.toggle("hidden", open);
});

// Footer year
document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

// Scroll reveal (CSS handles reduced-motion; IntersectionObserver, no scroll listeners)
const io = new IntersectionObserver(
  (entries) => entries.forEach((e) => e.isIntersecting && (e.target.classList.add("is-in"), io.unobserve(e.target))),
  { rootMargin: "0px 0px -10% 0px" }
);
const observeReveal = (root = document) => root.querySelectorAll("[data-reveal]:not(.is-in)").forEach((el) => io.observe(el));
observeReveal();

// Formspree forms with inline status instead of alert()
document.querySelectorAll("form[data-ajax]").forEach((form) => {
  const status = $("[data-form-status]", form);
  const btn = $("button[type=submit]", form);
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    btn.disabled = true;
    const label = btn.textContent;
    btn.textContent = "Sending...";
    status.className = "text-sm text-muted";
    status.textContent = "";
    try {
      const res = await fetch(form.action, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } });
      if (!res.ok) throw new Error();
      form.reset();
      status.className = "text-sm font-medium text-ink";
      status.textContent = "Thanks, we have your message. We usually reply within one working day.";
    } catch {
      status.className = "text-sm font-medium text-red-700";
      status.textContent = "That did not send. Please try again, or message us on WhatsApp.";
    } finally {
      btn.disabled = false;
      btn.textContent = label;
    }
  });
});

// Prefill enquiry forms from ?product=
const wanted = new URLSearchParams(location.search).get("product");
if (wanted) document.querySelectorAll("[data-prefill-product]").forEach((el) => (el.value = wanted));

// ---------- Product rendering ----------
const P = window.PRODUCTS || [];
const fitClass = (p) => (p.collection === "luxe" || p.collection === "prima" ? "object-contain p-6" : "object-cover");

function card(p) {
  return `<a href="product.html?id=${p.id}" class="group block" data-reveal>
    <div class="img-zoom aspect-[4/5] overflow-hidden rounded-2xl bg-white">
      <img src="assets/img/products/${p.img}" alt="${esc(p.name)}, ${esc(p.range)}" loading="lazy" decoding="async" class="h-full w-full ${fitClass(p)}">
    </div>
    <p class="mt-3 font-medium leading-snug">${esc(p.name)}</p>
    <p class="text-sm text-muted">${esc(p.range)}</p>
  </a>`;
}

// Home: featured strip
const featured = $("[data-featured]");
if (featured) {
  const ids = featured.dataset.featured.split(",");
  featured.innerHTML = ids
    .map((id) => P.find((p) => p.id === id))
    .filter(Boolean)
    .map((p) => `<div class="w-[68vw] shrink-0 snap-start sm:w-[300px]">${card(p)}</div>`)
    .join("");
  observeReveal(featured);
}

// Collections: filter tabs + search
const grid = $("[data-grid]");
if (grid) {
  const chips = document.querySelectorAll("[data-filter]");
  const search = $("[data-search]");
  const count = $("[data-count]");
  const empty = $("[data-empty]");
  let current = COLLECTIONS[location.hash.slice(1)] ? location.hash.slice(1) : "all";
  // "All" interleaves collections so the first screen shows the whole range, not 23 wallpapers in a row
  const groups = Object.keys(COLLECTIONS).map((k) => P.filter((p) => p.collection === k));
  const mixed = [];
  for (let i = 0; i < P.length; i++) groups.forEach((g) => g[i] && mixed.push(g[i]));

  const render = () => {
    const q = search.value.trim().toLowerCase();
    const list = mixed.filter(
      (p) => (current === "all" || p.collection === current) && (!q || `${p.name} ${p.range} ${p.code}`.toLowerCase().includes(q))
    );
    chips.forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.filter === current)));
    grid.innerHTML = list.map(card).join("");
    count.textContent = `${list.length} ${list.length === 1 ? "finish" : "finishes"}`;
    empty.classList.toggle("hidden", list.length > 0);
    observeReveal(grid);
  };
  chips.forEach((c) =>
    c.addEventListener("click", () => {
      current = c.dataset.filter;
      history.replaceState(null, "", current === "all" ? location.pathname : `#${current}`);
      render();
    })
  );
  search.addEventListener("input", render);
  $("[data-clear]")?.addEventListener("click", () => {
    search.value = "";
    current = "all";
    render();
  });
  render();
}

// Product detail page
const detail = $("[data-product]");
if (detail) {
  const p = P.find((x) => x.id === new URLSearchParams(location.search).get("id"));
  if (!p) {
    detail.innerHTML = `<div class="py-24"><h1 class="h-display text-4xl">We could not find that finish.</h1>
      <p class="mt-4 max-w-[55ch] text-muted">It may have been renamed or discontinued. Browse the full range or ask us on WhatsApp.</p>
      <a href="collections.html" class="btn-primary mt-8">Browse collections</a></div>`;
  } else {
    document.title = `${p.name} | ${p.range} | Shagoo Designs`;
    const specs = p.specs
      ? Object.entries(p.specs)
          .map(([k, v]) => `<div class="rounded-2xl bg-white p-4"><dt class="text-xs text-muted">${esc(k)}</dt><dd class="mt-1 font-medium">${esc(v)}</dd></div>`)
          .join("")
      : `<p class="col-span-2 text-muted">Sizes, coverage and pricing on request. Ask us for a sample.</p>`;
    const msg = `Hi Shagoo Designs, I'm interested in ${p.name} (${p.range}${p.code && p.code !== p.range ? ", " + p.code : ""}).`;
    detail.innerHTML = `
      <nav class="py-6 text-sm text-muted" aria-label="Breadcrumb">
        <a href="collections.html" class="hover:text-ink">Collections</a> /
        <a href="collections.html#${p.collection}" class="hover:text-ink">${COLLECTIONS[p.collection]}</a> /
        <span class="text-ink">${esc(p.name)}</span>
      </nav>
      <div class="grid gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
        <div class="aspect-square overflow-hidden rounded-3xl bg-white">
          <img src="assets/img/products/${p.img}" alt="${esc(p.name)}, ${esc(p.range)}" class="h-full w-full ${fitClass(p)}">
        </div>
        <div class="lg:pt-6">
          <p class="text-sm text-gold-ink">${esc(p.range)}</p>
          <h1 class="h-display mt-2 text-4xl md:text-5xl">${esc(p.name)}</h1>
          ${p.code && p.code !== p.range ? `<p class="mt-2 text-sm text-muted">Code ${esc(p.code)}</p>` : ""}
          <p class="mt-6 max-w-[52ch] leading-relaxed text-muted">Available for single rooms at retail and in carton quantities for trade. Prices depend on quantity, so ask for a quote.</p>
          <div class="mt-8 flex flex-wrap gap-3">
            <a href="${waLink(msg)}" target="_blank" rel="noopener" class="btn-primary"><i class="ph ph-whatsapp-logo text-lg"></i>Ask on WhatsApp</a>
            <a href="contact.html?product=${encodeURIComponent(p.name + " (" + p.range + ")")}" class="btn-ghost">Get a quote</a>
          </div>
          <dl class="mt-10 grid grid-cols-2 gap-3">${specs}</dl>
          <p class="mt-6 text-sm text-muted">Buying for a project or for resale? See <a href="wholesale.html" class="underline underline-offset-4 hover:text-ink">wholesale terms</a>.</p>
        </div>
      </div>
      <section class="mt-24">
        <h2 class="h-display text-2xl md:text-3xl">More from ${esc(p.range)}</h2>
        <div class="mt-8 grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-4">${P.filter((x) => x.range === p.range && x.id !== p.id).slice(0, 4).map(card).join("")}</div>
      </section>`;
    observeReveal(detail);
  }
}
