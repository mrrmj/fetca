// api/history.js
const API_URL = "https://draw.ar-lottery01.com/WinGo/WinGo_1M/GetHistoryIssuePage.json";

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Content-Type", "application/json");

  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const url = `${API_URL}?ts=${Date.now()}`;
    const response = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Linux; Android 10)",
        "Referer": "https://hgnice.biz"
      }
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const raw = await response.json();

    const items = raw?.data?.list;
    if (!Array.isArray(items)) throw new Error("Invalid API response");

    const unique = new Map();
    for (const item of items) {
      const issue = item.issueNumber;
      if (!unique.has(issue)) {
        unique.set(issue, {
          issueNumber: issue,
          number: Number(item.number),
          colour: item.color,
          premium: item.premium
        });
      }
    }

    let history = Array.from(unique.values());
    history.sort((a, b) => parseInt(b.issueNumber) - parseInt(a.issueNumber));
    const latest500 = history.slice(0, 500);

    res.status(200).json({
      total: latest500.length,
      data: latest500
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
}
