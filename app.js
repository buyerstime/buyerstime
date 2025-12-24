const state = {
  data: null,
  currency: "USD",
  searchTerm: ""
};

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  }[c]));
}

function money(value) {
  try {
    return new Intl.NumberFormat(undefined, { style: "currency", currency: state.currency }).format(value);
  } catch {
    return "$" + Number(value).toFixed(2);
  }
}

function productImage(p) {
  const src = p.image || p.img || p.thumbnail || "";
  if (!src) return "";
  const alt = p.originalName || p.displayName || p.dummyName || "";
  return `<img src="${escapeHtml(src)}" alt="${escapeHtml(alt)}" loading="lazy">`;
} 

const CATEGORY_IMAGES = {
  "Outdoor & Toys": "img/categories/Outdoor_Toys.jpg",
  "Electronics": "img/categories/Electronics.jpg",
  "Arts & Crafts": "img/categories/Arts_Crafts.jpg",
  "Automotive": "img/categories/Automotive.jpg",
  "Costumes & Masks": "img/categories/Costumes_Masks.jpg",
  "Music & Audio": "img/categories/Music&Audio.jpg",
  "Computing Accessories": "img/categories/ComputingAccessories.jpg",
  "Personal Care": "img/categories/PersonalCare.jpg",
  "Garden Tools": "img/categories/GardenTools.jpg",
  "Home Improvement": "img/categories/HomeImprovement.jpg",
  "Home Organization": "img/categories/HomeOrganization.jpg",
  "Pet Supplies": "img/categories/PetSupplies.jpg",
  "Medical Supplies": "img/categories/MedicalSupplies.jpg",
  "Baby": "img/categories/Baby.jpg"
};

function getCategoryImage(name) {
  return CATEGORY_IMAGES[name] || "";
}

function getCategories(products) {
  const map = new Map();
  for (const p of products) map.set(p.category, (map.get(p.category) || 0) + 1);
  return Array.from(map.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a,b) => a.name.localeCompare(b.name));
}

function featuredProducts(products, n = 4) {
  return [...products].slice(0, n);
}

function renderHome(products) {
  const featured = featuredProducts(products, 4);
  return `
    <section class="hero">
      <p class="kicker">Welcome</p>
      <h1>Browse our latest products</h1>
      <p class="sub">Pick a category in the Catalog, then explore all items.</p>
    </section>

    <section class="section">
      <div class="sectionHead">
        <h2>Featured products</h2>
        <a class="btn" href="#/catalog">Shop all</a>
      </div>

      <div class="grid">
        ${featured.map(p => `
          <div class="card">
            <div class="thumb">${productImage(p)}</div>
            <h3>${escapeHtml(p.originalName || p.displayName || p.dummyName)}</h3>
            <div class="meta">
              <span class="pill">${escapeHtml(p.category)}</span>
              <span class="price">${money(p.price)}</span>
            </div>
            <div class="row">              
              <a class="smallLink" href="${escapeHtml(p.productUrl || p.link || '')}" target="_blank" rel="noreferrer">View Product Link</a>
            </div>
          </div>
        `).join("")}
      </div>
    </section>
  `;
}

function renderCatalog(products) {
  const cats = getCategories(products);
  return `
    <section class="hero">
      <p class="kicker">Catalog</p>
      <h1>Shop by category</h1>
      <p class="sub">Select a category to see all items available in it.</p>
    </section>

    <section class="section">
      <div class="sectionHead">
        <h2>Categories</h2>
      </div>

      <div class="grid">
        ${cats.map(c => `
          <a class="card" href="#/category/${encodeURIComponent(c.name)}" style="text-decoration:none;">
            <div class="thumb">${getCategoryImage(c.name) ? `<img src="${escapeHtml(getCategoryImage(c.name))}" alt="${escapeHtml(c.name)}" loading="lazy" onerror="this.style.display='none'">` : ''}</div>
            <h3>${escapeHtml(c.name)}</h3>
            <div class="meta">
              <span class="pill">${c.count} item(s)</span>
              <span style="color:var(--muted);">Tap to view</span>
            </div>
          </a>
        `).join("")}
      </div>
    </section>
  `;
}

function renderCategory(products, categoryName) {
  const catImg = getCategoryImage(categoryName);
  const term = state.searchTerm.trim().toLowerCase();
  let list = products.filter(p => p.category === categoryName);
  if (term) list = list.filter(p => ((p.originalName || p.dummyName || p.displayName || "")).toLowerCase().includes(term));

  if (list.length === 0) {
    return `
      <section class="hero">
        <p class="kicker">Category</p>
        <h1>${escapeHtml(categoryName)}</h1>
        <p class="sub">No items found. Try clearing search or pick another category.</p>
        <div style="margin-top:14px;">
          <a class="btn secondary" href="#/catalog">Back to Catalog</a>
        </div>
      </section>
    `;
  }

  return `
    <section class="hero">
      <p class="kicker">Category</p>
      <h1>${escapeHtml(categoryName)}</h1>
      <p class="sub">Showing ${list.length} item(s) in this category.</p>
      ${catImg ? `<div class="categoryBanner"><img src="${escapeHtml(catImg)}" alt="${escapeHtml(categoryName)}" loading="lazy" onerror="this.style.display='none'"></div>` : ''}
      <div style="margin-top:14px; display:flex; gap:10px; flex-wrap:wrap;">
        <a class="btn secondary" href="#/catalog">Back to Catalog</a>
        <a class="btn secondary" href="#/">Home</a>
      </div>
    </section>

    <section class="section">
      <div class="sectionHead">
        <h2>Products</h2>
      </div>

      <div class="grid">
        ${list.map(p => `
          <div class="card">
            <div class="thumb">${productImage(p)}</div>
            <h3>${escapeHtml(p.originalName || p.displayName || p.dummyName)}</h3>
            <div class="meta">
              <span class="pill">${escapeHtml(p.category)}</span>
              <span class="price">${money(p.price)}</span>
            </div>
            <div class="row">
              
              <a class="smallLink" href="${escapeHtml(p.productUrl || p.link || '')}" target="_blank" rel="noreferrer">View product link</a>
            </div>
          </div>
        `).join("")}
      </div>
    </section>
  `;
}

function renderSimplePage(title, text) {
  return `
    <section class="hero">
      <p class="kicker">${escapeHtml(title)}</p>
      <h1>${escapeHtml(title)}</h1>
      <p class="sub">${escapeHtml(text)}</p>
      <div style="margin-top:14px;">
        <a class="btn secondary" href="#/">Home</a>
      </div>
    </section>
  `;
}

function route() {
  const app = document.getElementById("app");
  const hash = location.hash || "#/";

  if (!state.data) {
    app.innerHTML = `<div class="card"><h3>Loading data...</h3><div class="meta">Make sure data.json is in the same folder.</div></div>`;
    return;
  }

  const products = state.data.products || [];
  state.currency = state.data.currency || "USD";
  document.getElementById("storeName").textContent = state.data.storeName || "BUYER'S TIME";

  if (hash === "#/" || hash === "#") {
    app.innerHTML = renderHome(products);
    return;
  }

  if (hash === "#/catalog") {
    app.innerHTML = renderCatalog(products);
    return;
  }

  const catMatch = hash.match(/^#\/category\/(.+)$/);
  if (catMatch) {
    const categoryName = decodeURIComponent(catMatch[1]);
    app.innerHTML = renderCategory(products, categoryName);
    return;
  }

  if (hash === "#/contact") {
    app.innerHTML = renderSimplePage("Contact", "This is a demo Contact page. Add your email/phone here.");
    return;
  }

  if (hash === "#/login") {
    app.innerHTML = renderSimplePage("Log in", "This is a demo login page (no authentication).");
    return;
  }

  if (hash === "#/cart") {
    app.innerHTML = renderSimplePage("Cart", "This is a demo cart page (cart functionality not added yet).");
    return;
  }

  app.innerHTML = renderSimplePage("Page not found", "Go back to Home or Catalog.");
}

async function init() {
  document.getElementById("search").addEventListener("input", (e) => {
    state.searchTerm = e.target.value || "";
    route();
  });

  document.getElementById("subscribeForm").addEventListener("submit", (e) => {
    e.preventDefault();
    alert("Subscribed (demo)");
    e.target.reset();
  });

  try {
    const res = await fetch("./data.json", { cache: "no-store" });
    if (!res.ok) throw new Error("Failed to load data.json");
    state.data = await res.json();
  } catch (err) {
    document.getElementById("app").innerHTML = `
      <div class="card">
        <h3>Could not load data.json</h3>
        <div class="meta">${escapeHtml(err.message)}</div>
        <div class="meta" style="margin-top:8px;">
          If you opened index.html directly, fetch may be blocked. Use a local server (VS Code Live Server / python -m http.server).
        </div>
      </div>
    `;
    return;
  }

  window.addEventListener("hashchange", route);
  route();
}

init();
