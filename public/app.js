const countrySelect = document.getElementById("countrySelect");
const categorySelect = document.getElementById("categorySelect");
const fetchBtn = document.getElementById("fetchBtn");

const countryCards = document.getElementById("countryCards");
const newsGrid = document.getElementById("newsGrid");
const statusEl = document.getElementById("status");

// NewsAPI supports many ISO-2 countries; here’s a practical list (feel free to extend).
// (The NewsAPI site lists supported countries under “News sources”.) :contentReference[oaicite:3]{index=3}
const COUNTRIES = [
  { code: "us", name: "United States", flag: "🇺🇸" },
  { code: "gb", name: "United Kingdom", flag: "🇬🇧" },
  { code: "ca", name: "Canada", flag: "🇨🇦" },
  { code: "au", name: "Australia", flag: "🇦🇺" },
  { code: "in", name: "India", flag: "🇮🇳" },
  { code: "bd", name: "Bangladesh", flag: "🇧🇩" },
  { code: "de", name: "Germany", flag: "🇩🇪" },
  { code: "fr", name: "France", flag: "🇫🇷" },
  { code: "it", name: "Italy", flag: "🇮🇹" },
  { code: "es", name: "Spain", flag: "🇪🇸" },
  { code: "nl", name: "Netherlands", flag: "🇳🇱" },
  { code: "se", name: "Sweden", flag: "🇸🇪" },
  { code: "no", name: "Norway", flag: "🇳🇴" },
  { code: "br", name: "Brazil", flag: "🇧🇷" },
  { code: "mx", name: "Mexico", flag: "🇲🇽" },
  { code: "jp", name: "Japan", flag: "🇯🇵" },
  { code: "kr", name: "South Korea", flag: "🇰🇷" },
  { code: "cn", name: "China", flag: "🇨🇳" },
  { code: "za", name: "South Africa", flag: "🇿🇦" }
];

function truncate(text, n) {
  if (!text) return "";
  return text.length > n ? text.slice(0, n - 1) + "…" : text;
}

function formatDate(iso) {
  if (!iso) return "Unknown date";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Unknown date";
  return d.toLocaleString(undefined, { year: "numeric", month: "short", day: "2-digit", hour: "2-digit", minute: "2-digit" });
}

function setStatus(msg) {
  statusEl.textContent = msg || "";
}

function renderCountries() {
  // Dropdown
  countrySelect.innerHTML = COUNTRIES.map(
    c => `<option value="${c.code}">${c.flag} ${c.name} (${c.code.toUpperCase()})</option>`
  ).join("");

  // Cards
  countryCards.innerHTML = COUNTRIES.map(c => `
    <div class="countryCard" data-code="${c.code}">
      <div>
        <div class="name">${c.name}</div>
        <div class="code">${c.code.toUpperCase()}</div>
      </div>
      <div class="flag">${c.flag}</div>
    </div>
  `).join("");

  countryCards.addEventListener("click", (e) => {
    const card = e.target.closest(".countryCard");
    if (!card) return;
    const code = card.getAttribute("data-code");
    countrySelect.value = code;
    fetchHeadlines();
  });
}

function renderArticles(articles, meta) {
  newsGrid.innerHTML = "";

  if (!articles?.length) {
    newsGrid.innerHTML = `<div class="status">No articles found.</div>`;
    return;
  }

  const categoryBadge = (meta?.category || "general").toUpperCase();

  newsGrid.innerHTML = articles.map(a => {
    const img = a.urlToImage;
    const title = truncate(a.title, 110);
    const desc = truncate(a.description || a.content || "", 140);
    const sourceName = a.source?.name || "Unknown source";
    const publishedAt = formatDate(a.publishedAt);
    const url = a.url || "#";

    return `
      <div class="newsCard">
        <a href="${url}" target="_blank" rel="noopener noreferrer">
          <div class="cover">
            ${
              img
                ? `<img src="${img}" alt="${title}">`
                : `<div class="placeholder">No image</div>`
            }
          </div>

          <div class="cardBody">
            <h3 class="title">${title || "Untitled"}</h3>
            <p class="desc">${desc || "No description available."}</p>

            <div class="metaRow">
              <span class="badge">🏷️ ${categoryBadge}</span>
              <span class="badge">📰 ${sourceName}</span>
              <span class="meta">🕒 ${publishedAt}</span>
            </div>
          </div>
        </a>
      </div>
    `;
  }).join("");
}

async function fetchHeadlines() {
  const country = countrySelect.value;
  const category = categorySelect.value;
  const qs = new URLSearchParams({
    country,
    pageSize: "24"
  });
  if (category) qs.set("category", category);

  fetchBtn.disabled = true;
  setStatus("Loading headlines…");
  newsGrid.innerHTML = "";

  try {
    const resp = await fetch(`/api/top-headlines?${qs.toString()}`);
    const data = await resp.json();

    if (!resp.ok) {
      throw new Error(data?.error || "Failed to fetch headlines");
    }

    setStatus(`Showing ${data.articles?.length || 0} headlines for ${country.toUpperCase()} • ${data._meta?.category || "general"}`);
    renderArticles(data.articles, data._meta);
  } catch (err) {
    setStatus(`Error: ${err.message}`);
    newsGrid.innerHTML = `<div class="status">Couldn’t load news. Try a different country/category.</div>`;
  } finally {
    fetchBtn.disabled = false;
  }
}

fetchBtn.addEventListener("click", fetchHeadlines);

// Init
renderCountries();
countrySelect.value = "us";
fetchHeadlines();
