// 1. Sample Spot Data (replace with live API fetch when your backend is ready)
const SAMPLE_SPOTS = [
  { id: 1, venue: "Hard Rock Stadium", category: "sports", walk: "4 min walk", price: 35, tags: ["Tailgate OK", "Easy Exit"], host: "Mike R. ★ 4.9" },
  { id: 2, venue: "Kaseya Center", category: "concert", walk: "3 min walk", price: 28, tags: ["Covered Garage", "QR Pass"], host: "Elena S. ★ 5.0" },
  { id: 3, venue: "Ben Hill Griffin Stadium", category: "college", walk: "6 min walk", price: 40, tags: ["Driveway", "Paved"], host: "Chris T. ★ 4.8" },
  { id: 4, venue: "LoanDepot Park", category: "sports", walk: "5 min walk", price: 25, tags: ["Instant Book", "Well-Lit"], host: "Devon L. ★ 4.9" },
  { id: 5, venue: "Hard Rock Live", category: "concert", walk: "2 min walk", price: 30, tags: ["VIP Lot", "QR Pass"], host: "Sofia M. ★ 5.0" }
];

// 2. Render & Filter Interactive Demo Spots
function renderSpots(category = "all", query = "") {
  const grid = document.getElementById("spot-grid");
  if (!grid) return;

  const q = query.trim().toLowerCase();
  const filtered = SAMPLE_SPOTS.filter(s => {
    const matchCat = category === "all" || s.category === category;
    const matchQuery = !q || s.venue.toLowerCase().includes(q) || s.tags.some(t => t.toLowerCase().includes(q));
    return matchCat && matchQuery;
  });

  grid.innerHTML = filtered.map(s => `
    <article class="spot-card" data-id="${s.id}">
      <div class="spot-card-top">
        <h3>${s.venue}</h3>
        <span class="spot-price">$${s.price}</span>
      </div>
      <p class="spot-meta">${s.walk} &middot; ${s.host}</p>
      <div class="spot-tags">${s.tags.map(t => `<span>${t}</span>`).join("")}</div>
      <button type="button" class="btn-outline preview-pass-btn" data-venue="${s.venue}" data-price="${s.price}">
        Preview Pass
      </button>
    </article>
  `).join("") || `<p class="empty-state">No demo spots match "${query}". Try searching "Stadium" or "Concert".</p>`;
}

// 3. Host Earnings Calculator
function initCalculator() {
  const priceInput = document.getElementById("calc-price");
  const eventsInput = document.getElementById("calc-events");
  if (!priceInput || !eventsInput) return;

  const update = () => {
    const price = Number(priceInput.value);
    const events = Number(eventsInput.value);
    const monthly = price * events;
    const yearly = monthly * 12;

    document.getElementById("calc-price-val").textContent = `$${price}`;
    document.getElementById("calc-events-val").textContent = events;
    document.getElementById("calc-monthly").textContent = `$${monthly.toLocaleString()}`;
    document.getElementById("calc-yearly").textContent = `$${yearly.toLocaleString()}`;
  };

  priceInput.addEventListener("input", update);
  eventsInput.addEventListener("input", update);
  update();
}

// 4. Scroll Reveal Animations (respecting reduced-motion)
function initScrollReveal() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll(".reveal").forEach(el => observer.observe(el));
}

// Initialize on load
document.addEventListener("DOMContentLoaded", () => {
  renderSpots();
  initCalculator();
  initScrollReveal();

  document.querySelectorAll("[data-filter]").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-filter]").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      const searchVal = document.getElementById("spot-search")?.value || "";
      renderSpots(btn.dataset.filter, searchVal);
    });
  });

  document.getElementById("spot-search")?.addEventListener("input", (e) => {
    const activeCat = document.querySelector("[data-filter].active")?.dataset.filter || "all";
    renderSpots(activeCat, e.target.value);
  });
});
