import express from "express";

const app = express();
const PORT = process.env.PORT || 3000;

// Keep your key (as requested). For better hygiene, set NEWSAPI_KEY in env.
const NEWSAPI_KEY =
  process.env.NEWSAPI_KEY || "5d5446192eeb45b795e163c7ad13f4a8";

app.use(express.static("public"));

app.get("/api/top-headlines", async (req, res) => {
  try {
    const country = (req.query.country || "").toLowerCase();
    const category = (req.query.category || "").toLowerCase();
    const pageSize = Math.min(parseInt(req.query.pageSize || "20", 10), 100);

    if (!country || country.length !== 2) {
      return res.status(400).json({ error: "Invalid country code (need ISO-2)." });
    }

    const url = new URL("https://newsapi.org/v2/top-headlines");
    url.searchParams.set("country", country);
    url.searchParams.set("pageSize", String(pageSize));
    if (category) url.searchParams.set("category", category);

    // Auth can be via querystring or headers; querystring is simplest here. :contentReference[oaicite:2]{index=2}
    url.searchParams.set("apiKey", NEWSAPI_KEY);

    const resp = await fetch(url.toString());
    const data = await resp.json();

    if (!resp.ok) {
      return res.status(resp.status).json({
        error: data?.message || "NewsAPI request failed",
        code: data?.code
      });
    }

    // Add the selected category so UI can show a badge even though articles don’t include category per item.
    data._meta = { country, category: category || "general" };
    return res.json(data);
  } catch (err) {
    return res.status(500).json({ error: "Server error", detail: String(err) });
  }
});

app.listen(PORT, () => {
  console.log(`Running on http://localhost:${PORT}`);
});
