// api/history.js - Single file Vercel serverless function
// Returns latest 500 history entries from Wingol 1-minute lottery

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

function parseEntries(data) {
  if (!data?.data?.list) return [];
  return data.data.list.map(item => ({
    issueNumber: item.issueNumber,
    number: Number(item.number),
    colour: item.color,
    premium: item.premium
  })).filter(entry => !isNaN(entry.number));
}

export default async function handler(req, res) {
  // Enable CORS for your bot
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Content-Type", "application/json");

  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const raw = await fetchRawData();
    const entries = parseEntries(raw);
    // Newest first
    entries.sort((a, b) => parseInt(b.issueNumber) - parseInt(a.issueNumber));
    const latest500 = entries.slice(0, 500);

    res.status(200).json({
      total: latest500.length,
      data: latest500
    });
  } catch (err) {
    console.error("API error:", err);
    res.status(500).json({ error: err.message || "Internal error" });
  }
}
