// Sample spot data for the interactive demo (synced with launch markets in Project-Management/FEATURES.md)
const SAMPLE_SPOTS = [
  { id: 1, venue: "Hard Rock Stadium", category: "sports", walk: "4 min walk", price: 35, tags: ["Tailgate OK", "Easy Exit"], host: "Mike R. ★ 4.9" },
  { id: 2, venue: "Kaseya Center", category: "concert", walk: "3 min walk", price: 28, tags: ["Covered Garage", "QR Pass"], host: "Elena S. ★ 5.0" },
  { id: 3, venue: "Ben Hill Griffin Stadium (UF)", category: "college", walk: "6 min walk", price: 40, tags: ["Driveway", "Paved"], host: "Chris T. ★ 4.8" },
  { id: 4, venue: "Coconut Grove", category: "concert", walk: "4 min walk", price: 25, tags: ["Well-Lit", "Easy Exit"], host: "Devon L. ★ 4.9" },
  { id: 5, venue: "Hard Rock Stadium", category: "sports", walk: "7 min walk", price: 0, tags: ["Free Promo", "Grass Lot"], host: "Community Host ★ 4.9" },
  { id: 6, venue: "Ben Hill Griffin Stadium (UF)", category: "college", walk: "5 min walk", price: 22, tags: ["Tailgate OK", "QR Pass"], host: "Jordan P. ★ 4.7" }
];

const MODE_FEATURES = {
  driver: [
    { step: "01", title: "Search by Venue or Event", desc: "Browse verified spots ranked by walking time, upfront total price (incl. 6% fee), and exit ease." },
    { step: "02", title: "Request & Hold Securely", desc: "Submit a booking request—your payment is only captured once the host approves." },
    { step: "03", title: "Message Your Host", desc: "Coordinate arrival details or vehicle clearance right inside the app." },
    { step: "04", title: "Park with Offline QR Pass", desc: "Follow exact pin directions and pull up your cached QR pass even in dead-zone stadium traffic." }
  ],
  host: [
    { step: "01", title: "List & Map Your Spaces", desc: "Add photos, annotate exact parking slots, set rules, and list paid or $0 promo spaces." },
    { step: "02", title: "Set Your Own Prices", desc: "Adjust pricing per event with a transparent 6% host fee (0% on free spaces)." },
    { step: "03", title: "Approve & Chat", desc: "Approve or decline booking requests and message drivers in-app before they arrive." },
    { step: "04", title: "Get Paid Automatically", desc: "Receive secure cashless payouts via Stripe Connect after the event window completes." }
  ]
};

function renderSpots(category = "all", query = "") {
  const grid = document.getElementById("spot-grid");
  if (!grid) return;

  const q = query.trim().toLowerCase();
  const filtered = SAMPLE_SPOTS.filter((s) => {
    const matchCat = category === "all" || s.category === category || (category === "free" && s.price === 0);
    const matchQuery = !q || s.venue.toLowerCase().includes(q) || s.tags.some((t) => t.toLowerCase().includes(q));
    return matchCat && matchQuery;
  });

  if (!filtered.length) {
    grid.innerHTML = `<p class="empty-state">No demo spots match "${query}". Try "Hard Rock", "Coconut Grove", or "Free".</p>`;
    return;
  }

  grid.innerHTML = filtered.map((s) => {
    const isFree = s.price === 0;
    const priceLabel = isFree ? "FREE" : `$${s.price}`;
    return `
    <article class="spot-card">
      <div>
        <div class="spot-card-top">
          <h3>${s.venue}</h3>
          <span class="spot-price${isFree ? " is-free" : ""}">${priceLabel}</span>
        </div>
        <p class="spot-meta">${s.walk} &middot; ${s.host}</p>
        <div class="spot-tags">${s.tags.map((t) => `<span>${t}</span>`).join("")}</div>
      </div>
      <button type="button" class="btn-outline preview-pass-btn" data-venue="${s.venue}" data-price="${s.price}">
        Preview Pass
      </button>
    </article>
  `;
  }).join("");
}

function renderMode(mode = "driver") {
  const container = document.getElementById("mode-content");
  if (!container) return;
  const items = MODE_FEATURES[mode] || MODE_FEATURES.driver;
  container.innerHTML = items.map((item) => `
    <article class="feature-card">
      <span class="feature-step">STEP ${item.step}</span>
      <h3>${item.title}</h3>
      <p>${item.desc}</p>
    </article>
  `).join("");
}

function initCalculator() {
  const priceInput = document.getElementById("calc-price");
  const spacesInput = document.getElementById("calc-spaces");
  const eventsInput = document.getElementById("calc-events");
  if (!priceInput || !eventsInput) return;

  const update = () => {
    const price = Number(priceInput.value);
    const spaces = spacesInput ? Number(spacesInput.value) : 1;
    const events = Number(eventsInput.value);
    const monthly = price * spaces * events;
    const yearly = monthly * 12;

    document.getElementById("calc-price-val").textContent = `$${price}`;
    if (spacesInput) {
      document.getElementById("calc-spaces-val").textContent = spaces;
    }
    document.getElementById("calc-events-val").textContent = events;
    document.getElementById("calc-monthly").textContent = `$${monthly.toLocaleString()}`;
    document.getElementById("calc-yearly").textContent = `$${yearly.toLocaleString()}`;
  };

  priceInput.addEventListener("input", update);
  spacesInput?.addEventListener("input", update);
  eventsInput.addEventListener("input", update);
  update();
}

function initFaq() {
  document.querySelectorAll(".faq-q").forEach((btn) => {
    btn.addEventListener("click", () => {
      const expanded = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!expanded));
      const answer = btn.nextElementSibling;
      answer.style.maxHeight = expanded ? "0px" : `${answer.scrollHeight}px`;
    });
  });
}

function initModal() {
  const backdrop = document.getElementById("pass-modal");
  const closeBtn = document.getElementById("modal-close");
  const waitlistBtn = document.getElementById("modal-waitlist-btn");
  if (!backdrop) return;

  const close = () => { backdrop.hidden = true; };

  document.addEventListener("click", (e) => {
    const trigger = e.target.closest(".preview-pass-btn");
    if (trigger) {
      document.getElementById("modal-title").textContent = trigger.dataset.venue;
      const price = Number(trigger.dataset.price);
      document.getElementById("modal-price").textContent = price === 0 ? "FREE ($0)" : `$${price}`;
      backdrop.hidden = false;
    }
  });

  closeBtn?.addEventListener("click", close);
  waitlistBtn?.addEventListener("click", close);
  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop) close();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !backdrop.hidden) close();
  });
}

function initWaitlist() {
  const form = document.getElementById("waitlist-form");
  const status = document.getElementById("waitlist-status");
  if (!form || !status) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const action = form.getAttribute("action") || "";

    if (action.includes("your-form-id")) {
      status.textContent = "Demo mode: replace 'your-form-id' in index.html with your Formspree endpoint to receive live signups.";
      return;
    }

    status.textContent = "Submitting...";
    try {
      const res = await fetch(action, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" }
      });
      if (res.ok) {
        status.textContent = "You're on the waitlist! We'll notify you at launch.";
        form.reset();
      } else {
        status.textContent = "Something went wrong. Please email dppistorino@gmail.com directly.";
      }
    } catch {
      status.textContent = "Network error. Please try again later.";
    }
  });
}

function initScrollReveal() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
}

function getInitialAudience() {
  if (window.location.hash === "#calculator") return "host";
  const attr = document.documentElement.getAttribute("data-audience");
  if (attr === "host" || attr === "driver") return attr;
  try {
    return localStorage.getItem("fp_audience") === "host" ? "host" : "driver";
  } catch {
    return "driver";
  }
}

function setAudience(mode) {
  const normalized = mode === "host" ? "host" : "driver";
  document.documentElement.setAttribute("data-audience", normalized);
  try {
    localStorage.setItem("fp_audience", normalized);
  } catch {
    // Ignore storage errors (e.g. private browsing restrictions)
  }

  document.querySelectorAll("[data-mode]").forEach((btn) => {
    const isActive = btn.dataset.mode === normalized;
    btn.classList.toggle("active", isActive);
    btn.setAttribute("aria-pressed", String(isActive));
  });

  renderMode(normalized);

  // Keep waitlist role select synced when the user switches views
  const roleSelect = document.querySelector('#waitlist-form select[name="role"]');
  if (roleSelect && roleSelect.value !== "both") {
    roleSelect.value = normalized;
  }

  // Collapse FAQ answers whose items are now hidden so layout stays tidy
  document.querySelectorAll(".faq-item").forEach((item) => {
    const aud = item.getAttribute("data-audience");
    if (aud && aud !== normalized) {
      const btn = item.querySelector(".faq-q");
      const answer = item.querySelector(".faq-a");
      if (btn && answer) {
        btn.setAttribute("aria-expanded", "false");
        answer.style.maxHeight = "0px";
      }
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  renderSpots();
  setAudience(getInitialAudience());
  initCalculator();
  initFaq();
  initModal();
  initWaitlist();
  initScrollReveal();

  document.querySelectorAll("[data-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-filter]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const query = document.getElementById("spot-search")?.value || "";
      renderSpots(btn.dataset.filter, query);
    });
  });

  document.getElementById("spot-search")?.addEventListener("input", (e) => {
    const activeCat = document.querySelector("[data-filter].active")?.dataset.filter || "all";
    renderSpots(activeCat, e.target.value);
  });

  document.querySelectorAll("[data-mode]").forEach((btn) => {
    btn.addEventListener("click", () => setAudience(btn.dataset.mode));
  });
});
