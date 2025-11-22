// Simple state in localStorage keys:
const STORAGE_KEYS = {
  USER: "brickspace_user",
  LISTINGS: "brickspace_listings",
};

let state = {
  user: null,
  listings: [],
  filters: {
    query: "",
    city: "",
    type: "",
    minPrice: "",
    maxPrice: "",
  },
};

// ---------- UTILITIES ----------

function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function saveToStorage(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function formatPrice(num) {
  const n = Number(num);
  if (Number.isNaN(n)) return "₹ —";
  return "₹ " + n.toLocaleString("en-IN");
}

// ---------- STATE INIT ----------

function initState() {
  state.user = loadFromStorage(STORAGE_KEYS.USER, null);
  state.listings = loadFromStorage(STORAGE_KEYS.LISTINGS, getSeedListings());
  saveToStorage(STORAGE_KEYS.LISTINGS, state.listings);
}

function getSeedListings() {
  const now = Date.now();
  return [
    {
      id: now - 1,
      title: "2 BHK Apartment in Whitefield",
      city: "Bengaluru",
      price: 3200000,
      bedrooms: 2,
      area: 980,
      type: "sale",
      description: "Semi-furnished flat in gated community, near ITPL.",
      sellerName: "Rahul Sharma",
      sellerEmail: "rahul@example.com",
    },
    {
      id: now - 2,
      title: "1 BHK for Rent in HSR Layout",
      city: "Bengaluru",
      price: 18000,
      bedrooms: 1,
      area: 600,
      type: "rent",
      description: "Ideal for working professionals, close to bus stop.",
      sellerName: "Anita Rao",
      sellerEmail: "anita@example.com",
    },
    {
      id: now - 3,
      title: "3 BHK Villa in Gachibowli",
      city: "Hyderabad",
      price: 7500000,
      bedrooms: 3,
      area: 1800,
      type: "sale",
      description: "Independent villa with garden and car parking.",
      sellerName: "Vikram Singh",
      sellerEmail: "vikram@example.com",
    },
  ];
}

// ---------- DOM HELPERS ----------

const views = {
  home: document.getElementById("homeView"),
  listings: document.getElementById("listingsView"),
  dashboard: document.getElementById("dashboardView"),
};

const navButtons = document.querySelectorAll(".nav-btn");
const welcomeText = document.getElementById("welcomeText");
const loginBtn = document.getElementById("loginBtn");
const logoutBtn = document.getElementById("logoutBtn");

const loginModal = document.getElementById("loginModal");
const contactModal = document.getElementById("contactModal");
const contactDetails = document.getElementById("contactDetails");

// Listings
const listingsContainer = document.getElementById("listingsContainer");
const noListingsText = document.getElementById("noListingsText");

// Dashboard
const dashboardContent = document.getElementById("dashboardContent");

// Search & filters
const quickSearchForm = document.getElementById("quickSearchForm");
const quickSearchQuery = document.getElementById("quickSearchQuery");
const quickSearchType = document.getElementById("quickSearchType");

const filterForm = document.getElementById("filterForm");
const filterQuery = document.getElementById("filterQuery");
const filterCity = document.getElementById("filterCity");
const filterType = document.getElementById("filterType");
const filterMinPrice = document.getElementById("filterMinPrice");
const filterMaxPrice = document.getElementById("filterMaxPrice");
const resetFiltersBtn = document.getElementById("resetFiltersBtn");

// ---------- VIEW RENDERING ----------

function showView(name) {
  Object.entries(views).forEach(([key, el]) => {
    el.classList.toggle("hidden", key !== name);
  });
}

function renderAuth() {
  if (state.user) {
    welcomeText.textContent = `Hi, ${state.user.name} (${state.user.role})`;
    loginBtn.classList.add("hidden");
    logoutBtn.classList.remove("hidden");
  } else {
    welcomeText.textContent = "";
    loginBtn.classList.remove("hidden");
    logoutBtn.classList.add("hidden");
  }
}

function renderListings() {
  const filtered = getFilteredListings();

  listingsContainer.innerHTML = "";
  if (!filtered.length) {
    noListingsText.classList.remove("hidden");
    return;
  }
  noListingsText.classList.add("hidden");

  filtered.forEach((listing) => {
    const card = document.createElement("article");
    card.className = "card";

    const header = document.createElement("div");
    header.className = "card-header";

    const title = document.createElement("div");
    title.className = "card-title";
    title.textContent = listing.title;

    const priceEl = document.createElement("div");
    priceEl.className = "card-price";
    priceEl.textContent =
      listing.type === "rent"
        ? `${formatPrice(listing.price)} / month`
        : formatPrice(listing.price);

    header.appendChild(title);
    header.appendChild(priceEl);

    const meta = document.createElement("div");
    meta.className = "card-meta";
    meta.textContent = `${listing.city} • ${listing.bedrooms} BHK • ${listing.area} sq.ft`;

    const badge = document.createElement("span");
    badge.className = "badge";
    badge.textContent = listing.type === "rent" ? "For Rent" : "For Sale";

    const desc = document.createElement("p");
    desc.className = "card-meta";
    desc.textContent = listing.description;

    const actions = document.createElement("div");
    actions.className = "card-actions";

    const sellerInfo = document.createElement("span");
    sellerInfo.className = "card-meta";
    sellerInfo.textContent = `By ${listing.sellerName}`;

    const contactBtn = document.createElement("button");
    contactBtn.className = "secondary-btn";
    contactBtn.textContent = "Contact Seller";
    contactBtn.addEventListener("click", () => openContactModal(listing));

    actions.appendChild(sellerInfo);
    actions.appendChild(contactBtn);

    card.appendChild(header);
    card.appendChild(badge);
    card.appendChild(meta);
    card.appendChild(desc);
    card.appendChild(actions);

    listingsContainer.appendChild(card);
  });
}

function getFilteredListings() {
  return state.listings.filter((l) => {
    const q = state.filters.query.toLowerCase().trim();
    const city = state.filters.city.toLowerCase().trim();
    const type = state.filters.type;
    const minPrice = Number(state.filters.minPrice) || 0;
    const maxPrice = Number(state.filters.maxPrice) || Infinity;

    const matchesQuery =
      !q ||
      l.title.toLowerCase().includes(q) ||
      l.city.toLowerCase().includes(q) ||
      l.description.toLowerCase().includes(q);

    const matchesCity = !city || l.city.toLowerCase().includes(city);
    const matchesType = !type || l.type === type;
    const matchesPrice = l.price >= minPrice && l.price <= maxPrice;

    return matchesQuery && matchesCity && matchesType && matchesPrice;
  });
}

function renderDashboard() {
  if (!state.user) {
    dashboardContent.innerHTML =
      '<p class="muted-text">Please login as a Buyer or Seller to use the dashboard.</p>';
    return;
  }

  if (state.user.role === "seller") {
    renderSellerDashboard();
  } else {
    renderBuyerDashboard();
  }
}

function renderSellerDashboard() {
  const myListings = state.listings.filter(
    (l) => l.sellerEmail === state.user.email
  );

  dashboardContent.innerHTML = `
    <div class="dashboard-grid">
      <section class="dashboard-section">
        <h3>Add New Listing</h3>
        <form id="addListingForm">
          <label>Title
            <input type="text" id="newTitle" required />
          </label>

          <div class="form-row">
            <div>
              <label>City
                <input type="text" id="newCity" required />
              </label>
            </div>
            <div>
              <label>Price
                <input type="number" id="newPrice" required />
              </label>
            </div>
          </div>

          <div class="form-row">
            <div>
              <label>Bedrooms (BHK)
                <input type="number" id="newBedrooms" min="1" required />
              </label>
            </div>
            <div>
              <label>Area (sq.ft)
                <input type="number" id="newArea" min="100" required />
              </label>
            </div>
          </div>

          <label>Type
            <select id="newType" required>
              <option value="rent">For Rent</option>
              <option value="sale">For Sale</option>
            </select>
          </label>

          <label>Description
            <textarea id="newDescription" required></textarea>
          </label>

          <div class="form-actions">
            <button type="submit" class="primary-btn">Publish Listing</button>
          </div>
        </form>
      </section>

      <section class="dashboard-section">
        <h3>My Listings (${myListings.length})</h3>
        ${
          myListings.length === 0
            ? '<p class="muted-text">You have not added any listings yet.</p>'
            : `
          <div class="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>City</th>
                  <th>Type</th>
                  <th>Price</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                ${myListings
                  .map(
                    (l) => `
                  <tr data-id="${l.id}">
                    <td>${l.title}</td>
                    <td>${l.city}</td>
                    <td>${l.type}</td>
                    <td>${formatPrice(l.price)}</td>
                    <td><button class="link-btn delete-listing-btn">Delete</button></td>
                  </tr>
                `
                  )
                  .join("")}
              </tbody>
            </table>
          </div>`
        }
      </section>
    </div>
  `;

  const addListingForm = document.getElementById("addListingForm");
  addListingForm.addEventListener("submit", handleAddListing);

  document.querySelectorAll(".delete-listing-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const row = e.target.closest("tr");
      const id = Number(row.getAttribute("data-id"));
      deleteListing(id);
    });
  });
}

function renderBuyerDashboard() {
  dashboardContent.innerHTML = `
    <section class="dashboard-section">
      <h3>Welcome, ${state.user.name}</h3>
      <p class="muted-text">
        As a Buyer/Tenant, you can browse listings, apply filters, and contact sellers directly.
      </p>
      <p class="muted-text">
        Tip: Use the "Browse" tab to search, then click "Contact Seller" on any property you like.
      </p>
    </section>
  `;
}

// ---------- AUTH & USER ----------

function openLoginModal() {
  loginModal.classList.remove("hidden");
}

function closeLoginModal() {
  loginModal.classList.add("hidden");
}

function openContactModal(listing) {
  contactDetails.innerHTML = `
    <p><strong>Listing:</strong> ${listing.title}</p>
    <p><strong>Seller:</strong> ${listing.sellerName}</p>
    <p><strong>Email:</strong> <a href="mailto:${listing.sellerEmail}?subject=Regarding your property '${encodeURIComponent(
    listing.title
  )}'">${listing.sellerEmail}</a></p>
  `;

  if (!state.user || state.user.role !== "buyer") {
    contactDetails.innerHTML += `
      <p class="muted-text">
        Tip: Login as a Buyer to manage your enquiries and get a better experience.
      </p>
    `;
  }

  contactModal.classList.remove("hidden");
}

function closeContactModal() {
  contactModal.classList.add("hidden");
}

function handleLogin(e) {
  e.preventDefault();
  const name = document.getElementById("loginName").value.trim();
  const email = document.getElementById("loginEmail").value.trim();
  const role = document.querySelector('input[name="role"]:checked').value;

  if (!name || !email) return;

  state.user = { name, email, role };
  saveToStorage(STORAGE_KEYS.USER, state.user);
  renderAuth();
  renderDashboard();
  closeLoginModal();
  showView("dashboard");
}

function handleLogout() {
  state.user = null;
  saveToStorage(STORAGE_KEYS.USER, null);
  renderAuth();
  renderDashboard();
  showView("home");
}

// ---------- LISTING ACTIONS ----------

function handleAddListing(e) {
  e.preventDefault();
  const title = document.getElementById("newTitle").value.trim();
  const city = document.getElementById("newCity").value.trim();
  const price = Number(document.getElementById("newPrice").value);
  const bedrooms = Number(document.getElementById("newBedrooms").value);
  const area = Number(document.getElementById("newArea").value);
  const type = document.getElementById("newType").value;
  const description = document.getElementById("newDescription").value.trim();

  if (!title || !city || !price || !bedrooms || !area || !description) return;
  if (!state.user) return;

  const newListing = {
    id: Date.now(),
    title,
    city,
    price,
    bedrooms,
    area,
    type,
    description,
    sellerName: state.user.name,
    sellerEmail: state.user.email,
  };

  state.listings.unshift(newListing);
  saveToStorage(STORAGE_KEYS.LISTINGS, state.listings);

  renderListings();
  renderDashboard();
  filterForm.reset();
  Object.assign(state.filters, {
    query: "",
    city: "",
    type: "",
    minPrice: "",
    maxPrice: "",
  });
}

function deleteListing(id) {
  state.listings = state.listings.filter((l) => l.id !== id);
  saveToStorage(STORAGE_KEYS.LISTINGS, state.listings);
  renderListings();
  renderDashboard();
}

// ---------- FILTERS & SEARCH ----------

function handleQuickSearch(e) {
  e.preventDefault();
  state.filters.query = quickSearchQuery.value;
  state.filters.type = quickSearchType.value;
  state.filters.city = "";
  state.filters.minPrice = "";
  state.filters.maxPrice = "";

  filterQuery.value = state.filters.query;
  filterType.value = state.filters.type;
  filterCity.value = "";
  filterMinPrice.value = "";
  filterMaxPrice.value = "";

  renderListings();
  showView("listings");
}

function handleFilterSubmit(e) {
  e.preventDefault();
  state.filters.query = filterQuery.value;
  state.filters.city = filterCity.value;
  state.filters.type = filterType.value;
  state.filters.minPrice = filterMinPrice.value;
  state.filters.maxPrice = filterMaxPrice.value;
  renderListings();
}

function handleResetFilters() {
  filterForm.reset();
  Object.assign(state.filters, {
    query: "",
    city: "",
    type: "",
    minPrice: "",
    maxPrice: "",
  });
  renderListings();
}

// ---------- EVENT BINDING ----------

function bindEvents() {
  navButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.getAttribute("data-nav");
      if (target === "dashboard") {
        renderDashboard();
      }
      if (target === "listings") {
        renderListings();
      }
      showView(target);
    });
  });

  loginBtn.addEventListener("click", openLoginModal);
  logoutBtn.addEventListener("click", handleLogout);

  document.querySelectorAll("[data-close-modal]").forEach((el) => {
    el.addEventListener("click", () => {
      closeLoginModal();
      closeContactModal();
    });
  });

  const loginForm = document.getElementById("loginForm");
  loginForm.addEventListener("submit", handleLogin);

  quickSearchForm.addEventListener("submit", handleQuickSearch);
  filterForm.addEventListener("submit", handleFilterSubmit);
  resetFiltersBtn.addEventListener("click", handleResetFilters);
}

// ---------- INIT ----------

document.addEventListener("DOMContentLoaded", () => {
  initState();
  bindEvents();
  renderAuth();
  renderListings();
  renderDashboard();
  showView("home");

  const yearSpan = document.getElementById("yearSpan");
  if (yearSpan) yearSpan.textContent = new Date().getFullYear();
});