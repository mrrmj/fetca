// api/history.js – Returns latest 500 unique history entries (newest first)
const API_URL = "https://draw.ar-lottery01.com/WinGo/WinGo_1M/GetHistoryIssuePage.json";

async function fetchRawData() {
  const url = `${API_URL}?ts=${Date.now()}`;
  const res = await fetch(url, {
    headers: {
      "User-Agent": "Mozilla/5.0 (Linux; Android 10)",
      "Referer": "https://hgnice.biz"
    }
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export default async function handler(req, res) {
  // CORS headers
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Content-Type", "application/json");

  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const raw = await fetchRawData();
    
    // Extract list – your sample shows { data: { list: [...] } }
    const items = raw?.data?.list;
    if (!Array.isArray(items)) {
      return res.status(500).json({ error: "Invalid API response format" });
    }

    // Parse and deduplicate by issueNumber (keep newest when duplicate appears)
    const uniqueMap = new Map();
    for (const item of items) {
      const issueNumber = item.issueNumber;
      if (!uniqueMap.has(issueNumber)) {
        uniqueMap.set(issueNumber, {
          issueNumber: issueNumber,
          number: parseInt(item.number, 10),
          colour: item.color,
          premium: item.premium
        });
      }
    }

    // Convert to array and sort descending by issueNumber (numeric)
    let history = Array.from(uniqueMap.values());
    history.sort((a, b) => parseInt(b.issueNumber) - parseInt(a.issueNumber));

    // Keep only latest 500
    const latest500 = history.slice(0, 500);

    res.status(200).json({
      total: latest500.length,
      data: latest500
    });
  } catch (err) {
    console.error("History API error:", err);
    res.status(500).json({ error: err.message || "Internal server error" });
  }
}
