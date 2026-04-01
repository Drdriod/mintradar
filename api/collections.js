export default async function handler(req, res) {
  // CORS
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(200).end();

  const { chain = "", limit = 20 } = req.query;
  const apiKey = process.env.OPENSEA_API_KEY;

  if (!apiKey) {
    return res.status(500).json({ error: "OPENSEA_API_KEY not configured in Vercel environment variables." });
  }

  try {
    const chainParam = chain && chain !== "all" ? `&chain=${chain}` : "";
    const url = `https://api.opensea.io/api/v2/collections?order_by=created_date&limit=${limit}${chainParam}`;

    const response = await fetch(url, {
      headers: {
        "x-api-key": apiKey,
        "accept": "application/json",
      },
    });

    if (!response.ok) {
      const errText = await response.text();
      return res.status(response.status).json({ error: `OpenSea error: ${response.status}`, detail: errText });
    }

    const data = await response.json();
    return res.status(200).json(data);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
